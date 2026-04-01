import { INoteRepository } from "@/core/application/ports/INoteRepository";
import {
  DashboardNote,
  NoteDetail,
  RecentNote,
} from "@/core/domain/entities/Note";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const FEATURED_COVER_IMAGE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAhOkoMPWww0XPf0qUtm5dAcilguj04iMeKFYIpof-f8EYB4uXk3PYBHhgVlVJV2PlKY3CCf2-ZzNfJS2Ioye1h7Jb1ILIkI7EaqNs45Xw7TuYyulazNyXoIqa5szFtywdUjvNTMNyy-ktqsL55fnTcdoCkq6XEhKcxH44xfYAiSo36WJQT-irPxVnVEiV66BmyzBEj6AAwdW3VyAoBWI1X7Ac-K1Ahy9SkczYiJNE6F82Tj5iVxW0r7szNeyn5-eVmbpMn1RBE09U";

function buildExcerpt(content: string, fallbackTitle: string) {
  const compact = content.replace(/\s+/g, " ").trim();

  if (compact.length > 0) {
    return compact.slice(0, 140);
  }

  return fallbackTitle;
}

export class SupabaseNoteRepository implements INoteRepository {
  async createNote(workspaceId: string, userId: string): Promise<string> {
    const supabase = await createServerSupabaseClient();
    const { data: note, error } = await supabase
      .from("notes")
      .insert({
        workspace_id: workspaceId,
        owner_user_id: userId,
        created_by_user_id: userId,
        last_edited_by_user_id: userId,
        title: "",
        excerpt: "",
        content: "",
      })
      .select("id")
      .single();

    if (error || !note) {
      throw error ?? new Error("Note creation failed");
    }

    return note.id as string;
  }

  async saveNoteDraft(input: {
    workspaceId: string;
    userId: string;
    noteId: string;
    title: string;
    content: string;
    tags: string[];
  }): Promise<{ updatedAt: string }> {
    const supabase = await createServerSupabaseClient();
    const normalizedTags = Array.from(
      new Set(
        input.tags
          .map((tag) => tag.trim())
          .filter(Boolean)
          .slice(0, 8),
      ),
    );
    const title = input.title.trim();
    const content = input.content;

    const { data: note, error: noteError } = await supabase
      .from("notes")
      .update({
        title,
        content,
        excerpt: buildExcerpt(content, title),
        last_edited_by_user_id: input.userId,
        last_edited_at: new Date().toISOString(),
      })
      .eq("workspace_id", input.workspaceId)
      .eq("id", input.noteId)
      .select("id, updated_at, last_edited_at")
      .single();

    if (noteError || !note) {
      throw noteError ?? new Error("Note save failed");
    }

    const { data: existingTags, error: existingTagsError } = await supabase
      .from("tags")
      .select("id, name")
      .eq("workspace_id", input.workspaceId);

    if (existingTagsError) {
      throw existingTagsError;
    }

    const existingTagMap = new Map(
      (existingTags ?? []).map((tag) => [tag.name as string, tag.id as string]),
    );

    const missingTags = normalizedTags.filter((tag) => !existingTagMap.has(tag));
    if (missingTags.length > 0) {
      const { data: insertedTags, error: insertTagsError } = await supabase
        .from("tags")
        .insert(
          missingTags.map((tag) => ({
            workspace_id: input.workspaceId,
            created_by_user_id: input.userId,
            name: tag,
          })),
        )
        .select("id, name");

      if (insertTagsError) {
        throw insertTagsError;
      }

      for (const tag of insertedTags ?? []) {
        existingTagMap.set(tag.name as string, tag.id as string);
      }
    }

    const { error: deleteNoteTagsError } = await supabase
      .from("note_tags")
      .delete()
      .eq("note_id", input.noteId);

    if (deleteNoteTagsError) {
      throw deleteNoteTagsError;
    }

    if (normalizedTags.length > 0) {
      const { error: noteTagError } = await supabase.from("note_tags").insert(
        normalizedTags.map((tag) => ({
          note_id: input.noteId,
          tag_id: existingTagMap.get(tag)!,
        })),
      );

      if (noteTagError) {
        throw noteTagError;
      }
    }

    return {
      updatedAt:
        (note.last_edited_at as string | null) ??
        (note.updated_at as string) ??
        new Date().toISOString(),
    };
  }

  async togglePinnedNote(
    workspaceId: string,
    noteId: string,
    nextPinnedState: boolean,
  ): Promise<void> {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("notes")
      .update({ is_pinned: nextPinnedState })
      .eq("workspace_id", workspaceId)
      .eq("id", noteId);

    if (error) {
      throw error;
    }
  }

  async deleteNote(workspaceId: string, noteId: string): Promise<void> {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("notes")
      .delete()
      .eq("workspace_id", workspaceId)
      .eq("id", noteId);

    if (error) {
      throw error;
    }
  }

  async countNotesByWorkspace(workspaceId: string): Promise<number> {
    const supabase = await createServerSupabaseClient();
    const { count, error } = await supabase
      .from("notes")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", workspaceId);

    if (error) {
      throw error;
    }

    return count ?? 0;
  }

  async insertStarterContent(workspaceId: string, userId: string): Promise<void> {
    const supabase = await createServerSupabaseClient();
    const starterTags = [
      { name: "Planning", color: "#0043c8" },
      { name: "Archive", color: "#445aa6" },
      { name: "Design", color: "#7c3aed" },
      { name: "UIUX", color: "#2563eb" },
      { name: "IDEA", color: "#c13600" },
    ];

    const { data: insertedTags, error: tagError } = await supabase
      .from("tags")
      .insert(
        starterTags.map((tag) => ({
          workspace_id: workspaceId,
          created_by_user_id: userId,
          name: tag.name,
          color: tag.color,
        })),
      )
      .select("id, name");

    if (tagError) {
      throw tagError;
    }

    const tagMap = new Map(
      (insertedTags ?? []).map((tag) => [tag.name as string, tag.id as string]),
    );

    const starterNotes = [
      {
        title: "2024년 4분기 지식베이스 계획",
        excerpt:
          "Outline the operating model for an editorial workspace so documents stay searchable and structured.",
        content:
          "Outline the operating model for an editorial workspace so documents stay searchable and structured.\n\nEditorial Cloud keeps docs, assets, and attachments connected without losing history or ownership.\n\nThis quarter focuses on taxonomy cleanup, key document summaries, and better search signals.",
        is_pinned: true,
        cover_image_url: null,
        tags: ["Planning", "Archive"],
      },
      {
        title: "비주얼 시스템 가이드라인",
        excerpt:
          "Reference notes for color, typography, and reusable visual rules across the product.",
        content:
          "Reference notes for color, typography, and reusable visual rules across the product.\n\nThe current direction favors strong hierarchy, restrained motion, and clear information density.",
        is_pinned: false,
        cover_image_url: null,
        tags: ["Design", "UIUX"],
      },
      {
        title: "미니멀 라이팅 노트",
        excerpt:
          "A short memo on removing clutter and keeping writing direct.",
        content:
          "A short memo on removing clutter and keeping writing direct.\n\nEach section should carry one message, and each sentence should justify its place.",
        is_pinned: false,
        cover_image_url: FEATURED_COVER_IMAGE,
        tags: ["IDEA"],
      },
      {
        title: "프로젝트 할 일 목록",
        excerpt:
          "Environment setup, CI/CD hardening, and release readiness checklist.",
        content:
          "Environment setup\nCI/CD hardening\nSecurity review checklist\nRelease notes draft",
        is_pinned: false,
        cover_image_url: null,
        tags: ["Planning"],
      },
    ];

    const now = new Date().toISOString();
    const { data: insertedNotes, error: noteError } = await supabase
      .from("notes")
      .insert(
        starterNotes.map((note, index) => ({
          workspace_id: workspaceId,
          owner_user_id: userId,
          created_by_user_id: userId,
          last_edited_by_user_id: userId,
          title: note.title,
          excerpt: note.excerpt,
          content: note.content,
          is_pinned: note.is_pinned,
          cover_image_url: note.cover_image_url,
          last_edited_at: new Date(Date.now() - index * 3_600_000).toISOString(),
          created_at: now,
        })),
      )
      .select("id, title, is_pinned");

    if (noteError) {
      throw noteError;
    }

    const noteTagRows =
      insertedNotes?.flatMap((note) =>
        starterNotes
          .find((starterNote) => starterNote.title === note.title)
          ?.tags.map((tagName) => ({
            note_id: note.id as string,
            tag_id: tagMap.get(tagName)!,
          })) ?? [],
      ) ?? [];

    if (noteTagRows.length > 0) {
      const { error: noteTagError } = await supabase
        .from("note_tags")
        .insert(noteTagRows);

      if (noteTagError) {
        throw noteTagError;
      }
    }

    const featured = insertedNotes?.find((note) => note.is_pinned);

    if (featured) {
      const { error: favoriteError } = await supabase.from("favorite_notes").insert({
        user_id: userId,
        note_id: featured.id as string,
      });

      if (favoriteError) {
        throw favoriteError;
      }
    }
  }

  async getDashboardNotes(workspaceId: string, userId: string): Promise<DashboardNote[]> {
    const supabase = await createServerSupabaseClient();
    const { data: notes, error: notesError } = await supabase
      .from("notes")
      .select(
        "id, title, excerpt, content, cover_image_url, is_pinned, updated_at, created_at, last_edited_at",
      )
      .eq("workspace_id", workspaceId)
      .neq("status", "trashed")
      .order("is_pinned", { ascending: false })
      .order("last_edited_at", { ascending: false })
      .limit(12);

    if (notesError) {
      throw notesError;
    }

    const noteIds = (notes ?? []).map((note) => note.id as string);
    const [tagRowsResult, favoriteRowsResult, attachmentRowsResult] =
      noteIds.length > 0
        ? await Promise.all([
            supabase
              .from("note_tags")
              .select("note_id, tags(id, name, color)")
              .in("note_id", noteIds),
            supabase
              .from("favorite_notes")
              .select("note_id")
              .eq("user_id", userId)
              .in("note_id", noteIds),
            supabase.from("note_attachments").select("note_id").in("note_id", noteIds),
          ])
        : [
            { data: [], error: null },
            { data: [], error: null },
            { data: [], error: null },
          ];

    if (tagRowsResult.error) {
      throw tagRowsResult.error;
    }

    if (favoriteRowsResult.error) {
      throw favoriteRowsResult.error;
    }

    if (attachmentRowsResult.error) {
      throw attachmentRowsResult.error;
    }

    const tagsByNote = new Map<string, string[]>();
    for (const row of tagRowsResult.data ?? []) {
      const tag = Array.isArray(row.tags) ? row.tags[0] : row.tags;
      if (!tag?.name) {
        continue;
      }

      const current = tagsByNote.get(row.note_id as string) ?? [];
      current.push(tag.name as string);
      tagsByNote.set(row.note_id as string, current);
    }

    const favoriteSet = new Set(
      (favoriteRowsResult.data ?? []).map((row) => row.note_id as string),
    );
    const attachmentCountByNote = new Map<string, number>();
    for (const row of attachmentRowsResult.data ?? []) {
      const key = row.note_id as string;
      attachmentCountByNote.set(key, (attachmentCountByNote.get(key) ?? 0) + 1);
    }

    return (notes ?? []).map((note) => ({
      id: note.id as string,
      title: (note.title as string) || "제목 없는 노트",
      excerpt:
        (note.excerpt as string | null) ??
        buildExcerpt((note.content as string) || "", (note.title as string) || ""),
      content: (note.content as string) || "",
      coverImageUrl: (note.cover_image_url as string | null) ?? null,
      isPinned: Boolean(note.is_pinned),
      updatedAt:
        (note.last_edited_at as string | null) ??
        (note.updated_at as string) ??
        (note.created_at as string),
      createdAt: (note.created_at as string) ?? new Date().toISOString(),
      attachmentCount: attachmentCountByNote.get(note.id as string) ?? 0,
      tagNames: tagsByNote.get(note.id as string) ?? [],
      isFavorite: favoriteSet.has(note.id as string),
    }));
  }

  async getNoteDetail(workspaceId: string, noteId: string): Promise<NoteDetail | null> {
    const supabase = await createServerSupabaseClient();
    const { data: note, error: noteError } = await supabase
      .from("notes")
      .select(
        "id, workspace_id, title, content, excerpt, updated_at, last_edited_at, is_pinned",
      )
      .eq("workspace_id", workspaceId)
      .eq("id", noteId)
      .maybeSingle();

    if (noteError) {
      throw noteError;
    }

    if (!note) {
      return null;
    }

    const { data: tagRows, error: tagError } = await supabase
      .from("note_tags")
      .select("tags(name)")
      .eq("note_id", noteId);

    if (tagError) {
      throw tagError;
    }

    return {
      id: note.id as string,
      workspaceId: note.workspace_id as string,
      title: ((note.title as string) || "").trim(),
      content: (note.content as string) || "",
      excerpt:
        (note.excerpt as string | null) ??
        buildExcerpt((note.content as string) || "", (note.title as string) || ""),
      updatedAt:
        (note.last_edited_at as string | null) ??
        (note.updated_at as string) ??
        new Date().toISOString(),
      isPinned: Boolean(note.is_pinned),
      tags: (tagRows ?? [])
        .map((row) => {
          const tag = Array.isArray(row.tags) ? row.tags[0] : row.tags;
          return (tag?.name as string | undefined) ?? null;
        })
        .filter((value): value is string => Boolean(value)),
    };
  }

  async getRecentNotes(workspaceId: string, limit: number): Promise<RecentNote[]> {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("notes")
      .select("id, title")
      .eq("workspace_id", workspaceId)
      .neq("status", "trashed")
      .order("last_edited_at", { ascending: false })
      .limit(limit);

    if (error) {
      throw error;
    }

    return (data ?? []).map((note) => ({
      id: note.id as string,
      title: ((note.title as string) || "제목 없는 노트").trim(),
    }));
  }
}

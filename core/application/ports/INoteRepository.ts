import { DashboardNote, NoteDetail, RecentNote } from "@/core/domain/entities/Note";

export interface INoteRepository {
  countNotesByWorkspace(workspaceId: string): Promise<number>;
  insertStarterContent(workspaceId: string, userId: string): Promise<void>;
  getDashboardNotes(workspaceId: string, userId: string): Promise<DashboardNote[]>;
  getNoteDetail(workspaceId: string, noteId: string): Promise<NoteDetail | null>;
  getRecentNotes(workspaceId: string, limit: number): Promise<RecentNote[]>;
  createNote(workspaceId: string, userId: string): Promise<string>;
  saveNoteDraft(input: {
    workspaceId: string;
    userId: string;
    noteId: string;
    title: string;
    content: string;
    tags: string[];
  }): Promise<{ updatedAt: string }>;
  togglePinnedNote(
    workspaceId: string,
    noteId: string,
    nextPinnedState: boolean,
  ): Promise<void>;
  deleteNote(workspaceId: string, noteId: string): Promise<void>;
}

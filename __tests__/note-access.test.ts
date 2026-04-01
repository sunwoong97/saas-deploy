import { describe, expect, it, vi } from "vitest";
import { canAccessPaidNotes, NoteAccessDeniedError } from "@/core/domain/policies/note-access";
import { GetDashboardDataUseCase } from "@/core/application/use-cases/GetDashboardData";
import { CreateNoteUseCase } from "@/core/application/use-cases/CreateNote";

describe("note access policy", () => {
  it("allows note access only for paid plans", () => {
    expect(canAccessPaidNotes("free")).toBe(false);
    expect(canAccessPaidNotes("pro")).toBe(true);
    expect(canAccessPaidNotes("enterprise")).toBe(true);
  });

  it("blocks dashboard note loading for free workspaces", async () => {
    const workspaceRepo = {
      getWorkspaceContext: vi.fn().mockResolvedValue({
        profile: {
          id: "user-1",
          display_name: "Editor",
          email: "editor@example.com",
          avatar_url: null,
        },
        workspace: {
          id: "workspace-1",
          name: "Editorial Cloud",
          planCode: "free",
          role: "owner",
        },
      }),
    };
    const noteRepo = {
      countNotesByWorkspace: vi.fn(),
      insertStarterContent: vi.fn(),
      getDashboardNotes: vi.fn(),
    };

    const useCase = new GetDashboardDataUseCase(workspaceRepo, noteRepo as never);

    await expect(useCase.execute("user-1")).rejects.toBeInstanceOf(
      NoteAccessDeniedError,
    );
    expect(noteRepo.countNotesByWorkspace).not.toHaveBeenCalled();
  });

  it("creates a note when the workspace has paid access", async () => {
    const workspaceRepo = {
      getWorkspaceContext: vi.fn().mockResolvedValue({
        profile: {
          id: "user-1",
          display_name: "Editor",
          email: "editor@example.com",
          avatar_url: null,
        },
        workspace: {
          id: "workspace-1",
          name: "Editorial Cloud",
          planCode: "pro",
          role: "owner",
        },
      }),
    };
    const noteRepo = {
      createNote: vi.fn().mockResolvedValue("note-1"),
    };

    const useCase = new CreateNoteUseCase(workspaceRepo, noteRepo as never);

    await expect(useCase.execute("user-1")).resolves.toEqual({
      noteId: "note-1",
      workspaceId: "workspace-1",
    });
    expect(noteRepo.createNote).toHaveBeenCalledWith("workspace-1", "user-1");
  });
});

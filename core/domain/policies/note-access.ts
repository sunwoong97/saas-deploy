const PAID_PLAN_CODES = new Set(["pro", "enterprise"]);

export class NoteAccessDeniedError extends Error {
  constructor(message = "An active paid plan is required to manage notes.") {
    super(message);
    this.name = "NoteAccessDeniedError";
  }
}

export function canAccessPaidNotes(planCode: string) {
  return PAID_PLAN_CODES.has(planCode);
}

export function assertPaidNoteAccess(planCode: string) {
  if (!canAccessPaidNotes(planCode)) {
    throw new NoteAccessDeniedError();
  }
}

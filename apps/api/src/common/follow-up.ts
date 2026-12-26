import { BadRequestException } from "@nestjs/common";

/**
 * Datetime inputs from the browser arrive without a zone ("2026-12-28T11:03").
 * The app is operated from India, so a bare value is read as IST rather than as
 * whatever zone the server happens to run in.
 */
export const parseActivityDate = (value: unknown) => {
  const raw = String(value ?? "");
  return new Date(/(?:Z|[+-]\d{2}:?\d{2})$/.test(raw) ? raw : `${raw}+05:30`);
};

export type FollowUpInput = {
  enabled?: boolean;
  title?: string;
  type?: string;
  dueAt?: string;
  /** Older clients send ownerId; the call and email modals send assigneeId. */
  ownerId?: string;
  assigneeId?: string;
};

/** The modals offer To-do / Call / Email; Task.taskType stores TODO / CALL / EMAIL. */
export const followUpTaskType = (value: unknown, fallback = "TODO") => {
  const raw = String(value ?? "").trim().toUpperCase();
  if (raw === "CALL" || raw === "EMAIL") return raw;
  if (raw === "TASK" || raw === "TODO" || raw === "TO-DO") return "TODO";
  return fallback;
};

/**
 * Turns the follow-up block of a note/call/email payload into Task.create data.
 * Returns null when no follow-up was requested. A follow-up is always assigned
 * to someone, because the task list is scoped to visible assignees and an
 * unassigned task would be invisible to the person who just created it.
 */
export const buildFollowUpTask = (
  followUp: FollowUpInput | undefined,
  context: { companyId: string; contactId?: string | null; userId: string; defaultTitle: string; defaultType?: string; notes: string; allowPastDue?: boolean }
) => {
  if (!followUp?.enabled) return null;
  const dueAt = parseActivityDate(followUp.dueAt);
  if (!followUp.dueAt || Number.isNaN(dueAt.getTime())) throw new BadRequestException("A valid follow-up date is required");
  // An existing follow-up may already be overdue; only a date the person has
  // actually changed has to be in the future.
  if (!context.allowPastDue && dueAt.getTime() < Date.now() - 60000) throw new BadRequestException("The follow-up date must be in the future");
  const title = String(followUp.title ?? "").trim() || context.defaultTitle;
  return {
    title: title.slice(0, 200),
    taskType: followUpTaskType(followUp.type, context.defaultType ?? "TODO"),
    status: "TODO" as const,
    companyId: context.companyId,
    contactId: context.contactId ?? null,
    assigneeId: followUp.assigneeId || followUp.ownerId || context.userId,
    createdById: context.userId,
    dueAt,
    reminderAt: dueAt,
    notes: context.notes,
  };
};

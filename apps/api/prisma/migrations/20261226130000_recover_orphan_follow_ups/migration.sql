-- Follow-ups used to be written to the FollowUp table, which no screen ever
-- read, so they were invisible. Recover them as real tasks, keeping the
-- original id so re-running this cannot duplicate them.
INSERT INTO "Task" (
  "id", "title", "taskType", "status", "companyId", "assigneeId", "createdById",
  "dueAt", "reminderAt", "doneAt", "notes", "noteId", "createdAt", "updatedAt"
)
SELECT
  f."id",
  f."title",
  CASE WHEN upper(f."type") IN ('CALL', 'EMAIL') THEN upper(f."type") ELSE 'TODO' END,
  (CASE WHEN f."completedAt" IS NOT NULL THEN 'COMPLETED' ELSE 'TODO' END)::"TaskStatus",
  f."companyId",
  f."ownerId",
  n."authorId",
  f."dueAt",
  f."dueAt",
  f."completedAt",
  'Follow-up for note: ' || f."noteId",
  f."noteId",
  f."createdAt",
  now()
FROM "FollowUp" f
LEFT JOIN "Note" n ON n."id" = f."noteId"
WHERE f."companyId" IS NOT NULL
  AND f."noteId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM "Task" t WHERE t."id" = f."id" OR t."noteId" = f."noteId");

-- Follow-ups created from a call or an email before the type was stored all
-- landed as plain to-dos; label them with the activity they came from.
UPDATE "Task" SET "taskType" = 'CALL'
WHERE "notes" LIKE 'Follow-up for call:%' AND "taskType" = 'TODO';

UPDATE "Task" SET "taskType" = 'EMAIL'
WHERE "notes" LIKE 'Follow-up for email:%' AND "taskType" = 'TODO';

-- Older follow-ups carried no reminder, so nothing ever prompted about them.
UPDATE "Task" SET "reminderAt" = "dueAt"
WHERE "notes" LIKE 'Follow-up for %' AND "reminderAt" IS NULL AND "dueAt" IS NOT NULL;

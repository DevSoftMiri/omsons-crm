-- Track who created each task so the task form can show a creator ribbon.
ALTER TABLE "Task" ADD COLUMN IF NOT EXISTS "createdById" TEXT;

CREATE INDEX IF NOT EXISTS "Task_createdById_idx" ON "Task"("createdById");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'Task_createdById_fkey'
  ) THEN
    ALTER TABLE "Task"
      ADD CONSTRAINT "Task_createdById_fkey"
      FOREIGN KEY ("createdById") REFERENCES "User"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- Backfill from the company activity feed, which already recorded the actor
-- that created each task. Tasks with no such event stay null and render as
-- "Creator unknown" rather than being attributed to the wrong person.
UPDATE "Task" AS t
SET "createdById" = e."actorId"
FROM "CompanyActivityEvent" AS e
WHERE e."sourceType" = 'TASK'
  AND e."action" = 'created'
  AND e."sourceId" = t."id"
  AND e."actorId" IS NOT NULL
  AND t."createdById" IS NULL;

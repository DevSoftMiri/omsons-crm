-- Follow-ups created from a note now become real tasks, linked back to the note.
ALTER TABLE "Task" ADD COLUMN "noteId" TEXT;

CREATE INDEX "Task_noteId_idx" ON "Task"("noteId");
CREATE INDEX "Task_companyId_taskType_doneAt_idx" ON "Task"("companyId", "taskType", "doneAt");

ALTER TABLE "Task" ADD CONSTRAINT "Task_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE SET NULL ON UPDATE CASCADE;

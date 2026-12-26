-- Per-person board headings. Renaming a column changes only what that person
-- sees; the stage and its deals keep their real name.
CREATE TABLE "StageLabel" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "stageId" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "StageLabel_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "StageLabel_userId_stageId_key" ON "StageLabel"("userId", "stageId");
CREATE INDEX "StageLabel_userId_idx" ON "StageLabel"("userId");

ALTER TABLE "StageLabel" ADD CONSTRAINT "StageLabel_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StageLabel" ADD CONSTRAINT "StageLabel_stageId_fkey"
  FOREIGN KEY ("stageId") REFERENCES "PipelineStage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

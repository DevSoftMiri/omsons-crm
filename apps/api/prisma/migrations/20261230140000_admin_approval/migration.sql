ALTER TABLE "User"
ADD COLUMN IF NOT EXISTS "profileImageKey" TEXT,
ADD COLUMN IF NOT EXISTS "profileImageMime" TEXT,
ADD COLUMN IF NOT EXISTS "signatureImageKey" TEXT,
ADD COLUMN IF NOT EXISTS "signatureImageMime" TEXT;

ALTER TABLE "SalesDocument"
ADD COLUMN IF NOT EXISTS "approvalStatus" TEXT NOT NULL DEFAULT 'DRAFT',
ADD COLUMN IF NOT EXISTS "approvalSubmittedAt" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "approvalUpdatedAt" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "approverId" TEXT,
ADD COLUMN IF NOT EXISTS "approvalComment" TEXT,
ADD COLUMN IF NOT EXISTS "approvalSignatureKey" TEXT,
ADD COLUMN IF NOT EXISTS "approvalSignatureMime" TEXT;

CREATE INDEX IF NOT EXISTS "SalesDocument_approvalStatus_idx"
ON "SalesDocument"("approvalStatus");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'SalesDocument_approverId_fkey'
  ) THEN
    ALTER TABLE "SalesDocument"
    ADD CONSTRAINT "SalesDocument_approverId_fkey"
    FOREIGN KEY ("approverId") REFERENCES "User"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

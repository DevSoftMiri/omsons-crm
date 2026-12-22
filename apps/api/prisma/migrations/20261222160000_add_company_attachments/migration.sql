-- Files uploaded against an account. Bytes live on the API's disk; this table
-- only holds the metadata and the path to them.
CREATE TABLE IF NOT EXISTS "CompanyAttachment" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "storageKey" TEXT NOT NULL,
    "thumbnailKey" TEXT,
    "uploadedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompanyAttachment_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "CompanyAttachment_companyId_createdAt_idx" ON "CompanyAttachment"("companyId", "createdAt");
CREATE INDEX IF NOT EXISTS "CompanyAttachment_uploadedById_idx" ON "CompanyAttachment"("uploadedById");

DO $$ BEGIN
    ALTER TABLE "CompanyAttachment" ADD CONSTRAINT "CompanyAttachment_companyId_fkey"
        FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "CompanyAttachment" ADD CONSTRAINT "CompanyAttachment_uploadedById_fkey"
        FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

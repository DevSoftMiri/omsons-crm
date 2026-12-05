CREATE INDEX IF NOT EXISTS "Company_isArchived_createdAt_idx" ON "Company"("isArchived", "createdAt");
CREATE INDEX IF NOT EXISTS "Company_isArchived_updatedAt_idx" ON "Company"("isArchived", "updatedAt");
CREATE INDEX IF NOT EXISTS "Contact_createdAt_idx" ON "Contact"("createdAt");
CREATE INDEX IF NOT EXISTS "Contact_companyId_createdAt_idx" ON "Contact"("companyId", "createdAt");

CREATE TABLE "CompanyActivityEvent" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "actorId" TEXT,
    "actorType" TEXT NOT NULL DEFAULT 'USER',
    "actorLabelSnapshot" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "sourceId" TEXT,
    "sourceLabelSnapshot" TEXT NOT NULL,
    "beforeValues" JSONB,
    "afterValues" JSONB,
    "changedFields" JSONB NOT NULL DEFAULT '[]',
    "source" TEXT NOT NULL DEFAULT 'USER_ACTION',
    "dedupeKey" TEXT NOT NULL,
    "correlationId" TEXT,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CompanyActivityEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CompanyActivityEvent_companyId_dedupeKey_key" ON "CompanyActivityEvent"("companyId", "dedupeKey");
CREATE INDEX "CompanyActivityEvent_companyId_occurredAt_id_idx" ON "CompanyActivityEvent"("companyId", "occurredAt", "id");
CREATE INDEX "CompanyActivityEvent_companyId_eventType_occurredAt_id_idx" ON "CompanyActivityEvent"("companyId", "eventType", "occurredAt", "id");
CREATE INDEX "CompanyActivityEvent_companyId_source_occurredAt_id_idx" ON "CompanyActivityEvent"("companyId", "source", "occurredAt", "id");
CREATE INDEX "CompanyActivityEvent_actorId_occurredAt_idx" ON "CompanyActivityEvent"("actorId", "occurredAt");
ALTER TABLE "CompanyActivityEvent" ADD CONSTRAINT "CompanyActivityEvent_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CompanyActivityEvent" ADD CONSTRAINT "CompanyActivityEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

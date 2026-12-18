CREATE TABLE "Call" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "contactId" TEXT,
    "actorId" TEXT,
    "outcome" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "activityAt" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Call_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Call_companyId_activityAt_idx" ON "Call"("companyId", "activityAt");
CREATE INDEX "Call_contactId_activityAt_idx" ON "Call"("contactId", "activityAt");
CREATE INDEX "Call_actorId_activityAt_idx" ON "Call"("actorId", "activityAt");
CREATE INDEX "Call_outcome_idx" ON "Call"("outcome");
CREATE INDEX "Call_direction_idx" ON "Call"("direction");
ALTER TABLE "Call" ADD CONSTRAINT "Call_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Call" ADD CONSTRAINT "Call_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Call" ADD CONSTRAINT "Call_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

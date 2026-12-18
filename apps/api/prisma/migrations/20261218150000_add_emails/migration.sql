CREATE TABLE "Email" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "contactId" TEXT,
    "actorId" TEXT,
    "subject" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "activityAt" TIMESTAMP(3) NOT NULL,
    "toAddress" TEXT,
    "body" TEXT,
    "threadId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Email_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Email_companyId_activityAt_idx" ON "Email"("companyId", "activityAt");
CREATE INDEX "Email_contactId_activityAt_idx" ON "Email"("contactId", "activityAt");
CREATE INDEX "Email_actorId_activityAt_idx" ON "Email"("actorId", "activityAt");
CREATE INDEX "Email_status_idx" ON "Email"("status");
CREATE INDEX "Email_direction_idx" ON "Email"("direction");
CREATE INDEX "Email_threadId_idx" ON "Email"("threadId");
ALTER TABLE "Email" ADD CONSTRAINT "Email_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Email" ADD CONSTRAINT "Email_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Email" ADD CONSTRAINT "Email_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

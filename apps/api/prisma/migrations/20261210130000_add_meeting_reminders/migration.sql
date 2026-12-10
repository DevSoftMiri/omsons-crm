CREATE TABLE "MeetingReminder" (
  "id" TEXT NOT NULL,
  "meetingId" TEXT NOT NULL,
  "remindAt" TIMESTAMP(3) NOT NULL,
  "offsetMin" INTEGER NOT NULL,
  "dismissed" BOOLEAN NOT NULL DEFAULT false,
  "delivered" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MeetingReminder_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "MeetingReminder_meetingId_offsetMin_key" ON "MeetingReminder"("meetingId", "offsetMin");
CREATE INDEX "MeetingReminder_remindAt_dismissed_delivered_idx" ON "MeetingReminder"("remindAt", "dismissed", "delivered");
CREATE INDEX "MeetingReminder_meetingId_idx" ON "MeetingReminder"("meetingId");
ALTER TABLE "MeetingReminder" ADD CONSTRAINT "MeetingReminder_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

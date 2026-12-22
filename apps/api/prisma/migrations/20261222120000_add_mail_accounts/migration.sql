-- Mailbox connections, provider message identity and attachment metadata.

DO $$ BEGIN
  CREATE TYPE "MailProvider" AS ENUM ('GMAIL', 'MICROSOFT');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "MailAccountStatus" AS ENUM ('CONNECTED', 'NEEDS_RECONSENT', 'REVOKED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "MailAccount" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "provider" "MailProvider" NOT NULL,
  "address" TEXT NOT NULL,
  "accessToken" TEXT,
  "refreshToken" TEXT,
  "tokenExpiresAt" TIMESTAMP(3),
  "scopes" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "status" "MailAccountStatus" NOT NULL DEFAULT 'CONNECTED',
  "syncCursor" TEXT,
  "lastSyncedAt" TIMESTAMP(3),
  "lastSyncError" TEXT,
  "initialSyncDoneAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MailAccount_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "MailAccount_userId_provider_key" ON "MailAccount"("userId", "provider");
CREATE INDEX IF NOT EXISTS "MailAccount_status_idx" ON "MailAccount"("status");
CREATE INDEX IF NOT EXISTS "MailAccount_address_idx" ON "MailAccount"("address");

DO $$ BEGIN
  ALTER TABLE "MailAccount" ADD CONSTRAINT "MailAccount_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE "Email" ADD COLUMN IF NOT EXISTS "mailAccountId" TEXT;
ALTER TABLE "Email" ADD COLUMN IF NOT EXISTS "providerMessageId" TEXT;
ALTER TABLE "Email" ADD COLUMN IF NOT EXISTS "providerThreadId" TEXT;
ALTER TABLE "Email" ADD COLUMN IF NOT EXISTS "fromAddress" TEXT;
ALTER TABLE "Email" ADD COLUMN IF NOT EXISTS "ccAddresses" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "Email" ADD COLUMN IF NOT EXISTS "bccAddresses" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "Email" ADD COLUMN IF NOT EXISTS "bodyHtml" TEXT;
ALTER TABLE "Email" ADD COLUMN IF NOT EXISTS "bodyText" TEXT;
ALTER TABLE "Email" ADD COLUMN IF NOT EXISTS "syncState" TEXT NOT NULL DEFAULT 'LOGGED';
ALTER TABLE "Email" ADD COLUMN IF NOT EXISTS "errorMessage" TEXT;
ALTER TABLE "Email" ADD COLUMN IF NOT EXISTS "sentAt" TIMESTAMP(3);

-- NULLs compare as distinct in Postgres, so rows logged without a provider
-- message (the hand-off flow) are unaffected by this constraint.
CREATE UNIQUE INDEX IF NOT EXISTS "Email_mailAccountId_providerMessageId_key"
  ON "Email"("mailAccountId", "providerMessageId");
CREATE INDEX IF NOT EXISTS "Email_providerThreadId_idx" ON "Email"("providerThreadId");

DO $$ BEGIN
  ALTER TABLE "Email" ADD CONSTRAINT "Email_mailAccountId_fkey"
    FOREIGN KEY ("mailAccountId") REFERENCES "MailAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "EmailAttachment" (
  "id" TEXT NOT NULL,
  "emailId" TEXT NOT NULL,
  "filename" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "size" INTEGER NOT NULL DEFAULT 0,
  "providerAttachmentId" TEXT,
  "inline" BOOLEAN NOT NULL DEFAULT false,
  "contentId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "EmailAttachment_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "EmailAttachment_emailId_idx" ON "EmailAttachment"("emailId");

DO $$ BEGIN
  ALTER TABLE "EmailAttachment" ADD CONSTRAINT "EmailAttachment_emailId_fkey"
    FOREIGN KEY ("emailId") REFERENCES "Email"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

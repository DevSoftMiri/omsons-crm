-- Export quotations and proforma invoices.
--
-- SalesDocument is the family (one quotation or PI number). Each
-- SalesDocumentRevision is an immutable snapshot of the whole printed page;
-- once a revision is sent it locks and the next one is cloned from it.
-- SalesDocumentSend records every time a revision actually went out.

CREATE TABLE IF NOT EXISTS "SalesDocument" (
    "id" TEXT NOT NULL,
    "docType" TEXT NOT NULL,
    "docNumber" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "dealId" TEXT,
    "contactId" TEXT,
    "currentRevisionId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "ownerId" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SalesDocument_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "SalesDocumentRevision" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "revisionNo" INTEGER NOT NULL DEFAULT 0,
    "documentDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validityDays" INTEGER,
    "validUntil" TIMESTAMP(3),
    "preparedByName" TEXT,
    "preparedByEmail" TEXT,
    "preparedByPhone" TEXT,
    "customerCode" TEXT,
    "customerRfq" TEXT,
    "againstQuoteNo" TEXT,
    "customerPo" TEXT,
    "customerPoDate" TIMESTAMP(3),
    "buyer" JSONB NOT NULL DEFAULT '{}',
    "consignee" JSONB NOT NULL DEFAULT '{}',
    "notifyParty" JSONB NOT NULL DEFAULT '{}',
    "incoterm" TEXT,
    "namedPlace" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "modeOfShipment" TEXT,
    "portOfLoading" TEXT,
    "portOfDischarge" TEXT,
    "finalDestination" TEXT,
    "countryOfOrigin" TEXT DEFAULT 'India',
    "leadTimeWeeks" INTEGER,
    "paymentTerms" TEXT,
    "partialTranshipment" TEXT,
    "lineItems" JSONB NOT NULL DEFAULT '[]',
    "productValue" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "additionalDiscountPct" DECIMAL(6,3) NOT NULL DEFAULT 0,
    "additionalDiscountAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "packingCharges" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "documentationCharges" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "inlandFreight" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "oceanAirFreight" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "insurance" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "grandTotal" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "amountInWords" TEXT,
    "documentsProvided" JSONB NOT NULL DEFAULT '{}',
    "bankDetails" JSONB NOT NULL DEFAULT '{}',
    "lcTerms" TEXT,
    "declarationNotes" JSONB NOT NULL DEFAULT '[]',
    "signatoryName" TEXT,
    "signatoryDesignation" TEXT,
    "notes" TEXT,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "lockedAt" TIMESTAMP(3),
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SalesDocumentRevision_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "SalesDocumentSend" (
    "id" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "channel" TEXT NOT NULL DEFAULT 'EMAIL',
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentById" TEXT,
    "toRecipients" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "ccRecipients" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "subject" TEXT,
    "emailId" TEXT,
    "method" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SalesDocumentSend_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "SalesDocument_currentRevisionId_key" ON "SalesDocument"("currentRevisionId");
CREATE UNIQUE INDEX IF NOT EXISTS "SalesDocument_docType_docNumber_key" ON "SalesDocument"("docType", "docNumber");
CREATE INDEX IF NOT EXISTS "SalesDocument_companyId_updatedAt_idx" ON "SalesDocument"("companyId", "updatedAt");
CREATE INDEX IF NOT EXISTS "SalesDocument_dealId_idx" ON "SalesDocument"("dealId");
CREATE INDEX IF NOT EXISTS "SalesDocument_status_idx" ON "SalesDocument"("status");
CREATE INDEX IF NOT EXISTS "SalesDocument_ownerId_idx" ON "SalesDocument"("ownerId");
CREATE INDEX IF NOT EXISTS "SalesDocument_docType_createdAt_idx" ON "SalesDocument"("docType", "createdAt");

CREATE UNIQUE INDEX IF NOT EXISTS "SalesDocumentRevision_documentId_revisionNo_key" ON "SalesDocumentRevision"("documentId", "revisionNo");
CREATE INDEX IF NOT EXISTS "SalesDocumentRevision_documentId_revisionNo_idx" ON "SalesDocumentRevision"("documentId", "revisionNo");

CREATE INDEX IF NOT EXISTS "SalesDocumentSend_revisionId_sentAt_idx" ON "SalesDocumentSend"("revisionId", "sentAt");
CREATE INDEX IF NOT EXISTS "SalesDocumentSend_sentById_sentAt_idx" ON "SalesDocumentSend"("sentById", "sentAt");

DO $$ BEGIN
    ALTER TABLE "SalesDocument" ADD CONSTRAINT "SalesDocument_companyId_fkey"
        FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "SalesDocument" ADD CONSTRAINT "SalesDocument_dealId_fkey"
        FOREIGN KEY ("dealId") REFERENCES "Deal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "SalesDocument" ADD CONSTRAINT "SalesDocument_contactId_fkey"
        FOREIGN KEY ("contactId") REFERENCES "Contact"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "SalesDocument" ADD CONSTRAINT "SalesDocument_ownerId_fkey"
        FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "SalesDocument" ADD CONSTRAINT "SalesDocument_createdById_fkey"
        FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "SalesDocument" ADD CONSTRAINT "SalesDocument_currentRevisionId_fkey"
        FOREIGN KEY ("currentRevisionId") REFERENCES "SalesDocumentRevision"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "SalesDocumentRevision" ADD CONSTRAINT "SalesDocumentRevision_documentId_fkey"
        FOREIGN KEY ("documentId") REFERENCES "SalesDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "SalesDocumentRevision" ADD CONSTRAINT "SalesDocumentRevision_createdById_fkey"
        FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "SalesDocumentSend" ADD CONSTRAINT "SalesDocumentSend_revisionId_fkey"
        FOREIGN KEY ("revisionId") REFERENCES "SalesDocumentRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "SalesDocumentSend" ADD CONSTRAINT "SalesDocumentSend_sentById_fkey"
        FOREIGN KEY ("sentById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "SalesDocumentSend" ADD CONSTRAINT "SalesDocumentSend_emailId_fkey"
        FOREIGN KEY ("emailId") REFERENCES "Email"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

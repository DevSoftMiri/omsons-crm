-- A lead's amount now carries the currency it was agreed in. Existing rows are
-- rupees, which is what every amount recorded so far was taken to be.
ALTER TABLE "Deal" ADD COLUMN IF NOT EXISTS "currency" TEXT NOT NULL DEFAULT 'INR';

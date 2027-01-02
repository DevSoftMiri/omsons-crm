-- Company email (company-level contact email shown on the account form)
ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "email" TEXT;

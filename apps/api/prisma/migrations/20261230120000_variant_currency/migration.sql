-- Prices are stored in the currency the supplier's list quotes them in, so the
-- currency has to travel with the price rather than being assumed by the UI.
ALTER TABLE "ProductVariant" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'USD';

-- Catalogue 2026-27: the export-catalogue product set replaces the website scrape.
--
-- Two shape changes are needed for it:
--
-- 1. A catalogue number is unique within a product listing, not across the whole
--    catalogue. 37 numbers (e.g. 2412.100.01) appear under two listings - Class A
--    and Class B cylinders share a series - so the global unique index on
--    "ProductVariant"."sku" is replaced by a per-product one.
-- 2. The export carries product data the old scrape did not: the catalogue series,
--    the subcategory, capacity/material/standards, specification cards, detail
--    sections and technical tags.

-- 1. Variant catalogue numbers are unique per product listing.
DROP INDEX IF EXISTS "ProductVariant_sku_key";
CREATE UNIQUE INDEX "ProductVariant_productId_sku_key" ON "ProductVariant" ("productId", "sku");
CREATE INDEX "ProductVariant_sku_idx" ON "ProductVariant" ("sku");

-- 2. Product fields carried by the export catalogue.
ALTER TABLE "Product"
  ADD COLUMN "subcategory" TEXT,
  ADD COLUMN "catalogueSeries" TEXT,
  ADD COLUMN "capacity" TEXT,
  ADD COLUMN "material" TEXT,
  ADD COLUMN "standards" TEXT,
  ADD COLUMN "specCards" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "detailSections" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "tags" JSONB NOT NULL DEFAULT '[]';

CREATE INDEX "Product_subcategory_idx" ON "Product" ("subcategory");
CREATE INDEX "Product_catalogueSeries_idx" ON "Product" ("catalogueSeries");

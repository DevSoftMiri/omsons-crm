/**
 * Fills in the product pictures that the first catalogue import left empty.
 *
 *   npm run catalogue:images          # report what would change
 *   npm run catalogue:images -- --yes # write it
 *   npm run catalogue:images -- --yes --force   # also replace existing pictures
 *
 * The catalogue was imported before the CRM served the export's photographs, so
 * every Product row carries `images: []` and the products table, the quotation
 * product picker and the expanded product panel all draw the placeholder icon.
 * The pictures themselves now live in apps/web/public/catalogue (put there by
 * scripts/build-catalogue-images.js), so this matches each product back to its
 * export listing and writes the path the CRM serves.
 *
 * Products added inside the CRM, rather than imported, are left alone: they are
 * matched on the export's own slug, then on the catalogue series, and a product
 * that matches neither is reported and skipped.
 */
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");
const { imagesFor, availableImages } = require("./catalogue-images");

const prisma = new PrismaClient();
const SOURCE = path.join(__dirname, "../../../omsons-all-743-products.json");

async function main() {
  const write = process.argv.includes("--yes");
  const force = process.argv.includes("--force");

  const served = availableImages();
  if (!served.size) {
    console.error("No pictures in apps/web/public/catalogue.");
    console.error("Run: node scripts/build-catalogue-images.js");
    process.exit(1);
  }
  console.log(`${served.size} pictures served from /catalogue`);

  const exported = JSON.parse(fs.readFileSync(SOURCE, "utf8"));
  const listings = Array.isArray(exported.products) ? exported.products : exported;

  // Two indexes, because a handful of listings share a catalogue series while
  // every slug is its own.
  const bySlug = new Map();
  const bySeries = new Map();
  for (const listing of listings) {
    const slug = String(listing.slug ?? "").trim();
    const series = String(listing.catalogueSeries ?? "").trim();
    if (slug && !bySlug.has(slug)) bySlug.set(slug, listing);
    if (series && !bySeries.has(series)) bySeries.set(series, listing);
  }

  const products = await prisma.product.findMany({
    select: { id: true, sku: true, slug: true, name: true, images: true, catalogueSeries: true },
  });
  console.log(`${products.length} products in the database`);

  const writes = [];
  let alreadySet = 0;
  let noPicture = 0;
  const unmatched = [];

  for (const product of products) {
    const current = Array.isArray(product.images) ? product.images : [];
    if (current.length && !force) {
      alreadySet += 1;
      continue;
    }

    const listing =
      bySlug.get(product.slug) ??
      bySeries.get(String(product.catalogueSeries ?? "").trim()) ??
      bySeries.get(String(product.sku ?? "").trim());

    if (!listing) {
      // Still worth a try: a CRM-made product whose SKU is a catalogue series
      // resolves straight off the file name.
      const guessed = imagesFor(
        { catalogueSeries: product.catalogueSeries, catalogueNumbers: [product.sku] },
        served,
      );
      if (guessed.length) writes.push({ id: product.id, images: guessed });
      else unmatched.push(`${product.sku} - ${product.name}`);
      continue;
    }

    const images = imagesFor(listing, served);
    if (!images.length) {
      noPicture += 1;
      continue;
    }
    if (JSON.stringify(images) === JSON.stringify(current)) {
      alreadySet += 1;
      continue;
    }
    writes.push({ id: product.id, images });
  }

  console.log(
    [
      `${writes.length} products to update`,
      `${alreadySet} already correct`,
      `${noPicture} have no picture in the export`,
      `${unmatched.length} not matched to an export listing`,
    ].join(", "),
  );
  if (unmatched.length) {
    console.log("\nNot matched (left untouched):");
    console.log(unmatched.slice(0, 40).join("\n"));
    if (unmatched.length > 40) console.log(`...and ${unmatched.length - 40} more`);
  }

  if (!write) {
    console.log("\nDry run. Re-run with --yes to write.");
    return;
  }

  // Chunked so one failure does not take a 700-statement transaction with it.
  const CHUNK = 100;
  for (let index = 0; index < writes.length; index += CHUNK) {
    const chunk = writes.slice(index, index + CHUNK);
    await prisma.$transaction(
      chunk.map((entry) =>
        prisma.product.update({ where: { id: entry.id }, data: { images: entry.images } }),
      ),
    );
    console.log(`  written ${Math.min(index + CHUNK, writes.length)}/${writes.length}`);
  }
  console.log(`\nDone. ${writes.length} products now have a picture.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

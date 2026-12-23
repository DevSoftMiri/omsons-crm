/**
 * Replaces the CRM product catalogue with the OMSONS export catalogue.
 *
 *   npm run catalogue:import -- --yes
 *
 * This deletes every existing product and variant first, so it refuses to run
 * without --yes. Deal and sales-document line items keep their own snapshot of
 * whatever was quoted (Deal.lineItems / SalesDocument.lineItems are JSON, with
 * no foreign key to Product), so existing deals and quotations are untouched.
 *
 * The mapping itself lives in catalogue-mapping.js.
 */
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");
const { mapCatalogue } = require("./catalogue-mapping");

const prisma = new PrismaClient();
const CHUNK = 500;

const sourcePath = path.resolve(__dirname, "../../../omsons-all-743-products.json");

const chunked = (rows) => {
  const chunks = [];
  for (let index = 0; index < rows.length; index += CHUNK)
    chunks.push(rows.slice(index, index + CHUNK));
  return chunks;
};

async function main() {
  if (!process.argv.includes("--yes")) {
    console.error(
      "This deletes every product and variant in the database before importing.\n" +
        "Re-run with --yes once you are sure:  npm run catalogue:import -- --yes",
    );
    process.exitCode = 1;
    return;
  }

  if (!fs.existsSync(sourcePath)) {
    console.error(`Catalogue export not found at ${sourcePath}`);
    process.exitCode = 1;
    return;
  }

  const exported = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
  const { products, variants, dropped, skuCollisions } = mapCatalogue(exported);
  if (!products.length) {
    console.error("The catalogue export held no products; nothing was changed.");
    process.exitCode = 1;
    return;
  }

  const before = await prisma.product.count();
  await prisma.productVariant.deleteMany({});
  await prisma.product.deleteMany({});
  const remaining = await prisma.product.count();

  for (const chunk of chunked(products)) await prisma.product.createMany({ data: chunk });
  for (const chunk of chunked(variants)) await prisma.productVariant.createMany({ data: chunk });

  const importedProducts = await prisma.product.count();
  const importedVariants = await prisma.productVariant.count();
  const unpriced = await prisma.productVariant.count({ where: { price: null } });

  console.log(
    [
      `Deleted ${before} old products, ${remaining} remaining.`,
      `Imported ${importedProducts} products and ${importedVariants} catalogue numbers.`,
      `${unpriced} variants have no price yet - enter them on the Products page.`,
      dropped ? `Skipped ${dropped} duplicate listing(s) in the export.` : null,
      skuCollisions ? `Suffixed ${skuCollisions} colliding product SKU(s).` : null,
    ]
      .filter(Boolean)
      .join("\n"),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

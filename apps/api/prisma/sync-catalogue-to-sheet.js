/**
 * Makes the catalogue mirror a price list workbook: every catalogue number in
 * the sheet exists in the CRM, and nothing that is absent from the sheet is
 * left on display.
 *
 * Removal is deliberately conservative:
 *   - Catalogue numbers missing from the sheet are deleted, because quotation
 *     line items are JSON snapshots with no foreign key to a variant, so past
 *     documents keep their prices and names whatever happens here.
 *   - A product left with no catalogue numbers is archived rather than deleted,
 *     so it can be brought back without re-entering its copy and images.
 *   - Everything removed is written to a timestamped JSON backup first.
 *
 * Dry run by default; pass --apply to write.
 *
 *   node prisma/sync-catalogue-to-sheet.js "../../Price List updated 29.12.2026 for CRM.xlsx"
 *   node prisma/sync-catalogue-to-sheet.js "<file>" --apply
 */
const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const apply = args.includes("--apply");
const currency = flag("currency", "USD").toUpperCase();
const sheetName = flag("sheet", "For CRM");
const file = args.find(
  (value, index) => !value.startsWith("--") && !["--currency", "--sheet"].includes(args[index - 1]),
);

const ON_REQUEST = /^(on\s*demand|on\s*request|poa|p\.o\.a\.?|quote|tbd|n\/?a)$/i;
const cents = (value) => Math.round(value * 100) / 100;

const parsePrice = (raw) => {
  if (raw === null || raw === undefined) return { kind: "blank" };
  if (typeof raw === "number") return Number.isFinite(raw) ? { kind: "price", value: cents(raw) } : { kind: "blank" };
  const text = String(raw).trim();
  if (!text) return { kind: "blank" };
  if (ON_REQUEST.test(text)) return { kind: "label", value: "On Demand" };
  const numeric = Number(text.replace(/[,\s]/g, "").replace(/^[^0-9.-]+/, ""));
  return Number.isFinite(numeric) ? { kind: "price", value: cents(numeric) } : { kind: "label", value: text.slice(0, 40) };
};

const slugify = (value) =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "item";

const cell = (row, ...names) => {
  for (const name of names) {
    const key = Object.keys(row).find((candidate) => candidate.trim().toLowerCase() === name);
    if (key && row[key] !== null && String(row[key]).trim() !== "") return row[key];
  }
  return null;
};

(async () => {
  if (!file) throw new Error("Give the path to the price list workbook");
  const resolved = path.resolve(process.cwd(), file);
  if (!fs.existsSync(resolved)) throw new Error(`No workbook at ${resolved}`);

  const book = XLSX.readFile(resolved);
  if (!book.Sheets[sheetName]) throw new Error(`No sheet "${sheetName}". Found: ${book.SheetNames.join(", ")}`);
  const rows = XLSX.utils.sheet_to_json(book.Sheets[sheetName], { defval: null });

  const sheetRows = new Map();
  for (const row of rows) {
    const sku = String(cell(row, "cat no.", "cat no", "sku") ?? "").trim();
    if (!sku) continue;
    sheetRows.set(sku, {
      sku,
      description: String(cell(row, "description") ?? "").trim() || "Uncategorised item",
      capacity: cell(row, "capacity") === null ? null : String(cell(row, "capacity")).trim(),
      pack: Number(String(cell(row, "pack") ?? "").replace(/[^0-9]/g, "")) || null,
      hsCode: cell(row, "hs code") === null ? null : String(cell(row, "hs code")).trim(),
      parsed: parsePrice(cell(row, "unit price", "price")),
    });
  }
  const sheetSkus = new Set(sheetRows.keys());
  const bareSkus = new Set([...sheetSkus].map((sku) => sku.replace(/\*+$/, "")));

  const products = await prisma.product.findMany({
    select: { id: true, name: true, sku: true, category: true, variants: { select: { id: true, sku: true } } },
  });
  const existingSkus = new Set();
  for (const product of products) for (const variant of product.variants) existingSkus.add(variant.sku);

  // --- additions -----------------------------------------------------------
  const missing = [...sheetRows.values()].filter(
    (row) => !existingSkus.has(row.sku) && !existingSkus.has(row.sku.replace(/\*+$/, "")),
  );
  const byDescription = new Map();
  for (const row of missing) {
    byDescription.set(row.description, [...(byDescription.get(row.description) ?? []), row]);
  }
  const productByName = new Map(products.map((product) => [product.name.trim().toLowerCase(), product]));
  const additions = { newProducts: [], variantsOnExisting: [] };
  for (const [description, group] of byDescription) {
    const match = productByName.get(description.toLowerCase());
    if (match) additions.variantsOnExisting.push({ productId: match.id, name: description, rows: group });
    else additions.newProducts.push({ name: description, rows: group });
  }

  // --- removals ------------------------------------------------------------
  const removableVariants = [];
  const emptiedProducts = [];
  for (const product of products) {
    const keep = product.variants.filter((v) => sheetSkus.has(v.sku) || bareSkus.has(v.sku));
    const drop = product.variants.filter((v) => !sheetSkus.has(v.sku) && !bareSkus.has(v.sku));
    removableVariants.push(...drop);
    const gainsVariants = byDescription.has(product.name.trim());
    if (drop.length && !keep.length && !gainsVariants) emptiedProducts.push(product);
  }

  const report = {
    workbook: path.basename(resolved),
    sheet: sheetName,
    currency,
    mode: apply ? "apply" : "dry run",
    sheetCatalogueNumbers: sheetSkus.size,
    crmVariantsBefore: existingSkus.size,
    add: {
      catalogueNumbers: missing.length,
      newProducts: additions.newProducts.length,
      addedToExistingProducts: additions.variantsOnExisting.length,
    },
    remove: {
      catalogueNumbers: removableVariants.length,
      productsArchived: emptiedProducts.length,
    },
  };
  console.log(JSON.stringify(report, null, 2));

  if (!apply) {
    console.log("\nDry run: nothing was written. Re-run with --apply to commit.");
    await prisma.$disconnect();
    return;
  }

  // Back up everything about to disappear, so a mistake is recoverable.
  const backupDir = path.resolve(__dirname, "catalogue-backup");
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const doomed = await prisma.productVariant.findMany({
    where: { id: { in: removableVariants.map((v) => v.id) } },
  });
  const archived = await prisma.product.findMany({ where: { id: { in: emptiedProducts.map((p) => p.id) } } });
  const backupPath = path.join(backupDir, `removed-${stamp}.json`);
  fs.writeFileSync(backupPath, JSON.stringify({ variants: doomed, products: archived }, null, 2), "utf8");
  console.log(`\nBackup of everything being removed: ${backupPath}`);

  // --- write additions -----------------------------------------------------
  const variantData = (row) => ({
    sku: row.sku,
    name: `${row.description} - ${row.sku}`,
    specsText: [row.capacity ? `Capacity: ${row.capacity}` : null, row.hsCode ? `HS Code: ${row.hsCode}` : null]
      .filter(Boolean)
      .join(" | ") || null,
    pack: row.pack,
    currency,
    price: row.parsed.kind === "price" ? row.parsed.value : null,
    priceLabel:
      row.parsed.kind === "price" ? row.parsed.value.toFixed(2) : row.parsed.kind === "label" ? row.parsed.value : null,
  });

  let createdProducts = 0;
  let createdVariants = 0;
  const usedSlugs = new Set(
    (await prisma.product.findMany({ select: { slug: true, sku: true } })).flatMap((p) => [p.slug, p.sku]),
  );
  const uniqueKey = (base) => {
    let candidate = base;
    let suffix = 2;
    while (usedSlugs.has(candidate)) candidate = `${base}-${suffix++}`;
    usedSlugs.add(candidate);
    return candidate;
  };

  for (const group of additions.newProducts) {
    const base = slugify(group.name);
    const slug = uniqueKey(base);
    const sku = uniqueKey(`${base}-sku`);
    await prisma.product.create({
      data: {
        sku,
        slug,
        name: group.name,
        category: "Price list 2026",
        variants: { create: group.rows.map(variantData) },
      },
    });
    createdProducts += 1;
    createdVariants += group.rows.length;
  }
  for (const group of additions.variantsOnExisting) {
    await prisma.productVariant.createMany({
      data: group.rows.map((row) => ({ ...variantData(row), productId: group.productId })),
      skipDuplicates: true,
    });
    createdVariants += group.rows.length;
  }
  console.log(`Added ${createdVariants} catalogue numbers (${createdProducts} new products).`);

  // --- write removals ------------------------------------------------------
  let removed = 0;
  const ids = removableVariants.map((v) => v.id);
  for (let index = 0; index < ids.length; index += 500) {
    const batch = ids.slice(index, index + 500);
    const result = await prisma.productVariant.deleteMany({ where: { id: { in: batch } } });
    removed += result.count;
  }
  const archivedResult = await prisma.product.updateMany({
    where: { id: { in: emptiedProducts.map((p) => p.id) } },
    data: { isArchived: true },
  });
  console.log(`Removed ${removed} catalogue numbers; archived ${archivedResult.count} products left with none.`);

  const after = await prisma.productVariant.count();
  console.log(`Catalogue now holds ${after} catalogue numbers.`);
  await prisma.$disconnect();
})().catch(async (error) => {
  console.error(error.message);
  await prisma.$disconnect();
  process.exit(1);
});

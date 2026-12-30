/**
 * Loads a supplier price list workbook into the catalogue.
 *
 * Prices are written exactly as the sheet quotes them, in the sheet's own
 * currency — nothing is converted on the way in, so a figure in the CRM can
 * always be traced back to a cell in the workbook.
 *
 * Runs as a dry run by default and writes a report; pass --apply to write.
 *
 *   node prisma/import-price-list.js "../../Price List updated 29.12.2026 for CRM.xlsx"
 *   node prisma/import-price-list.js "<file>" --apply
 *   node prisma/import-price-list.js "<file>" --currency USD --sheet "For CRM"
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
const file = args.find((value) => !value.startsWith("--") && args[args.indexOf(value) - 1] !== "--currency" && args[args.indexOf(value) - 1] !== "--sheet");
const currency = flag("currency", "USD").toUpperCase();
const sheetName = flag("sheet", "");

/** "On Demand", "POA" and similar mean: quoted on request, not a price of zero. */
const ON_REQUEST = /^(on\s*demand|on\s*request|poa|p\.o\.a\.?|quote|tbd|n\/?a)$/i;

const parsePrice = (raw) => {
  if (raw === null || raw === undefined) return { kind: "blank" };
  // Money is stored to the cent, so round here rather than letting the
  // Decimal(14,2) column round silently behind the report.
  const cents = (value) => Math.round(value * 100) / 100;
  if (typeof raw === "number") return Number.isFinite(raw) ? { kind: "price", value: cents(raw) } : { kind: "blank" };
  const text = String(raw).trim();
  if (!text) return { kind: "blank" };
  if (ON_REQUEST.test(text)) return { kind: "label", value: "On Demand" };
  // Tolerate thousands separators and a stray currency sign.
  const numeric = Number(text.replace(/[,\s]/g, "").replace(/^[^0-9.-]+/, ""));
  return Number.isFinite(numeric) ? { kind: "price", value: cents(numeric) } : { kind: "label", value: text.slice(0, 40) };
};

const parsePack = (raw) => {
  const numeric = Number(String(raw ?? "").replace(/[^0-9]/g, ""));
  return Number.isInteger(numeric) && numeric > 0 ? numeric : null;
};

(async () => {
  if (!file) throw new Error("Give the path to the price list workbook");
  const resolved = path.resolve(process.cwd(), file);
  if (!fs.existsSync(resolved)) throw new Error(`No workbook at ${resolved}`);

  const book = XLSX.readFile(resolved);
  const sheet = sheetName || book.SheetNames[0];
  if (!book.Sheets[sheet]) throw new Error(`No sheet named "${sheet}". Found: ${book.SheetNames.join(", ")}`);
  const rows = XLSX.utils.sheet_to_json(book.Sheets[sheet], { defval: null });

  const column = (row, ...names) => {
    for (const name of names) {
      const key = Object.keys(row).find((candidate) => candidate.trim().toLowerCase() === name);
      if (key) return row[key];
    }
    return null;
  };

  // The sheet can list the same catalogue number twice; the later row wins, and
  // every collision is reported rather than silently resolved.
  const wanted = new Map();
  const duplicates = [];
  const onRequest = [];
  const blanks = [];
  for (const row of rows) {
    const sku = String(column(row, "cat no.", "cat no", "catalogue no.", "sku") ?? "").trim();
    if (!sku) continue;
    const parsed = parsePrice(column(row, "unit price", "price"));
    const pack = parsePack(column(row, "pack"));
    if (wanted.has(sku)) duplicates.push(sku);
    if (parsed.kind === "label") onRequest.push(sku);
    if (parsed.kind === "blank") { blanks.push(sku); continue; }
    wanted.set(sku, { sku, parsed, pack });
  }

  const variants = await prisma.productVariant.findMany({ select: { id: true, sku: true, price: true } });
  const bySku = new Map();
  for (const variant of variants) bySku.set(variant.sku, [...(bySku.get(variant.sku) ?? []), variant]);

  const writes = [];
  const unmatched = [];
  const ambiguous = [];
  for (const [sku, entry] of wanted) {
    // A trailing * in the sheet marks a footnote, not a different catalogue number.
    const matches = bySku.get(sku) ?? bySku.get(sku.replace(/\*+$/, "")) ?? [];
    if (!matches.length) { unmatched.push(sku); continue; }
    if (matches.length > 1) { ambiguous.push(sku); continue; }
    const data = entry.parsed.kind === "price"
      ? { price: entry.parsed.value, priceLabel: entry.parsed.value.toFixed(2), currency }
      : { price: null, priceLabel: entry.parsed.value, currency };
    if (entry.pack !== null) data.pack = entry.pack;
    writes.push({ id: matches[0].id, sku, data });
  }

  const report = {
    workbook: path.basename(resolved),
    sheet,
    currency,
    mode: apply ? "apply" : "dry run",
    sheetRows: rows.length,
    catalogueNumbers: wanted.size,
    willWrite: writes.length,
    pricedOnRequest: onRequest.length,
    blankPriceSkipped: blanks.length,
    duplicateRowsInSheet: duplicates.length,
    unmatchedInCrm: unmatched.length,
    ambiguousInCrm: ambiguous.length,
  };

  const reportDir = path.resolve(__dirname, "price-list-report");
  fs.mkdirSync(reportDir, { recursive: true });
  const csv = (name, header, lines) =>
    fs.writeFileSync(path.join(reportDir, name), [header, ...lines].join("\n"), "utf8");
  csv("unmatched.csv", "Cat no.", unmatched);
  csv("ambiguous.csv", "Cat no.", ambiguous);
  csv("on-request.csv", "Cat no.", onRequest);
  csv(
    "changes.csv",
    "Cat no.,Previous,New,Currency",
    writes.slice(0, 20000).map((write) => {
      const previous = (bySku.get(write.sku) ?? bySku.get(write.sku.replace(/\*+$/, "")) ?? [])[0];
      const before = previous?.price == null ? "" : String(previous.price);
      const after = write.data.price == null ? write.data.priceLabel : String(write.data.price);
      return `${write.sku},${before},${after},${currency}`;
    }),
  );

  console.log(JSON.stringify(report, null, 2));
  console.log(`\nReports written to ${reportDir}`);

  if (!apply) {
    console.log("\nDry run: nothing was written. Re-run with --apply to commit.");
    await prisma.$disconnect();
    return;
  }

  let written = 0;
  const batchSize = 200;
  for (let index = 0; index < writes.length; index += batchSize) {
    const batch = writes.slice(index, index + batchSize);
    await prisma.$transaction(
      batch.map((write) => prisma.productVariant.update({ where: { id: write.id }, data: write.data })),
    );
    written += batch.length;
    process.stdout.write(`\rwritten ${written}/${writes.length}`);
  }
  console.log(`\nDone. ${written} catalogue numbers priced in ${currency}.`);
  await prisma.$disconnect();
})().catch(async (error) => {
  console.error(error.message);
  await prisma.$disconnect();
  process.exit(1);
});

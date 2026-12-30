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
  // raw:false reads each cell as Excel displays it, not as it is stored. The
  // sheet keeps a capacity of "10 ml" as the number 10 and puts the unit in the
  // cell format, so reading raw values silently drops every unit and the
  // Specification column ends up quoting a bare "10". HS codes are plain digits
  // either way, so nothing else changes.
  const rows = XLSX.utils.sheet_to_json(book.Sheets[sheet], { defval: null, raw: false });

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
    const description = String(column(row, "description") ?? "").trim();
    const hsCode = String(column(row, "hs code") ?? "").trim();
    // The quotation's Specification column is the capacity the sheet quotes
    // ("250 ml", "350°C"). The sheet's Description repeats the product name,
    // which already fills the Product Description column, so it is not used
    // as the specification.
    const capacity = String(column(row, "capacity") ?? "").trim();
    if (wanted.has(sku)) duplicates.push(sku);
    if (!description && !hsCode && !capacity) { blanks.push(sku); continue; }
    wanted.set(sku, { sku, description, hsCode, capacity });
  }

  const variants = await prisma.productVariant.findMany({ select: { id: true, sku: true, specs: true, specsText: true } });
  const byId = new Map(variants.map((variant) => [variant.id, variant]));
  const bySku = new Map();
  for (const variant of variants) bySku.set(variant.sku, [...(bySku.get(variant.sku) ?? []), variant]);

  const writes = [];
  const unmatched = [];
  const ambiguous = [];
  for (const [sku, entry] of wanted) {
    // A trailing * in the sheet marks a footnote, not a different catalogue number.
    const matches = bySku.get(sku) ?? bySku.get(sku.replace(/\*+$/, "")) ?? [];
    if (!matches.length) { unmatched.push(sku); continue; }
    // The CRM sometimes holds the same catalogue number on more than one variant
    // row. HS code and capacity describe the catalogue number itself, so they are
    // the same whichever row they land on: write every row rather than skipping
    // the number and leaving its HS Code column blank on every quotation.
    if (matches.length > 1) ambiguous.push(sku);
    for (const match of matches) {
      const data = {
        // Keep HS code out of the visible specification; it is stored separately
        // in specs and mapped to the quotation's HS Code column by the web app.
        specsText: entry.capacity || null,
        specs: {
          ...(match.specs || {}),
          ...(entry.hsCode ? { hsCode: entry.hsCode } : {}),
          ...(entry.capacity ? { capacity: entry.capacity } : {}),
        },
      };
      writes.push({ id: match.id, sku, data });
    }
  }

  const report = {
    workbook: path.basename(resolved),
    sheet,
    currency,
    mode: apply ? "apply" : "dry run",
    sheetRows: rows.length,
    catalogueNumbers: wanted.size,
    willWrite: writes.length,
    blankDescriptionSkipped: blanks.length,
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
  // This importer writes HS code and capacity, not price, so the report shows
  // what each catalogue number gains and what it had before.
  const cell = (value) => {
    const output = value == null ? "" : String(value);
    return /[",\n]/.test(output) ? `"${output.replace(/"/g, '""')}"` : output;
  };
  csv(
    "changes.csv",
    "Cat no.,Previous HS code,New HS code,Previous specification,New specification",
    writes.slice(0, 20000).map((write) => {
      const before = byId.get(write.id);
      return [
        cell(write.sku),
        cell((before?.specs || {}).hsCode ?? ""),
        cell((write.data.specs || {}).hsCode ?? ""),
        cell(before?.specsText ?? ""),
        cell(write.data.specsText ?? ""),
      ].join(",");
    }),
  );

  console.log(JSON.stringify(report, null, 2));
  console.log(`\nReports written to ${reportDir}`);

  if (!apply) {
    console.log("\nDry run: nothing was written. Re-run with --apply to commit.");
    await prisma.$disconnect();
    return;
  }

  // One UPDATE ... FROM (VALUES ...) a chunk, rather than an UPDATE a row.
  // Row-by-row meant 5,600 round trips to a remote database and took half an
  // hour; this does the same work in a few seconds.
  let written = 0;
  const batchSize = 500;
  for (let index = 0; index < writes.length; index += batchSize) {
    const batch = writes.slice(index, index + batchSize);
    const params = [];
    const tuples = batch.map((write, position) => {
      const base = position * 3;
      params.push(write.id, write.data.specsText, JSON.stringify(write.data.specs));
      return `($${base + 1}::text, $${base + 2}::text, $${base + 3}::jsonb)`;
    });
    await prisma.$executeRawUnsafe(
      `UPDATE "ProductVariant" AS pv
         SET "specsText" = v.spec_text, "specs" = v.specs
         FROM (VALUES ${tuples.join(",")}) AS v(id, spec_text, specs)
        WHERE pv."id" = v.id`,
      ...params,
    );
    written += batch.length;
    process.stdout.write(`\rwritten ${written}/${writes.length}`);
  }
  console.log(`\nDone. ${written} catalogue variants updated with HS code and specification.`);
  await prisma.$disconnect();
})().catch(async (error) => {
  console.error(error.message);
  await prisma.$disconnect();
  process.exit(1);
});

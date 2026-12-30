/**
 * Maps the OMSONS export-catalogue JSON onto the CRM's Product / ProductVariant
 * shape.
 *
 * This file is pure: it takes the parsed JSON and returns rows. The database
 * work lives in import-catalogue.js, so the mapping can be tested on its own
 * (see apps/api/test/catalogue-import.test.ts).
 *
 * What the export does and does not carry
 * ---------------------------------------
 * It carries the real catalogue series (1206.100), the real catalogue numbers
 * (1206.100.01), the category tree, specification cards, bullet points and
 * detail sections. It carries no prices, and no per-variant dimensions - the
 * `tableColumns` field names the columns of the printed catalogue table but the
 * rows themselves are not in the export. So every variant imports with an empty
 * spec set and a null price, and the price is filled in from inside the CRM.
 *
 * It does carry image paths, pointing at the public website. Those are resolved
 * against the copies the CRM serves itself - see catalogue-images.js.
 */
const { imagesFor } = require("./catalogue-images");

/** Strips the surrounding whitespace off a value that may be absent. */
const text = (value) => {
  const trimmed = typeof value === "string" ? value.trim() : "";
  return trimmed || null;
};

const list = (value) => (Array.isArray(value) ? value : []);

/** Escapes the four characters that would otherwise break the description HTML. */
const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/**
 * The catalogue series a catalogue number belongs to: 1206.100.01 -> 1206.100.
 * Numbers that do not follow the dotted series form (244S/1) have no series.
 */
const seriesOf = (catalogueNumber) => {
  const match = /^(\d+\.\d+)\./.exec(String(catalogueNumber ?? "").trim());
  return match ? match[1] : null;
};

/**
 * The pack quantity, when the specification cards state it as a plain count.
 * Cards like "1 x 10" or "As required" are left for a human to enter.
 */
const packQuantity = (specificationCards) => {
  const card = list(specificationCards).find(
    (entry) => String(entry?.label ?? "").trim().toLowerCase() === "pack quantity",
  );
  const value = String(card?.value ?? "").trim();
  if (!/^\d+$/.test(value)) return null;
  const pack = Number(value);
  return pack > 0 ? pack : null;
};

/**
 * The specification line shown next to a catalogue number in the quotation
 * picker and on the printed document. The export has no per-variant
 * measurements, so this is the product's own specification: its capacity and
 * material, then whatever else the specification cards state, minus the cards
 * that only repeat the catalogue numbering or the variant count.
 */
const SKIPPED_SPEC_CARDS = new Set([
  "catalogue series",
  "catalogue no.",
  "catalogue no",
  "options",
  "sizes",
  "pack quantity",
]);

const specificationText = (product) => {
  const parts = [];
  const capacity = text(product.capacity);
  const material = text(product.material);
  if (capacity) parts.push(`Capacity: ${capacity}`);
  if (material) parts.push(`Material: ${material}`);
  for (const card of list(product.specificationCards)) {
    const label = text(card?.label);
    const value = text(card?.value);
    if (!label || !value) continue;
    if (SKIPPED_SPEC_CARDS.has(label.toLowerCase())) continue;
    if (label.toLowerCase() === "capacity" && capacity) continue;
    if (label.toLowerCase() === "material" && material) continue;
    parts.push(`${label}: ${value}`);
  }
  const standards = text(product.standards);
  if (standards) parts.push(`Standard: ${standards}`);
  return parts.length ? parts.join("; ") : null;
};

/** The description, as the products page renders it: a lead line plus the bullets. */
const descriptionHtml = (product) => {
  const lead = text(product.description);
  const bullets = list(product.bulletPoints).map(text).filter(Boolean);
  const pieces = [];
  if (lead) pieces.push(`<strong>${escapeHtml(lead)}</strong>`);
  if (bullets.length)
    pieces.push(`<ul>${bullets.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>`);
  return pieces.length ? pieces.join("") : null;
};

/**
 * The product-level SKU. The catalogue series is the right answer when the
 * export has one, but 97 products have no series and a handful of series are
 * shared by two listings, so it falls back to the series implied by the first
 * catalogue number and then to the slug.
 */
const baseSku = (product) => {
  const series = text(product.catalogueSeries);
  if (series) return series;
  const implied = list(product.catalogueNumbers).map(seriesOf).find(Boolean);
  if (implied) return implied;
  const first = text(list(product.catalogueNumbers)[0]);
  if (first) return first;
  return String(product.slug ?? "").trim().toUpperCase() || "UNKNOWN";
};

/**
 * Drops the entries that are the same listing twice over - same name, same
 * series, same catalogue numbers. The export has two of these.
 */
const withoutDuplicates = (products) => {
  const seen = new Set();
  const kept = [];
  for (const product of products) {
    const key = [
      String(product.name ?? "").trim(),
      String(product.catalogueSeries ?? "").trim(),
      list(product.catalogueNumbers).join(","),
    ].join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(product);
  }
  return { kept, dropped: products.length - kept.length };
};

/**
 * Turns the export into rows ready for the database.
 *
 * Returns `{ products, variants, dropped, skuCollisions }`. Products carry a
 * generated id so the variants can point at them without a second round trip.
 *
 * `available` is the set of picture file stems the web app serves; it defaults
 * to whatever is in apps/web/public/catalogue and is injectable for tests.
 */
function mapCatalogue(exported, available = undefined) {
  const source = list(exported?.products ?? exported);
  const { kept, dropped } = withoutDuplicates(source);

  const usedSkus = new Map();
  const products = [];
  const variants = [];
  let skuCollisions = 0;

  kept.forEach((product, index) => {
    // A stable id, so re-running the import against a fresh database yields the
    // same rows and the mapping can be asserted on in tests.
    const id = `cat-${String(index + 1).padStart(4, "0")}`;

    let sku = baseSku(product);
    if (usedSkus.has(sku)) {
      const next = usedSkus.get(sku) + 1;
      usedSkus.set(sku, next);
      sku = `${sku}-${next}`;
      skuCollisions += 1;
    }
    usedSkus.set(sku, usedSkus.get(sku) ?? 1);

    const parent = text(product.parentCategory);
    const sub = text(product.subcategory);
    const categories = [];
    if (parent) categories.push(parent);
    if (parent && sub) categories.push(`${parent} > ${sub}`);
    else if (sub) categories.push(sub);

    products.push({
      id,
      sku,
      slug: String(product.slug ?? "").trim() || sku.toLowerCase(),
      name: String(product.name ?? "").trim(),
      category: parent,
      subcategory: sub,
      categories,
      catalogueSeries: text(product.catalogueSeries),
      capacity: text(product.capacity),
      material: text(product.material),
      standards: text(product.standards),
      page: null,
      features: list(product.bulletPoints).map(text).filter(Boolean),
      specCards: list(product.specificationCards).filter(
        (card) => text(card?.label) && text(card?.value),
      ),
      detailSections: list(product.detailSections),
      tags: list(product.technicalTags).map(text).filter(Boolean),
      descriptionHtml: descriptionHtml(product),
      // The export's own image paths point at the public website, so they are
      // resolved against the copies the CRM serves. A listing the export has no
      // picture for imports with none, and falls back to a placeholder icon.
      images: imagesFor(product, available),
      isArchived: product.isActive === false,
    });

    const pack = packQuantity(product.specificationCards);
    const specsText = specificationText(product);
    // `variantCount` disagrees with the array for 44 products; the array wins.
    const catalogueNumbers = [
      ...new Set(list(product.catalogueNumbers).map(text).filter(Boolean)),
    ];
    for (const catalogueNumber of catalogueNumbers) {
      variants.push({
        productId: id,
        sku: catalogueNumber,
        name: `${String(product.name ?? "").trim()} - ${catalogueNumber}`,
        slug: null,
        // No per-variant measurements exist in the export.
        specs: {},
        specsText,
        pack,
        // Prices are entered in the CRM, not imported.
        price: null,
        priceLabel: null,
        priceBasis: null,
        // Catalogue items are stocked by default; sales staff flag the rare
        // exceptions from the products page.
        inStock: true,
        images: [],
      });
    }
  });

  return { products, variants, dropped, skuCollisions };
}

module.exports = {
  mapCatalogue,
  baseSku,
  seriesOf,
  packQuantity,
  specificationText,
  descriptionHtml,
  withoutDuplicates,
};

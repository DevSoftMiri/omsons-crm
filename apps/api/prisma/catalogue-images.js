/**
 * Works out which picture belongs to a catalogue product.
 *
 * The export JSON carries image paths that point at the public website
 * (`/assets/export%20catalogue%20images/1206.100.jpg`), which the CRM does not
 * serve. The same photographs now live in the CRM's own web app under
 * `apps/web/public/catalogue`, resized by scripts/build-catalogue-images.js, and
 * are served at `/catalogue/<catalogue series>.jpg`.
 *
 * So the job here is to turn an export path - or, where the export has no image
 * at all, a catalogue series - into a path the CRM serves, and to return nothing
 * rather than a broken link when no such file exists. 580 of the 743 listings
 * resolve to a photograph; the remaining 163 (mostly assemblies and brushes)
 * have no picture in the export and fall back to the placeholder icon the
 * products table and the quotation picker already draw.
 */
const fs = require("fs");
const path = require("path");

const PUBLIC_PREFIX = "/catalogue";
const IMAGE_DIR = path.join(__dirname, "../../web/public/catalogue");

/**
 * The catalogue series a catalogue number belongs to: 1206.100.01 -> 1206.100.
 * Numbers that do not follow the dotted series form (244S/1) have no series.
 */
const seriesOf = (catalogueNumber) => {
  const match = /^(\d+\.\d+)\./.exec(String(catalogueNumber ?? "").trim());
  return match ? match[1] : null;
};

/** The file name an export image path points at, without its extension. */
const stemOf = (reference) => {
  const value = String(reference ?? "").trim();
  if (!value) return null;
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    // A path with a stray % is used as-is rather than dropped.
  }
  const file = decoded.split(/[\\/]/).pop() ?? "";
  const stem = file.replace(/\.[a-z0-9]+$/i, "").trim();
  return stem || null;
};

/**
 * The set of pictures the web app serves, by file stem. Read once per process;
 * an empty set (nobody has run the image build yet) means products import
 * without pictures rather than with links that 404.
 */
let cached = null;
function availableImages() {
  if (cached) return cached;
  try {
    cached = new Set(
      fs
        .readdirSync(IMAGE_DIR)
        .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file))
        .map((file) => file.replace(/\.[a-z0-9]+$/i, "")),
    );
  } catch {
    cached = new Set();
  }
  return cached;
}

/**
 * The pictures for one export product, as CRM paths, most specific first.
 *
 * `available` is injectable so the mapping can be tested without touching the
 * image folder.
 */
function imagesFor(product, available = availableImages()) {
  const candidates = [];
  const push = (stem) => {
    if (stem && !candidates.includes(stem)) candidates.push(stem);
  };

  // What the export itself points at, then its gallery, then the series the
  // product and its catalogue numbers belong to.
  push(stemOf(product?.imageUrl));
  for (const entry of Array.isArray(product?.galleryImages) ? product.galleryImages : []) {
    push(stemOf(entry));
  }
  push(String(product?.catalogueSeries ?? "").trim() || null);
  for (const number of Array.isArray(product?.catalogueNumbers) ? product.catalogueNumbers : []) {
    push(seriesOf(number));
  }

  return candidates.filter((stem) => available.has(stem)).map((stem) => `${PUBLIC_PREFIX}/${stem}.jpg`);
}

module.exports = { imagesFor, availableImages, stemOf, seriesOf, IMAGE_DIR, PUBLIC_PREFIX };

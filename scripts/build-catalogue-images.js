/**
 * Copies the OMSONS export-catalogue product photographs into the CRM web app's
 * public folder, resized for the sizes the CRM actually renders them at.
 *
 *   node scripts/build-catalogue-images.js [source-folder] [output-folder]
 *
 * The source files are print resolution - 907 files, 190 MB - while the CRM
 * shows them as a 40px table thumbnail, a 44px quotation-picker thumbnail and a
 * ~160px preview in the expanded product panel. They are therefore capped at
 * 640px on the long edge, which takes the set to ~12 MB, small enough to live in
 * the repository and be served straight out of `apps/web/public`.
 *
 * File names are the catalogue series (1206.100.jpg); that is what
 * apps/api/prisma/catalogue-images.js matches products against, so renaming them
 * breaks the link between a product and its picture.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const DEFAULT_SRC = path.join(
  __dirname,
  "../../Omsons-Export/frontend/public/assets/export catalogue images",
);
const DEFAULT_OUT = path.join(__dirname, "../apps/web/public/catalogue");

async function main() {
  const src = process.argv[2] || DEFAULT_SRC;
  const out = process.argv[3] || DEFAULT_OUT;
  if (!fs.existsSync(src)) {
    console.error(`Source folder not found: ${src}`);
    console.error("Pass the export catalogue image folder as the first argument.");
    process.exit(1);
  }

  fs.mkdirSync(out, { recursive: true });
  const files = fs.readdirSync(src).filter((file) => /\.(jpe?g|png|webp)$/i.test(file));
  let written = 0;
  let bytesIn = 0;
  let bytesOut = 0;
  const failed = [];

  for (const file of files) {
    const stem = path.basename(file, path.extname(file));
    const from = path.join(src, file);
    const to = path.join(out, `${stem}.jpg`);
    try {
      bytesIn += fs.statSync(from).size;
      await sharp(from)
        // Catalogue shots are cut-outs on white; flatten keeps a transparent PNG
        // from turning black once it is encoded as JPEG.
        .resize({ width: 640, height: 640, fit: "inside", withoutEnlargement: true })
        .flatten({ background: "#ffffff" })
        .jpeg({ quality: 80, mozjpeg: true })
        .toFile(to);
      bytesOut += fs.statSync(to).size;
      written += 1;
    } catch (error) {
      failed.push(`${file}: ${error.message}`);
    }
  }

  console.log(`Written ${written} of ${files.length} images to ${out}`);
  console.log(`${(bytesIn / 1e6).toFixed(1)} MB in, ${(bytesOut / 1e6).toFixed(1)} MB out`);
  if (failed.length) {
    console.log(`\n${failed.length} failed:`);
    console.log(failed.join("\n"));
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

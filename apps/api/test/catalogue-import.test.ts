/**
 * The catalogue export is mapped onto Product / ProductVariant by a pure
 * function, so what the import will write can be asserted without a database.
 *
 *   npm run test:catalogue
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

// The mapping is plain CommonJS so the import script can require it directly.
const {
  mapCatalogue,
  baseSku,
  seriesOf,
  packQuantity,
  specificationText,
  descriptionHtml,
  withoutDuplicates,
} = require("../prisma/catalogue-mapping");
const { imagesFor, availableImages } = require("../prisma/catalogue-images");

const sourcePath = path.resolve(__dirname, "../../../omsons-all-743-products.json");
const exported = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
const mapped = mapCatalogue(exported);

test("the export holds the 743 products it says it does", () => {
  assert.equal(exported.products.length, 743);
  assert.equal(exported.productCount, 743);
});

test("the two duplicate listings are dropped", () => {
  const { dropped } = withoutDuplicates(exported.products);
  assert.equal(dropped, 2);
  assert.equal(mapped.dropped, 2);
  assert.equal(mapped.products.length, 741);
});

test("every catalogue number becomes a variant", () => {
  // 7,122 numbers in the export, less the two duplicate listings and the handful
  // of numbers repeated inside a single listing.
  assert.equal(mapped.variants.length, 7114);
  const perProduct = new Map<string, number>();
  for (const variant of mapped.variants)
    perProduct.set(variant.productId, (perProduct.get(variant.productId) ?? 0) + 1);
  // Every product has at least one catalogue number.
  assert.equal(perProduct.size, mapped.products.length);
});

test("no variant arrives with a price", () => {
  const priced = mapped.variants.filter(
    (variant: { price: unknown; priceLabel: unknown; priceBasis: unknown }) =>
      variant.price !== null || variant.priceLabel !== null || variant.priceBasis !== null,
  );
  assert.deepEqual(priced, []);
});

test("no variant arrives in stock or with an image of its own", () => {
  assert.ok(mapped.variants.every((variant: { inStock: boolean }) => variant.inStock === false));
  // The export has no per-catalogue-number photographs; a catalogue number is
  // shown with its product's picture.
  assert.ok(mapped.variants.every((variant: { images: unknown[] }) => variant.images.length === 0));
});

test("products take the pictures the CRM serves, and no broken links", () => {
  // Resolved against what is actually in apps/web/public/catalogue, so a listing
  // either gets a file that exists or gets nothing.
  const served = availableImages();
  const withImages = mapped.products.filter(
    (product: { images: string[] }) => product.images.length > 0,
  );
  assert.ok(withImages.length > 500, `only ${withImages.length} products resolved to a picture`);
  for (const product of withImages as Array<{ images: string[] }>) {
    for (const image of product.images) {
      assert.match(image, /^\/catalogue\/[^/]+\.jpg$/);
      assert.ok(
        served.has(path.basename(image, ".jpg")),
        `${image} is not in apps/web/public/catalogue`,
      );
    }
  }
});

test("an export image path resolves to the file the CRM serves", () => {
  const available = new Set(["1206.100"]);
  assert.deepEqual(
    imagesFor(
      { imageUrl: "/assets/export%20catalogue%20images/1206.100.jpg", catalogueSeries: "1206.100" },
      available,
    ),
    ["/catalogue/1206.100.jpg"],
  );
  // A listing with no image of its own falls back to its catalogue series.
  assert.deepEqual(
    imagesFor({ catalogueNumbers: ["1206.100.01"] }, available),
    ["/catalogue/1206.100.jpg"],
  );
  // And a listing whose picture is not served gets nothing, never a broken link.
  assert.deepEqual(imagesFor({ imageUrl: "/assets/nope.jpg", catalogueSeries: "9999.999" }, available), []);
});

test("product SKUs and slugs are unique", () => {
  const skus = mapped.products.map((product: { sku: string }) => product.sku);
  const slugs = mapped.products.map((product: { slug: string }) => product.slug);
  assert.equal(new Set(skus).size, skus.length);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.ok(skus.every(Boolean));
});

test("catalogue numbers are unique within a product, as the schema now requires", () => {
  const seen = new Set<string>();
  for (const variant of mapped.variants) {
    const key = `${variant.productId}|${variant.sku}`;
    assert.ok(!seen.has(key), `duplicate catalogue number within a product: ${key}`);
    seen.add(key);
  }
});

test("a catalogue number may still appear under two listings", () => {
  const owners = new Map<string, Set<string>>();
  for (const variant of mapped.variants) {
    if (!owners.has(variant.sku)) owners.set(variant.sku, new Set());
    owners.get(variant.sku)!.add(variant.productId);
  }
  const shared = [...owners.values()].filter((set) => set.size > 1);
  // 2412.100.01 and friends sit under both the Class A and the Class B cylinder.
  assert.ok(shared.length > 0);
});

test("the series is read off a dotted catalogue number", () => {
  assert.equal(seriesOf("1206.100.01"), "1206.100");
  assert.equal(seriesOf("244S/1"), null);
  assert.equal(seriesOf(""), null);
  assert.equal(seriesOf(undefined), null);
});

test("a product with no catalogue series falls back to one it can derive", () => {
  assert.equal(baseSku({ catalogueSeries: "1206.100", catalogueNumbers: [] }), "1206.100");
  assert.equal(
    baseSku({ catalogueSeries: "", catalogueNumbers: ["1417.100.01", "1417.101.01"] }),
    "1417.100",
  );
  // A number outside the dotted form is used as it stands.
  assert.equal(baseSku({ catalogueSeries: "", catalogueNumbers: ["244S/1"] }), "244S/1");
  assert.equal(baseSku({ catalogueSeries: "", catalogueNumbers: [], slug: "pycnometers" }), "PYCNOMETERS");
});

test("colliding product SKUs are suffixed rather than dropped", () => {
  const { products, skuCollisions } = mapCatalogue({
    products: [
      { name: "Flasks A", slug: "flasks-a", catalogueSeries: "3600.109", catalogueNumbers: ["3600.109.01"] },
      { name: "Flasks B", slug: "flasks-b", catalogueSeries: "3600.109", catalogueNumbers: ["3600.109.02"] },
      { name: "Flasks C", slug: "flasks-c", catalogueSeries: "3600.109", catalogueNumbers: ["3600.109.03"] },
    ],
  });
  assert.deepEqual(
    products.map((product: { sku: string }) => product.sku),
    ["3600.109", "3600.109-2", "3600.109-3"],
  );
  assert.equal(skuCollisions, 2);
});

test("the pack quantity is taken only when it is a plain count", () => {
  assert.equal(packQuantity([{ label: "Pack quantity", value: "10" }]), 10);
  assert.equal(packQuantity([{ label: "Pack Quantity", value: " 6 " }]), 6);
  assert.equal(packQuantity([{ label: "Pack quantity", value: "1 x 10" }]), null);
  assert.equal(packQuantity([{ label: "Pack quantity", value: "As required" }]), null);
  assert.equal(packQuantity([{ label: "Capacity", value: "10" }]), null);
  assert.equal(packQuantity(undefined), null);
});

test("the category tree becomes category, subcategory and the categories path", () => {
  const { products } = mapCatalogue({
    products: [
      {
        name: "Beakers",
        slug: "beakers",
        parentCategory: "Lab Glassware",
        subcategory: "Beakers",
        catalogueSeries: "1206.100",
        catalogueNumbers: ["1206.100.01"],
      },
    ],
  });
  assert.equal(products[0].category, "Lab Glassware");
  assert.equal(products[0].subcategory, "Beakers");
  assert.deepEqual(products[0].categories, ["Lab Glassware", "Lab Glassware > Beakers"]);
});

test("the specification line describes the product, since variants have none", () => {
  const specs = specificationText({
    capacity: "250–2000 mL",
    material: "Borosilicate glass 3.3",
    standards: "ASTM E960",
    specificationCards: [
      { label: "Capacity", value: "250 mL–2 L" },
      { label: "Sizes", value: "4" },
      { label: "Height", value: "115–230 mm" },
      { label: "Pack quantity", value: "1" },
      { label: "Catalogue series", value: "1206.100" },
    ],
  });
  assert.equal(
    specs,
    "Capacity: 250–2000 mL; Material: Borosilicate glass 3.3; Height: 115–230 mm; Standard: ASTM E960",
  );
  assert.equal(specificationText({ specificationCards: [] }), null);
});

test("every imported variant carries a specification or an honest blank", () => {
  const described = mapped.variants.filter(
    (variant: { specsText: string | null }) => variant.specsText,
  );
  // The great majority of listings state a capacity, a material or a spec card.
  assert.ok(described.length > mapped.variants.length * 0.75);
});

test("the description is the lead line plus the bullets, escaped", () => {
  assert.equal(
    descriptionHtml({ description: "Made of Borosilicate 3.3 Glass.", bulletPoints: ["A & B", "<C>"] }),
    "<strong>Made of Borosilicate 3.3 Glass.</strong><ul><li>A &amp; B</li><li>&lt;C&gt;</li></ul>",
  );
  assert.equal(descriptionHtml({ description: "", bulletPoints: [] }), null);
});

test("the seven parent categories and 88 subcategories come through", () => {
  const categories = new Set(
    mapped.products.map((product: { category: string | null }) => product.category),
  );
  const subcategories = new Set(
    mapped.products.map((product: { subcategory: string | null }) => product.subcategory),
  );
  assert.equal(categories.size, 7);
  assert.equal(subcategories.size, 88);
});

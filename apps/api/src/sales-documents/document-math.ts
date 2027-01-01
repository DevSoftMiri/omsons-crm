/**
 * Option lists and arithmetic for export quotations and proforma invoices.
 *
 * Every list here is taken from the printed OMSONS templates
 * (OMSONS-Export-Quotation-Template.html / OMSONS-Proforma-Invoice-Template.html)
 * so what the CRM accepts and what the document can show stay in step.
 *
 * `computeTotals` is the authority for every money field on a revision: the
 * client's numbers are never trusted. The web editor keeps a literal port of it
 * in apps/web/src/features/sales-documents/document-math.ts for live preview —
 * change both together.
 */

export const DOC_TYPES = ["QUOTATION", "PROFORMA"] as const;
export type DocType = (typeof DOC_TYPES)[number];

export const DOC_STATUSES = [
  "DRAFT",
  "SENT",
  "REVISED",
  "ACCEPTED",
  "REJECTED",
  "EXPIRED",
  "CANCELLED",
] as const;
export type DocStatus = (typeof DOC_STATUSES)[number];

export const INCOTERMS = [
  "FCA", "FOB", "FOR", "EXW", "FAS", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP",
] as const;

/** Incoterms where the seller carries the main carriage, so freight may be charged. */
export const FREIGHT_INCOTERMS = ["CFR", "CIF", "CPT", "CIP"] as const;
/** Incoterms where the seller insures the goods, so insurance may be charged. */
export const INSURANCE_INCOTERMS = ["CIF", "CIP"] as const;

export const MODES_OF_SHIPMENT = ["Sea - LCL", "Sea - FCL", "By Air", "Courier"] as const;

export const PORTS_OF_LOADING = [
  "Nhava Sheva (JNPT)",
  "Mundra",
  "ICD Tughlakabad, Delhi",
  "IGI Airport, New Delhi",
] as const;

export const PAYMENT_TERMS = [
  "100% advance by TT with PO",
  "50% advance and 50% before dispatch",
  "Irrevocable LC at sight",
  "Credit (approved distributors)",
] as const;

export const PARTIAL_TRANSHIPMENT = ["Allowed", "Not allowed"] as const;

/**
 * The major trading currencies OMSONS quotes in. "EURO" is kept at the end only
 * so documents written before the ISO codes were adopted still validate; new
 * documents are saved as "EUR".
 */
export const CURRENCIES = [
  "USD",
  "EUR",
  "INR",
  "GBP",
  "AED",
  "SAR",
  "AUD",
  "CAD",
  "SGD",
  "CHF",
  "JPY",
  "CNY",
  "EURO",
] as const;
export type Currency = (typeof CURRENCIES)[number];

/** The symbol printed beside a figure, and the words used in amount-in-words. */
export const CURRENCY_NAMES: Record<Currency, { symbol: string; major: string; minor: string }> = {
  USD: { symbol: "$", major: "US Dollars", minor: "Cents" },
  EUR: { symbol: "\u20ac", major: "Euro", minor: "Cents" },
  INR: { symbol: "\u20b9", major: "Indian Rupees", minor: "Paise" },
  GBP: { symbol: "\u00a3", major: "Pounds Sterling", minor: "Pence" },
  AED: { symbol: "\u062f.\u0625", major: "UAE Dirhams", minor: "Fils" },
  SAR: { symbol: "\ufdfc", major: "Saudi Riyals", minor: "Halalas" },
  AUD: { symbol: "A$", major: "Australian Dollars", minor: "Cents" },
  CAD: { symbol: "C$", major: "Canadian Dollars", minor: "Cents" },
  SGD: { symbol: "S$", major: "Singapore Dollars", minor: "Cents" },
  CHF: { symbol: "CHF", major: "Swiss Francs", minor: "Rappen" },
  JPY: { symbol: "\u00a5", major: "Japanese Yen", minor: "Sen" },
  CNY: { symbol: "CN\u00a5", major: "Chinese Yuan", minor: "Fen" },
  EURO: { symbol: "\u20ac", major: "Euro", minor: "Cents" },
};

/** The symbol for a currency code, falling back to the code itself. */
export const currencySign = (currency: string): string =>
  CURRENCY_NAMES[currency as Currency]?.symbol ?? currency;

/** The six rows of the "DOCUMENTS PROVIDED" block, in template order. */
export const DOCUMENTS_PROVIDED_FIELDS = [
  "commercialInvoice",
  "packingList",
  "billOfLading",
  "legalisation",
  "preShipmentInspection",
  "certificateOfOrigin",
] as const;

export const PARTY_FIELDS = [
  "companyName",
  "contactPerson",
  "address",
  "country",
  "email",
  "phone",
] as const;

export const BANK_FIELDS = [
  "beneficiaryName",
  "beneficiaryAddress",
  "bankName",
  "branchAddress",
  "accountNo",
  "swift",
  "ifsc",
  "paymentReference",
] as const;

export type Party = Record<(typeof PARTY_FIELDS)[number], string>;

export type LineItem = {
  srNo: number;
  catalogueNo: string;
  description: string;
  specification: string;
  hsCode: string;
  packSize: number;
  qty: number;
  unitPrice: number;
  discountPct: number;
  netPrice: number;
  amount: number;
  productId: string | null;
  variantId: string | null;
};

export type ChargeInput = {
  additionalDiscountPct?: number;
  additionalDiscountAmount?: number;
  packingCharges?: number;
  documentationCharges?: number;
  inlandFreight?: number;
  oceanAirFreight?: number;
  insurance?: number;
};

export type Totals = {
  lineItems: LineItem[];
  productValue: number;
  additionalDiscountPct: number;
  additionalDiscountAmount: number;
  packingCharges: number;
  documentationCharges: number;
  inlandFreight: number;
  oceanAirFreight: number;
  insurance: number;
  grandTotal: number;
};

export const round2 = (value: number) =>
  Math.round((Number.isFinite(value) ? value : 0) * 100 + Number.EPSILON) / 100;

const num = (value: unknown, fallback = 0) => {
  const parsed = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : fallback;
};

const text = (value: unknown) => (value === null || value === undefined ? "" : String(value).trim());

/**
 * Normalises one product row and derives its two money columns.
 *
 * Unit price and quantity are both per piece, so net price is one discounted
 * piece and amount the discounted quantity ordered. Pack size is a property of
 * the product that is printed for the buyer's information; it is deliberately
 * kept out of the arithmetic, because multiplying by it once for net price and
 * again for amount charged a pack of six six times over.
 *
 * Amount is taken from the rounded net price rather than from full precision,
 * so the two printed columns reconcile: a buyer multiplying net price by the
 * quantity on the page arrives at the amount on the page.
 */
export const computeLine = (raw: Record<string, unknown>, srNo: number): LineItem => {
  const packSize = Math.max(num(raw.packSize, 1), 0) || 1;
  const qty = Math.max(num(raw.qty), 0);
  const unitPrice = Math.max(num(raw.unitPrice), 0);
  const discountPct = Math.min(Math.max(num(raw.discountPct), 0), 100);
  const netPrice = round2(unitPrice * (1 - discountPct / 100));
  return {
    srNo,
    catalogueNo: text(raw.catalogueNo),
    description: text(raw.description),
    specification: text(raw.specification),
    hsCode: text(raw.hsCode),
    packSize,
    qty,
    unitPrice: round2(unitPrice),
    discountPct,
    netPrice,
    amount: round2(netPrice * qty),
    productId: text(raw.productId) || null,
    variantId: text(raw.variantId) || null,
  };
};

/**
 * Recomputes every money field from the product rows and the charge block.
 *
 * An additional discount may be given as a percentage or as a flat amount; the
 * percentage wins when both are present, so the printed document's two rows
 * always agree with each other.
 */
export const computeTotals = (rawLines: unknown, charges: ChargeInput = {}): Totals => {
  const lineItems = (Array.isArray(rawLines) ? rawLines : [])
    .map((line) => computeLine((line ?? {}) as Record<string, unknown>, 0))
    .filter((line) => line.catalogueNo || line.description || line.qty > 0)
    .map((line, index) => ({ ...line, srNo: index + 1 }));

  const productValue = round2(lineItems.reduce((sum, line) => sum + line.amount, 0));
  const additionalDiscountPct = Math.min(Math.max(num(charges.additionalDiscountPct), 0), 100);
  const additionalDiscountAmount = additionalDiscountPct
    ? round2((productValue * additionalDiscountPct) / 100)
    : round2(Math.min(Math.max(num(charges.additionalDiscountAmount), 0), productValue));

  const packingCharges = round2(Math.max(num(charges.packingCharges), 0));
  const documentationCharges = round2(Math.max(num(charges.documentationCharges), 0));
  const inlandFreight = round2(Math.max(num(charges.inlandFreight), 0));
  const oceanAirFreight = round2(Math.max(num(charges.oceanAirFreight), 0));
  const insurance = round2(Math.max(num(charges.insurance), 0));

  return {
    lineItems,
    productValue,
    additionalDiscountPct,
    additionalDiscountAmount,
    packingCharges,
    documentationCharges,
    inlandFreight,
    oceanAirFreight,
    insurance,
    grandTotal: round2(
      productValue -
        additionalDiscountAmount +
        packingCharges +
        documentationCharges +
        inlandFreight +
        oceanAirFreight +
        insurance,
    ),
  };
};

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen",
  "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

const underThousand = (value: number): string => {
  if (value < 20) return ONES[value];
  if (value < 100) return `${TENS[Math.floor(value / 10)]}${value % 10 ? ` ${ONES[value % 10]}` : ""}`;
  return `${ONES[Math.floor(value / 100)]} Hundred${value % 100 ? ` ${underThousand(value % 100)}` : ""}`;
};

/** Western grouping: thousand, million, billion. */
const internationalWords = (value: number): string => {
  if (value === 0) return "Zero";
  const groups: Array<[number, string]> = [
    [1_000_000_000, "Billion"],
    [1_000_000, "Million"],
    [1_000, "Thousand"],
  ];
  let remainder = value;
  const parts: string[] = [];
  for (const [size, label] of groups) {
    if (remainder >= size) {
      parts.push(`${internationalWords(Math.floor(remainder / size))} ${label}`);
      remainder %= size;
    }
  }
  if (remainder) parts.push(underThousand(remainder));
  return parts.join(" ");
};

/** Indian grouping: thousand, lakh, crore. */
const indianWords = (value: number): string => {
  if (value === 0) return "Zero";
  const crore = Math.floor(value / 10_000_000);
  const lakh = Math.floor((value % 10_000_000) / 100_000);
  const thousand = Math.floor((value % 100_000) / 1_000);
  const rest = value % 1_000;
  const parts: string[] = [];
  if (crore) parts.push(`${indianWords(crore)} Crore`);
  if (lakh) parts.push(`${underThousand(lakh)} Lakh`);
  if (thousand) parts.push(`${underThousand(thousand)} Thousand`);
  if (rest) parts.push(underThousand(rest));
  return parts.join(" ");
};

/**
 * "Amount in Words" for the totals block, e.g.
 * "US Dollars Twelve Thousand Three Hundred Forty Five and Sixty Seven Cents Only".
 * Rupees are grouped the Indian way, every other currency the western way.
 */
export const amountInWords = (amount: number, currency: string): string => {
  const names = CURRENCY_NAMES[(currency as Currency) in CURRENCY_NAMES ? (currency as Currency) : "USD"];
  const safe = Math.max(round2(num(amount)), 0);
  const major = Math.floor(safe);
  const minor = Math.round((safe - major) * 100);
  const words = currency === "INR" ? indianWords(major) : internationalWords(major);
  const minorWords = minor ? ` and ${underThousand(minor)} ${names.minor}` : "";
  return `${names.major} ${words}${minorWords} Only`;
};

/**
 * Option lists and arithmetic for export quotations and proforma invoices.
 *
 * A literal port of apps/api/src/sales-documents/document-math.ts, so the
 * editor's live totals match what the server stores. The server's figures are
 * always the ones that get saved — change both files together.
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

export const FREIGHT_INCOTERMS = ["CFR", "CIF", "CPT", "CIP"] as const;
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

/** The six rows of the "DOCUMENTS PROVIDED" block, with their printed labels. */
export const DOCUMENTS_PROVIDED_FIELDS = [
  ["commercialInvoice", "Commercial Invoice"],
  ["packingList", "Packing List"],
  ["billOfLading", "Bill of Lading / Airway Bill"],
  ["legalisation", "Legalisation / Embassy Attestation"],
  ["preShipmentInspection", "Pre-shipment Inspection"],
  ["certificateOfOrigin", "Certificate of Origin (non-preferential)"],
] as const;

export const PARTY_FIELDS = [
  ["companyName", "Company Name"],
  ["contactPerson", "Contact Person"],
  ["address", "Address"],
  ["country", "Country"],
  ["email", "Email"],
  ["phone", "Phone"],
] as const;

export const BANK_FIELDS = [
  ["beneficiaryName", "Beneficiary Name"],
  ["beneficiaryAddress", "Beneficiary Address"],
  ["bankName", "Bank Name"],
  ["branchAddress", "Branch Address"],
  ["accountNo", "Account No."],
  ["swift", "SWIFT"],
  ["ifsc", "IFSC"],
  ["paymentReference", "Payment Reference"],
] as const;

export type PartyField = (typeof PARTY_FIELDS)[number][0];
export type BankField = (typeof BANK_FIELDS)[number][0];

/**
 * The accounts OMSONS actually collects on. A quotation names exactly one, so
 * the seller picks a preset instead of retyping an account number — a digit
 * mistyped here is money wired to nobody.
 */
export const BANK_PRESETS = [
  {
    id: "hdfc",
    label: "HDFC Bank — Ambala Cantt",
    details: {
      beneficiaryName: "OMSONS GLASSWARE PRIVATE LIMITED",
      beneficiaryAddress: "",
      bankName: "HDFC BANK LIMITED",
      branchAddress:
        "Shingar Palace Complex, Nicholson Road, Ambala Cantt 133001, Haryana, India",
      accountNo: "50200033855684",
      swift: "HDFCINBB",
      ifsc: "HDFC0000131",
      paymentReference: "",
    },
  },
  {
    id: "sber",
    label: "Sber Bank — New Delhi",
    details: {
      beneficiaryName: "OMSONS GLASSWARE PRIVATE LIMITED",
      beneficiaryAddress: "",
      bankName: "SBER BANK",
      branchAddress:
        "UGF & 4th Floor, Birla Tower, 25 Barakhamba Road, New Delhi 110001, India",
      accountNo: "45000356500000089300",
      swift: "SABRINDD",
      ifsc: "SABR0000001",
      paymentReference: "",
    },
  },
] as const satisfies ReadonlyArray<{
  id: string;
  label: string;
  details: Record<BankField, string>;
}>;

export type BankPresetId = (typeof BANK_PRESETS)[number]["id"];

/**
 * Which preset the details on screen came from, ignoring the free-text fields
 * the seller is expected to fill per document, so switching back and forth
 * keeps showing the right account as chosen.
 */
export const matchBankPreset = (details: Record<string, string> | null | undefined): BankPresetId | "" => {
  const digits = (value: string) => (value ?? "").replace(/\s/g, "").toLowerCase();
  const found = BANK_PRESETS.find(
    (preset) =>
      digits(details?.accountNo ?? "") === digits(preset.details.accountNo) &&
      digits(details?.ifsc ?? "") === digits(preset.details.ifsc),
  );
  return found ? found.id : "";
};
export type DocumentsProvidedField = (typeof DOCUMENTS_PROVIDED_FIELDS)[number][0];

export type Party = Record<PartyField, string>;

export const emptyParty = (): Party =>
  PARTY_FIELDS.reduce((acc, [field]) => ({ ...acc, [field]: "" }), {} as Party);

export const emptyBank = (): Record<BankField, string> =>
  BANK_FIELDS.reduce((acc, [field]) => ({ ...acc, [field]: "" }), {} as Record<BankField, string>);

export const emptyDocumentsProvided = (): Record<DocumentsProvidedField, string> =>
  DOCUMENTS_PROVIDED_FIELDS.reduce(
    (acc, [field]) => ({ ...acc, [field]: "" }),
    {} as Record<DocumentsProvidedField, string>,
  );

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

export const emptyLine = (srNo: number): LineItem => ({
  srNo,
  catalogueNo: "",
  description: "",
  specification: "",
  hsCode: "",
  packSize: 1,
  qty: 0,
  unitPrice: 0,
  discountPct: 0,
  netPrice: 0,
  amount: 0,
  productId: null,
  variantId: null,
});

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

export const amountInWords = (amount: number, currency: string): string => {
  const key = (CURRENCIES as readonly string[]).includes(currency) ? (currency as Currency) : "USD";
  const names = CURRENCY_NAMES[key];
  const safe = Math.max(round2(num(amount)), 0);
  const major = Math.floor(safe);
  const minor = Math.round((safe - major) * 100);
  const words = currency === "INR" ? indianWords(major) : internationalWords(major);
  const minorWords = minor ? ` and ${underThousand(minor)} ${names.minor}` : "";
  return `${names.major} ${words}${minorWords} Only`;
};

/** Money as it is printed in the table: grouped, two decimals, no symbol. */
export const money = (value: unknown) =>
  num(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Dates as the templates write them: 23-Dec-2026. */
export const printDate = (value: unknown) => {
  if (!value) return "";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "";
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${String(date.getDate()).padStart(2, "0")}-${months[date.getMonth()]}-${date.getFullYear()}`;
};

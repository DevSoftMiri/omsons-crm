"use client";

/**
 * The quotation / proforma editor.
 *
 * Holds every field the printed template shows. Totals update live from
 * document-math.ts, but the server recomputes them on save, so what is stored is
 * never the browser's arithmetic.
 */
import { useEffect, useMemo, useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import {
  BANK_FIELDS,
  BANK_PRESETS,
  computeLine,
  computeTotals,
  CURRENCIES,
  CURRENCY_NAMES,
  currencySign,
  DOCUMENTS_PROVIDED_FIELDS,
  emptyBank,
  emptyDocumentsProvided,
  emptyLine,
  emptyParty,
  FREIGHT_INCOTERMS,
  INCOTERMS,
  INSURANCE_INCOTERMS,
  MODES_OF_SHIPMENT,
  money,
  PARTIAL_TRANSHIPMENT,
  PARTY_FIELDS,
  PAYMENT_TERMS,
  PORTS_OF_LOADING,
  amountInWords,
  matchBankPreset,
  type BankField,
  type DocType,
  type DocumentsProvidedField,
  type LineItem,
  type Party,
  type PartyField,
} from "./document-math";
import { listCompanyContacts, type CatalogueProduct, type CompanyContact } from "./api";
import { ProductPicker, type PickerOption } from "./product-picker";
import { variantImage } from "@/components/ui/product-image";

/** The codes offered for a new document: every major currency but the legacy "EURO". */
const CURRENCY_OPTIONS = CURRENCIES.filter((code) => code !== "EURO");
import type { DocumentDefaults, DocumentRevision } from "./types";

export type FormState = {
  /** The CRM contact this document is addressed to, when one was picked. */
  contactId: string;
  documentDate: string;
  validityDays: string;
  preparedByName: string;
  preparedByEmail: string;
  preparedByPhone: string;
  customerCode: string;
  customerRfq: string;
  againstQuoteNo: string;
  customerPo: string;
  customerPoDate: string;
  buyer: Party;
  consignee: Party;
  notifyParty: Party;
  incoterm: string;
  namedPlace: string;
  currency: string;
  modeOfShipment: string;
  portOfLoading: string;
  portOfDischarge: string;
  finalDestination: string;
  countryOfOrigin: string;
  leadTimeWeeks: string;
  paymentTerms: string;
  partialTranshipment: string;
  lineItems: LineItem[];
  additionalDiscountPct: string;
  additionalDiscountAmount: string;
  packingCharges: string;
  documentationCharges: string;
  inlandFreight: string;
  oceanAirFreight: string;
  insurance: string;
  documentsProvided: Record<DocumentsProvidedField, string>;
  bankDetails: Record<BankField, string>;
  lcTerms: string;
  declarationNotes: string[];
  signatoryName: string;
  signatoryDesignation: string;
  notes: string;
};

const asDateInput = (value: unknown) => {
  if (!value) return "";
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const str = (value: unknown) => (value === null || value === undefined ? "" : String(value));

/** A blank form, prefilled from GET /sales-documents/defaults. */
export function emptyForm(defaults: DocumentDefaults | null): FormState {
  return {
    contactId: str(defaults?.contactId),
    documentDate: new Date().toISOString().slice(0, 10),
    validityDays: str(defaults?.validityDays ?? 30),
    preparedByName: str(defaults?.preparedByName),
    preparedByEmail: str(defaults?.preparedByEmail),
    preparedByPhone: str(defaults?.preparedByPhone),
    customerCode: "",
    customerRfq: "",
    againstQuoteNo: "",
    customerPo: "",
    customerPoDate: "",
    buyer: defaults?.buyer ?? emptyParty(),
    consignee: defaults?.consignee ?? emptyParty(),
    notifyParty: defaults?.notifyParty ?? emptyParty(),
    incoterm: "FOB",
    namedPlace: "",
    currency: str(defaults?.currency ?? "USD"),
    modeOfShipment: "",
    portOfLoading: "",
    portOfDischarge: "",
    finalDestination: "",
    countryOfOrigin: str(defaults?.countryOfOrigin ?? "India"),
    leadTimeWeeks: "",
    paymentTerms: "",
    partialTranshipment: "",
    lineItems: [emptyLine(1)],
    additionalDiscountPct: "",
    additionalDiscountAmount: "",
    packingCharges: "",
    documentationCharges: "",
    inlandFreight: "",
    oceanAirFreight: "",
    insurance: "",
    documentsProvided: emptyDocumentsProvided(),
    // The last document's account, or the usual one when there is no history.
    bankDetails: defaults?.bankDetails?.accountNo
      ? { ...emptyBank(), ...defaults.bankDetails }
      : { ...BANK_PRESETS[0].details },
    lcTerms: str(defaults?.lcTerms),
    declarationNotes: defaults?.declarationNotes ?? [],
    signatoryName: str(defaults?.signatoryName),
    signatoryDesignation: str(defaults?.signatoryDesignation),
    notes: "",
  };
}

/** Loads a stored revision back into the editor. */
export function formFromRevision(revision: DocumentRevision, contactId?: string | null): FormState {
  return {
    contactId: str(contactId),
    documentDate: asDateInput(revision.documentDate),
    validityDays: str(revision.validityDays ?? ""),
    preparedByName: str(revision.preparedByName),
    preparedByEmail: str(revision.preparedByEmail),
    preparedByPhone: str(revision.preparedByPhone),
    customerCode: str(revision.customerCode),
    customerRfq: str(revision.customerRfq),
    againstQuoteNo: str(revision.againstQuoteNo),
    customerPo: str(revision.customerPo),
    customerPoDate: asDateInput(revision.customerPoDate),
    buyer: { ...emptyParty(), ...(revision.buyer ?? {}) },
    consignee: { ...emptyParty(), ...(revision.consignee ?? {}) },
    notifyParty: { ...emptyParty(), ...(revision.notifyParty ?? {}) },
    incoterm: str(revision.incoterm),
    namedPlace: str(revision.namedPlace),
    currency: str(revision.currency || "USD"),
    modeOfShipment: str(revision.modeOfShipment),
    portOfLoading: str(revision.portOfLoading),
    portOfDischarge: str(revision.portOfDischarge),
    finalDestination: str(revision.finalDestination),
    countryOfOrigin: str(revision.countryOfOrigin),
    leadTimeWeeks: str(revision.leadTimeWeeks ?? ""),
    paymentTerms: str(revision.paymentTerms),
    partialTranshipment: str(revision.partialTranshipment),
    lineItems: (Array.isArray(revision.lineItems) ? revision.lineItems : []).length
      ? revision.lineItems
      : [emptyLine(1)],
    additionalDiscountPct: Number(revision.additionalDiscountPct) ? str(Number(revision.additionalDiscountPct)) : "",
    additionalDiscountAmount: Number(revision.additionalDiscountAmount) ? str(Number(revision.additionalDiscountAmount)) : "",
    packingCharges: Number(revision.packingCharges) ? str(Number(revision.packingCharges)) : "",
    documentationCharges: Number(revision.documentationCharges) ? str(Number(revision.documentationCharges)) : "",
    inlandFreight: Number(revision.inlandFreight) ? str(Number(revision.inlandFreight)) : "",
    oceanAirFreight: Number(revision.oceanAirFreight) ? str(Number(revision.oceanAirFreight)) : "",
    insurance: Number(revision.insurance) ? str(Number(revision.insurance)) : "",
    documentsProvided: { ...emptyDocumentsProvided(), ...(revision.documentsProvided ?? {}) },
    bankDetails: { ...emptyBank(), ...(revision.bankDetails ?? {}) },
    lcTerms: str(revision.lcTerms),
    declarationNotes: Array.isArray(revision.declarationNotes) ? revision.declarationNotes : [],
    signatoryName: str(revision.signatoryName),
    signatoryDesignation: str(revision.signatoryDesignation),
    notes: str(revision.notes),
  };
}

/** The request body for POST / PATCH, with the numbers back as numbers. */
export const formToBody = (form: FormState, docType: DocType, companyId?: string) => ({
  ...(companyId ? { companyId, docType } : {}),
  contactId: form.contactId || null,
  documentDate: form.documentDate || undefined,
  validityDays: form.validityDays || null,
  preparedByName: form.preparedByName,
  preparedByEmail: form.preparedByEmail,
  preparedByPhone: form.preparedByPhone,
  customerCode: form.customerCode,
  customerRfq: form.customerRfq,
  againstQuoteNo: form.againstQuoteNo,
  customerPo: form.customerPo,
  customerPoDate: form.customerPoDate || null,
  buyer: form.buyer,
  consignee: form.consignee,
  notifyParty: form.notifyParty,
  incoterm: form.incoterm,
  namedPlace: form.namedPlace,
  currency: form.currency,
  modeOfShipment: form.modeOfShipment,
  portOfLoading: form.portOfLoading,
  portOfDischarge: form.portOfDischarge,
  finalDestination: form.finalDestination,
  countryOfOrigin: form.countryOfOrigin,
  leadTimeWeeks: form.leadTimeWeeks || null,
  paymentTerms: form.paymentTerms,
  partialTranshipment: form.partialTranshipment,
  lineItems: form.lineItems,
  additionalDiscountPct: Number(form.additionalDiscountPct) || 0,
  additionalDiscountAmount: Number(form.additionalDiscountAmount) || 0,
  packingCharges: Number(form.packingCharges) || 0,
  documentationCharges: Number(form.documentationCharges) || 0,
  inlandFreight: Number(form.inlandFreight) || 0,
  oceanAirFreight: Number(form.oceanAirFreight) || 0,
  insurance: Number(form.insurance) || 0,
  documentsProvided: form.documentsProvided,
  bankDetails: form.bankDetails,
  lcTerms: form.lcTerms,
  declarationNotes: form.declarationNotes,
  signatoryName: form.signatoryName,
  signatoryDesignation: form.signatoryDesignation,
  notes: form.notes,
});

const inputClass =
  "w-full rounded-md border border-[#cbd6e2] px-2.5 py-2 text-sm font-normal text-[#213343] focus:border-[#007a8a] focus:outline-none disabled:bg-[#f7f9fb] disabled:text-[#516f90]";

/**
 * A money cell is typed, never nudged: the browser's up/down spinner eats the
 * narrow column and a stray scroll over it would silently change a price.
 */
const priceInputClass = `${inputClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:m-0 [&::-webkit-outer-spin-button]:m-0`;

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-[#dbe4ed] bg-white p-4 shadow-sm">
      <h3 className="text-sm font-bold uppercase tracking-wide text-[#0066b3]">{title}</h3>
      {hint ? <p className="mt-1 text-xs text-[#516f90]">{hint}</p> : null}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled,
  type = "text",
  options,
  optionLabel,
  placeholder,
  prefix,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  type?: string;
  options?: readonly string[];
  /** Friendlier text for an option than the stored value itself. */
  optionLabel?: (option: string) => string;
  placeholder?: string;
  /** A currency symbol shown inside the box, so a figure is never ambiguous. */
  prefix?: string;
}) {
  return (
    <label className="grid gap-1 text-xs font-semibold text-[#516f90]">
      {label}
      {options ? (
        <select
          className={inputClass}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">Select</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {optionLabel ? optionLabel(option) : option}
            </option>
          ))}
        </select>
      ) : prefix ? (
        <span className="relative block">
          <span className="pointer-events-none absolute inset-y-0 left-2.5 grid place-items-center text-xs font-semibold text-[#516f90]">
            {prefix}
          </span>
          <input
            className={`${inputClass} pl-9`}
            type={type}
            value={value}
            disabled={disabled}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
          />
        </span>
      ) : (
        <input
          className={inputClass}
          type={type}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  );
}

type PartyColumn = "buyer" | "consignee" | "notifyParty";

const PARTY_COLUMNS: Array<[PartyColumn, string]> = [
  ["buyer", "Buyer (Bill To)"],
  ["consignee", "Consignee (Ship To)"],
  ["notifyParty", "Notify Party"],
];

const contactName = (contact: CompanyContact) =>
  `${contact.firstName} ${contact.lastName ?? ""}`.trim();

export function DocumentForm({
  docType,
  form,
  onChange,
  readOnly = false,
  catalogue = [],
  companyId,
}: {
  docType: DocType;
  form: FormState;
  onChange: (next: FormState) => void;
  readOnly?: boolean;
  catalogue?: CatalogueProduct[];
  /** The account the document belongs to, so its contacts can be offered. */
  companyId?: string;
}) {
  const quotation = docType === "QUOTATION";
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    onChange({ ...form, [key]: value });

  const setParty = (which: PartyColumn, field: PartyField, value: string) =>
    onChange({ ...form, [which]: { ...form[which], [field]: value } });

  const [contacts, setContacts] = useState<CompanyContact[]>([]);
  // Which contact each column was filled from. The buyer's choice is also the
  // document's linked contact; the other two only prefill the text fields.
  const [picked, setPicked] = useState<Record<PartyColumn, string>>({
    buyer: form.contactId,
    consignee: "",
    notifyParty: "",
  });

  useEffect(() => {
    if (!companyId) return;
    void listCompanyContacts(companyId)
      .then(setContacts)
      .catch(() => setContacts([]));
  }, [companyId]);

  /**
   * Fills a column from one of the account's contacts, leaving anything the
   * seller has already typed in the other fields alone. Choosing the blank
   * option just unlinks, so the fields can be typed in by hand.
   */
  const pickContact = (which: PartyColumn, contactId: string) => {
    setPicked((current) => ({ ...current, [which]: contactId }));
    const contact = contacts.find((item) => item.id === contactId);
    const party = contact
      ? {
          ...form[which],
          contactPerson: contactName(contact),
          email: contact.email ?? form[which].email,
          phone: contact.phone ?? form[which].phone,
        }
      : form[which];
    onChange({
      ...form,
      [which]: party,
      ...(which === "buyer" ? { contactId } : {}),
    });
  };

  const totals = useMemo(
    () =>
      computeTotals(form.lineItems, {
        additionalDiscountPct: Number(form.additionalDiscountPct) || 0,
        additionalDiscountAmount: Number(form.additionalDiscountAmount) || 0,
        packingCharges: Number(form.packingCharges) || 0,
        documentationCharges: Number(form.documentationCharges) || 0,
        inlandFreight: Number(form.inlandFreight) || 0,
        oceanAirFreight: Number(form.oceanAirFreight) || 0,
        insurance: Number(form.insurance) || 0,
      }),
    [form],
  );

  /** Which remittance account the bank fields currently hold, if one of ours. */
  const selectedBankPreset = useMemo(() => matchBankPreset(form.bankDetails), [form.bankDetails]);

  /**
   * Every catalogue variant, flattened for the Cat. No. picker.
   *
   * The export catalogue states capacity, material and standard on the listing
   * rather than on each catalogue number, so a row's specification comes from
   * the listing when the variant has none of its own - the product name is a
   * poor specification and would read as a repeat of the description column.
   */
  const variants: PickerOption[] = useMemo(
    () =>
      catalogue.flatMap((product) => {
        const fallbackSpecification =
          [
            product.capacity ? `Capacity: ${product.capacity}` : null,
            product.material ? `Material: ${product.material}` : null,
            product.standards ? `Standard: ${product.standards}` : null,
          ]
            .filter(Boolean)
            .join("; ") || "";
        return product.variants.map((variant) => ({
          sku: variant.sku,
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          variantName: variant.name,
          specification: variant.specsText || fallbackSpecification,
          hsCode: typeof variant.specs?.hsCode === "string" ? variant.specs.hsCode : "",
          category: product.category ?? "",
          pack: variant.pack ?? 1,
          // A catalogue number nobody has priced yet has no price, which is not
          // the same thing as a price of zero.
          price: variant.price == null || variant.price === "" ? null : Number(variant.price),
          image: variantImage(variant, product),
          inStock: variant.inStock !== false,
        }));
      }),
    [catalogue],
  );

  const setLine = (index: number, patch: Partial<LineItem>) => {
    const lineItems = form.lineItems.map((line, position) =>
      position === index ? { ...line, ...patch } : line,
    );
    onChange({ ...form, lineItems });
  };

  /**
   * Picking a catalogue entry takes the catalogue's own description,
   * specification and pack size — those are properties of the product and stay
   * locked to it. Price is seeded from the list price and is the one figure the
   * seller is expected to change; a catalogue number that has not been priced in
   * the CRM yet leaves the price cell for the seller to fill in rather than
   * seeding a zero. Quantity is in pieces and starts at one so the row has an
   * amount straight away.
   */
  const pickProduct = (index: number, option: PickerOption) => {
    const line = form.lineItems[index];
    const packSize = option.pack || 1;
    setLine(index, {
      catalogueNo: option.sku,
      description: option.productName,
      specification: option.specification,
      hsCode: option.hsCode ?? "",
      packSize,
      qty: line.qty || 1,
      unitPrice: option.price ?? line.unitPrice,
      productId: option.productId,
      variantId: option.variantId,
    });
  };

  /** Typing a catalogue number by hand still matches the catalogue if it exists. */
  const setCatalogueNo = (index: number, value: string) => {
    const match = variants.find((variant) => variant.sku.toLowerCase() === value.trim().toLowerCase());
    if (match) {
      pickProduct(index, match);
      return;
    }
    setLine(index, { catalogueNo: value, productId: null, variantId: null });
  };

  const freightAllowed = (FREIGHT_INCOTERMS as readonly string[]).includes(form.incoterm);
  const insuranceAllowed = (INSURANCE_INCOTERMS as readonly string[]).includes(form.incoterm);
  const sign = currencySign(form.currency);

  return (
    <div className="grid gap-4">
      <Section title={quotation ? "Quotation details" : "Proforma invoice details"}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={quotation ? "Quotation date" : "PI date"} type="date" value={form.documentDate} disabled={readOnly} onChange={(value) => set("documentDate", value)} />
          <Field label="Validity (days)" type="number" value={form.validityDays} disabled={readOnly} onChange={(value) => set("validityDays", value)} />
          <Field label="Customer code" value={form.customerCode} disabled={readOnly} onChange={(value) => set("customerCode", value)} />
          {quotation ? (
            <Field label="Customer RFQ" value={form.customerRfq} disabled={readOnly} onChange={(value) => set("customerRfq", value)} />
          ) : (
            <Field label="Against quote no." value={form.againstQuoteNo} disabled={readOnly} onChange={(value) => set("againstQuoteNo", value)} placeholder="OMS/EQ/2026-27/0001" />
          )}
          {quotation ? null : (
            <>
              <Field label="Customer PO" value={form.customerPo} disabled={readOnly} onChange={(value) => set("customerPo", value)} />
              <Field label="Customer PO date" type="date" value={form.customerPoDate} disabled={readOnly} onChange={(value) => set("customerPoDate", value)} />
            </>
          )}
          <Field label="Prepared by" value={form.preparedByName} disabled={readOnly} onChange={(value) => set("preparedByName", value)} />
          <Field label="Prepared by email" type="email" value={form.preparedByEmail} disabled={readOnly} onChange={(value) => set("preparedByEmail", value)} />
          <Field label="Prepared by phone" value={form.preparedByPhone} disabled={readOnly} onChange={(value) => set("preparedByPhone", value)} />
        </div>
      </Section>

      <Section
        title="Customer details"
        hint="Buyer bills, consignee receives, notify party is told of arrival. Pick one of the account's contacts to fill a column, or type the details in by hand."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="bg-[#f7f9fb] text-xs font-bold uppercase text-[#516f90]">
                <th className="w-32 border border-[#dbe4ed] px-2 py-2 text-left" />
                {PARTY_COLUMNS.map(([which, label]) => (
                  <th className="border border-[#dbe4ed] px-2 py-2 text-left" key={which}>
                    <span className="flex items-center justify-between gap-2">
                      {label}
                      {which !== "buyer" && !readOnly ? (
                        <button
                          className="inline-flex items-center gap-1 rounded border border-[#cbd6e2] bg-white px-2 py-1 text-[10px] font-semibold normal-case text-[#007a8a] hover:bg-[#f1f5f9]"
                          type="button"
                          title="Copy every field from the buyer column"
                          onClick={() => {
                            setPicked((current) => ({ ...current, [which]: picked.buyer }));
                            onChange({ ...form, [which]: { ...form.buyer } });
                          }}
                        >
                          <Copy className="h-3 w-3" /> Same as buyer
                        </button>
                      ) : null}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th className="border border-[#dbe4ed] bg-[#f7f9fb] px-2 py-1 text-left text-xs font-semibold text-[#516f90]">
                  Account contact
                </th>
                {PARTY_COLUMNS.map(([which]) => (
                  <td className="border border-[#dbe4ed] p-1" key={which}>
                    <select
                      className={inputClass}
                      value={picked[which]}
                      disabled={readOnly || !contacts.length}
                      onChange={(event) => pickContact(which, event.target.value)}
                    >
                      <option value="">
                        {contacts.length ? "Not linked — type below" : "No contacts on this account"}
                      </option>
                      {contacts.map((contact) => (
                        <option key={contact.id} value={contact.id}>
                          {contactName(contact)}
                          {contact.title ? ` · ${contact.title}` : ""}
                          {contact.email ? ` · ${contact.email}` : ""}
                        </option>
                      ))}
                    </select>
                  </td>
                ))}
              </tr>
              {PARTY_FIELDS.map(([field, label]) => (
                <tr key={field}>
                  <th className="border border-[#dbe4ed] bg-[#f7f9fb] px-2 py-1 text-left text-xs font-semibold text-[#516f90]">
                    {label}
                  </th>
                  {PARTY_COLUMNS.map(([which]) => (
                    <td className="border border-[#dbe4ed] p-1" key={which}>
                      <input
                        className={inputClass}
                        value={form[which][field] ?? ""}
                        disabled={readOnly}
                        onChange={(event) => setParty(which, field, event.target.value)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Shipment and commercial terms">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Incoterms® 2020" value={form.incoterm} disabled={readOnly} options={INCOTERMS} onChange={(value) => set("incoterm", value)} />
          <Field label="Named place" value={form.namedPlace} disabled={readOnly} onChange={(value) => set("namedPlace", value)} placeholder="OMSONS Works, Ambala Cantt" />
          <Field label="Mode of shipment" value={form.modeOfShipment} disabled={readOnly} options={MODES_OF_SHIPMENT} onChange={(value) => set("modeOfShipment", value)} />
          <Field label="Currency" value={form.currency} disabled={readOnly} options={CURRENCY_OPTIONS} optionLabel={(code) => `${currencySign(code)}  ${code} - ${CURRENCY_NAMES[code as keyof typeof CURRENCY_NAMES]?.major ?? code}`} onChange={(value) => set("currency", value)} />
          <Field label="Port of loading" value={form.portOfLoading} disabled={readOnly} options={PORTS_OF_LOADING} onChange={(value) => set("portOfLoading", value)} />
          <Field label="Port of discharge" value={form.portOfDischarge} disabled={readOnly} onChange={(value) => set("portOfDischarge", value)} />
          <Field label="Final destination" value={form.finalDestination} disabled={readOnly} onChange={(value) => set("finalDestination", value)} />
          <Field label="Country of origin" value={form.countryOfOrigin} disabled={readOnly} onChange={(value) => set("countryOfOrigin", value)} />
          <Field label="Lead time (weeks)" type="number" value={form.leadTimeWeeks} disabled={readOnly} onChange={(value) => set("leadTimeWeeks", value)} />
          <Field label="Payment terms" value={form.paymentTerms} disabled={readOnly} options={PAYMENT_TERMS} onChange={(value) => set("paymentTerms", value)} />
          <Field label="Partial / transhipment" value={form.partialTranshipment} disabled={readOnly} options={PARTIAL_TRANSHIPMENT} onChange={(value) => set("partialTranshipment", value)} />
        </div>
      </Section>

      <Section title="Product line" hint="Search the catalogue by number or name. On a catalogue row the description, specification and pack size belong to the product and stay fixed — change the price, quantity and discount. Quantity and net price are both per piece — pack size is printed for the buyer and does not change the amount. Clear the catalogue number to write a line by hand.">
        {/*
          The heading row sticks under the app bar as the page scrolls, so a
          price or a quantity typed far down the list is still under a named
          column — and the table has no scroll box of its own.

          Sticking needs the page itself to be what scrolls, and a sideways
          scroller here would capture it, so the table only scrolls sideways on
          screens too narrow to hold it; from 1340px up it fits and the heading
          sticks. Sticky cells are also lifted out of the collapsed border grid
          and would lose their rules, so each heading draws its own.
        */}
        <div className="overflow-x-auto min-[1340px]:overflow-x-visible">
          <table className="w-full min-w-[1100px] border-collapse text-xs">
            <thead>
              <tr className="font-bold uppercase text-[#516f90] [&>th]:sticky [&>th]:top-[52px] [&>th]:z-20 [&>th]:bg-[#f7f9fb] [&>th]:shadow-[inset_0_1px_0_#dbe4ed,inset_0_-1px_0_#dbe4ed,inset_-1px_0_0_#dbe4ed] [&>th:first-child]:shadow-[inset_0_1px_0_#dbe4ed,inset_0_-1px_0_#dbe4ed,inset_-1px_0_0_#dbe4ed,inset_1px_0_0_#dbe4ed]">
                <th className="w-8 border border-[#dbe4ed] px-1 py-2">Sr.</th>
                <th className="border border-[#dbe4ed] px-1 py-2 text-left">Cat. No.</th>
                <th className="border border-[#dbe4ed] px-1 py-2 text-left">Description</th>
                <th className="border border-[#dbe4ed] px-1 py-2 text-left">Specification</th>
                <th className="w-28 border border-[#dbe4ed] px-1 py-2">HS Code</th>
                <th className="w-16 border border-[#dbe4ed] px-1 py-2">Pack</th>
                <th className="w-20 border border-[#dbe4ed] px-1 py-2">Qty</th>
                <th className="w-24 border border-[#dbe4ed] px-1 py-2">Unit price ({sign})</th>
                <th className="w-16 border border-[#dbe4ed] px-1 py-2">Disc. %</th>
                <th className="w-24 border border-[#dbe4ed] px-1 py-2 text-right">Net / unit ({sign})</th>
                <th className="w-28 border border-[#dbe4ed] px-1 py-2 text-right">Amount ({sign})</th>
                <th className="w-10 border border-[#dbe4ed] px-1 py-2" />
              </tr>
            </thead>
            <tbody>
              {form.lineItems.map((line, index) => {
                const computed = computeLine(line as unknown as Record<string, unknown>, index + 1);
                // A row taken from the catalogue keeps the product's own details;
                // clearing the catalogue number turns it back into a free line.
                const fromCatalogue = Boolean(line.variantId);
                return (
                  <tr key={index}>
                    <td className="border border-[#dbe4ed] text-center">{index + 1}</td>
                    <td className="border border-[#dbe4ed] p-1">
                      <ProductPicker
                        value={line.catalogueNo}
                        options={variants}
                        disabled={readOnly}
                        picked={fromCatalogue}
                        inputClassName={inputClass}
                        onChange={(value) => setCatalogueNo(index, value)}
                        onPick={(option) => pickProduct(index, option)}
                      />
                    </td>
                    <td className="border border-[#dbe4ed] p-1">
                      <input className={inputClass} value={line.description} title={line.description} disabled={readOnly || fromCatalogue} onChange={(event) => setLine(index, { description: event.target.value })} />
                    </td>
                    <td className="border border-[#dbe4ed] p-1">
                      <input className={inputClass} value={line.specification} title={line.specification} disabled={readOnly || fromCatalogue} onChange={(event) => setLine(index, { specification: event.target.value })} />
                    </td>
                    <td className="border border-[#dbe4ed] p-1">
                      <input className={inputClass} value={line.hsCode} disabled={readOnly} onChange={(event) => setLine(index, { hsCode: event.target.value })} />
                    </td>
                    <td className="border border-[#dbe4ed] p-1">
                      <input className={inputClass} type="number" min={1} value={line.packSize} disabled={readOnly || fromCatalogue} onChange={(event) => setLine(index, { packSize: Number(event.target.value) })} />
                    </td>
                    <td className="border border-[#dbe4ed] p-1">
                      <input className={inputClass} type="number" min={0} value={line.qty} disabled={readOnly} onChange={(event) => setLine(index, { qty: Number(event.target.value) })} />
                    </td>
                    <td className="border border-[#dbe4ed] p-1">
                      <input className={priceInputClass} type="number" min={0} step="0.01" value={line.unitPrice} disabled={readOnly} onWheel={(event) => event.currentTarget.blur()} onChange={(event) => setLine(index, { unitPrice: Number(event.target.value) })} />
                    </td>
                    <td className="border border-[#dbe4ed] p-1">
                      <input className={inputClass} type="number" min={0} max={100} value={line.discountPct} disabled={readOnly} onChange={(event) => setLine(index, { discountPct: Number(event.target.value) })} />
                    </td>
                    <td className="border border-[#dbe4ed] px-2 text-right font-semibold">{money(computed.netPrice)}</td>
                    <td className="border border-[#dbe4ed] px-2 text-right font-semibold">{money(computed.amount)}</td>
                    <td className="border border-[#dbe4ed] text-center">
                      {!readOnly && form.lineItems.length > 1 ? (
                        <button
                          className="grid h-7 w-7 place-items-center rounded text-[#b42318] hover:bg-[#fff1f0]"
                          type="button"
                          aria-label={`Remove row ${index + 1}`}
                          onClick={() => onChange({ ...form, lineItems: form.lineItems.filter((_, position) => position !== index) })}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!readOnly ? (
          <button
            className="mt-3 inline-flex items-center gap-1 rounded-md border border-[#cbd6e2] px-3 py-2 text-sm font-semibold text-[#213343] hover:bg-[#f7f9fb]"
            type="button"
            onClick={() => onChange({ ...form, lineItems: [...form.lineItems, emptyLine(form.lineItems.length + 1)] })}
          >
            <Plus className="h-4 w-4" /> Add product row
          </button>
        ) : null}
      </Section>

      <Section title="Charges and totals" hint="Freight is only chargeable on CFR, CIF, CPT and CIP; insurance only on CIF and CIP.">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Additional discount %" type="number" value={form.additionalDiscountPct} disabled={readOnly} onChange={(value) => set("additionalDiscountPct", value)} />
            <Field label={`Additional discount amount${form.additionalDiscountPct ? " (from %)" : ""}`} type="number" prefix={sign} value={form.additionalDiscountPct ? String(totals.additionalDiscountAmount) : form.additionalDiscountAmount} disabled={readOnly || Boolean(form.additionalDiscountPct)} onChange={(value) => set("additionalDiscountAmount", value)} />
            <Field label="Export packing / palletisation" type="number" prefix={sign} value={form.packingCharges} disabled={readOnly} onChange={(value) => set("packingCharges", value)} />
            <Field label="Documentation / legalisation" type="number" prefix={sign} value={form.documentationCharges} disabled={readOnly} onChange={(value) => set("documentationCharges", value)} />
            <Field label="Inland freight to port" type="number" prefix={sign} value={form.inlandFreight} disabled={readOnly} onChange={(value) => set("inlandFreight", value)} />
            <Field label={`Ocean / air freight${freightAllowed ? "" : " (not on this Incoterm)"}`} type="number" prefix={sign} value={form.oceanAirFreight} disabled={readOnly || !freightAllowed} onChange={(value) => set("oceanAirFreight", value)} />
            <Field label={`Insurance${insuranceAllowed ? "" : " (not on this Incoterm)"}`} type="number" prefix={sign} value={form.insurance} disabled={readOnly || !insuranceAllowed} onChange={(value) => set("insurance", value)} />
          </div>
          <div className="rounded-lg border border-[#dbe4ed] bg-[#f7f9fb] p-3 text-sm">
            <dl className="grid gap-1">
              {[
                ["Product value", totals.productValue],
                ["Additional discount", -totals.additionalDiscountAmount],
                ["Packing", totals.packingCharges],
                ["Documentation", totals.documentationCharges],
                ["Inland freight", totals.inlandFreight],
                ["Ocean / air freight", totals.oceanAirFreight],
                ["Insurance", totals.insurance],
              ].map(([label, value]) => (
                <div className="flex justify-between" key={String(label)}>
                  <dt className="text-[#516f90]">{label}</dt>
                  <dd>{money(value)}</dd>
                </div>
              ))}
              <div className="mt-2 flex justify-between border-t border-[#cbd6e2] pt-2 text-base font-bold text-[#213343]">
                <dt>Grand total</dt>
                <dd>
                  {sign} {money(totals.grandTotal)} {form.currency}
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-[#516f90]">{amountInWords(totals.grandTotal, form.currency)}</p>
          </div>
        </div>
      </Section>

      <Section title="Documents provided">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DOCUMENTS_PROVIDED_FIELDS.map(([field, label]) => (
            <Field
              key={field}
              label={label}
              value={form.documentsProvided[field] ?? ""}
              disabled={readOnly}
              placeholder="Yes / No / count"
              onChange={(value) => onChange({ ...form, documentsProvided: { ...form.documentsProvided, [field]: value } })}
            />
          ))}
        </div>
      </Section>

      <Section
        title="Bank details for remittance"
        hint="Pick the account this document should be paid into; the fields below fill in and stay editable."
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {BANK_PRESETS.map((preset) => {
            const active = selectedBankPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={readOnly}
                aria-pressed={active}
                onClick={() => onChange({ ...form, bankDetails: { ...form.bankDetails, ...preset.details } })}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  active
                    ? "border-[#007a8a] bg-[#007a8a] text-white"
                    : "border-[#cbd6e2] bg-white text-[#213343] hover:border-[#007a8a] hover:text-[#007a8a]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
          {selectedBankPreset ? null : (
            <span className="text-xs text-[#516f90]">Custom account</span>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BANK_FIELDS.map(([field, label]) => (
            <Field
              key={field}
              label={label}
              value={form.bankDetails[field] ?? ""}
              disabled={readOnly}
              onChange={(value) => onChange({ ...form, bankDetails: { ...form.bankDetails, [field]: value } })}
            />
          ))}
        </div>
      </Section>

      <Section title="Letter of credit, declaration and signatory">
        <div className="grid gap-3">
          <label className="grid gap-1 text-xs font-semibold text-[#516f90]">
            In case of payment by Letter of Credit
            <textarea className={`${inputClass} min-h-[90px]`} value={form.lcTerms} disabled={readOnly} onChange={(event) => set("lcTerms", event.target.value)} />
          </label>
          <label className="grid gap-1 text-xs font-semibold text-[#516f90]">
            Declaration bullets (one per line)
            <textarea
              className={`${inputClass} min-h-[110px]`}
              value={form.declarationNotes.join("\n")}
              disabled={readOnly}
              onChange={(event) => set("declarationNotes", event.target.value.split("\n"))}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Authorised signatory name" value={form.signatoryName} disabled={readOnly} onChange={(value) => set("signatoryName", value)} />
            <Field label="Designation" value={form.signatoryDesignation} disabled={readOnly} onChange={(value) => set("signatoryDesignation", value)} />
          </div>
          <label className="grid gap-1 text-xs font-semibold text-[#516f90]">
            Internal notes (printed at the end if filled)
            <textarea className={`${inputClass} min-h-[70px]`} value={form.notes} disabled={readOnly} onChange={(event) => set("notes", event.target.value)} />
          </label>
        </div>
      </Section>
    </div>
  );
}

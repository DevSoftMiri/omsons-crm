/**
 * The printed export quotation / proforma invoice.
 *
 * A port of OMSONS-Export-Quotation-Template.html and
 * OMSONS-Proforma-Invoice-Template.html. The two files are identical apart from
 * the title bar and the three header boxes, so `docType` switches those and
 * nothing else. Every class name, measurement and piece of boilerplate below is
 * the template's own, so Print -> Save as PDF comes out as the originals do.
 *
 * Styles are scoped under `.omsons-doc` so the CRM's own CSS cannot reach into
 * the page, and the A4 @page rule only matters on the print route, which renders
 * this and nothing else.
 */
import {
  BANK_FIELDS,
  CURRENCY_NAMES,
  currencySign,
  DOCUMENTS_PROVIDED_FIELDS,
  money,
  PARTY_FIELDS,
  printDate,
  type DocType,
  type Party,
} from "./document-math";
import { OMSONS_LOGO_DATA_URL } from "./logo";
import type { DocumentRevision } from "./types";

const STYLES = `
@page{size:A4;margin:10mm}
.omsons-doc{font-family:Arial,Helvetica,sans-serif;color:#333;font-size:11px;background:#e9edf1}
.omsons-doc *{box-sizing:border-box;margin:0;padding:0}
.omsons-doc .page{width:210mm;min-height:297mm;margin:12px auto;background:#fff;padding:12mm 11mm;box-shadow:0 3px 18px rgba(0,0,0,.14)}
@media print{
  .omsons-doc{background:#fff}
  .omsons-doc .page{box-shadow:none;margin:0;width:auto;min-height:auto;page-break-after:always;padding:0}
  .omsons-doc .page:last-child{page-break-after:auto}
  /* A long product line runs onto more sheets: repeat its header there, never
     split a row, and keep each block whole. */
  .omsons-doc thead{display:table-header-group}
  .omsons-doc tr{page-break-inside:avoid}
  .omsons-doc .totwrap,.omsons-doc .round,.omsons-doc .box,.omsons-doc .redbox{page-break-inside:avoid}
  .omsons-doc h3{page-break-after:avoid}
  .omsons-doc .itemswrap{page-break-inside:auto}
  .omsons-doc a{color:inherit;text-decoration:none}
}
.omsons-doc .head{display:flex;align-items:center;gap:22px}
.omsons-doc .head img{width:132px;height:auto;object-fit:contain}
.omsons-doc .head .div{width:2px;align-self:stretch;background:#0066b3}
.omsons-doc .head h1{color:#0066b3;font-size:27px;letter-spacing:.01em;white-space:nowrap}
.omsons-doc .head .tag{color:#8a8a8a;font-size:11.5px;margin:3px 0}
.omsons-doc .head p{color:#8a8a8a;font-size:11px;line-height:1.5}
.omsons-doc .head .gst{color:#0066b3;font-weight:700}
.omsons-doc .bar{background:#0066b3;color:#fff;text-align:center;font-weight:700;font-size:13px;letter-spacing:.06em;padding:5px;margin:16px 0 12px}
.omsons-doc h3{color:#0066b3;font-size:12.5px;letter-spacing:.03em;margin:13px 0 5px}
.omsons-doc table{width:100%;border-collapse:collapse;table-layout:fixed}
.omsons-doc td,.omsons-doc th{border:1px solid #9a9a9a;padding:4.5px 7px;font-weight:400;text-align:left;vertical-align:middle;word-break:break-word}
.omsons-doc .round{border:1px solid #9a9a9a;border-radius:7px;overflow:hidden}
.omsons-doc .round table td,.omsons-doc .round table th{border:0;border-bottom:1px solid #c9c9c9;border-right:1px solid #c9c9c9}
.omsons-doc .round tr:last-child td{border-bottom:0}
.omsons-doc .round td:last-child,.omsons-doc .round th:last-child{border-right:0}
.omsons-doc .cols3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;align-items:stretch}
.omsons-doc .cols2{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:stretch}
/* Side-by-side field boxes must read as one grid: every box fills the row's
   height and every line is the same height, so labels line up across columns
   even when one of them wraps to two lines. */
.omsons-doc .cols3 .round,.omsons-doc .cols2 .round{display:flex}
.omsons-doc .cols3 .round table,.omsons-doc .cols2 .round table{height:100%}
.omsons-doc .cols3 .round td,.omsons-doc .cols2 .round td{height:30px;font-size:10.5px;padding:3px 6px;line-height:1.25}
.omsons-doc .lbl{width:44%}
.omsons-doc .val{min-height:16px}
.omsons-doc .grey th{background:#ededed;font-weight:700;text-align:center}
.omsons-doc .items th{background:#ededed;font-weight:700;font-size:10.5px;text-align:center;padding:6px 3px}
.omsons-doc .items td{height:20px;font-size:10.5px}
.omsons-doc .items td.n{text-align:right}
.omsons-doc .items td.c{text-align:center}
.omsons-doc .note{color:#777;font-size:10px;margin:7px 0}
.omsons-doc .totwrap{display:grid;grid-template-columns:1.25fr 1fr;border:1px solid #9a9a9a;border-radius:7px;overflow:hidden}
.omsons-doc .totwrap .left{padding:7px 9px;border-right:1px solid #c9c9c9}
.omsons-doc .totwrap table td{border:0;border-bottom:1px solid #c9c9c9}
.omsons-doc .totwrap table tr:last-child td{border-bottom:0}
.omsons-doc .totwrap .amt{width:30%;border-left:1px solid #c9c9c9!important;text-align:right}
.omsons-doc .redbox{border:1px solid #9a9a9a;border-radius:7px;padding:8px 10px;color:#e30613;font-weight:700;margin-top:14px;line-height:1.5}
.omsons-doc .box{border:1px solid #9a9a9a;border-radius:7px;padding:10px 14px;line-height:1.55}
.omsons-doc .decl{display:grid;grid-template-columns:1.5fr 1fr;gap:30px}
.omsons-doc ul{list-style:none}
.omsons-doc li{margin:4px 0;padding-left:14px;position:relative}
.omsons-doc li:before{content:'\\2022';position:absolute;left:0}
.omsons-doc .sigline{border-top:1px solid #999;padding-top:3px;text-align:center}
`;

const TITLES: Record<DocType, string> = {
  QUOTATION: "EXPORT QUOTATION",
  PROFORMA: "PERFORMA INVOICE",
};

const Letterhead = () => (
  <div className="head">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={OMSONS_LOGO_DATA_URL} alt="OMSONS Germany" />
    <div className="div" />
    <div>
      <h1>OMSONS GLASSWARE PVT. LTD.</h1>
      <div className="tag">
        Laboratory Glassware | Hydrometers | Thermometers | Filtration | Plasticware | Instruments
      </div>
      <p>
        Khata No. 278/364 and 285/372, Hadbast No. 66, Khuda Kalan to Sapehra Road, P.O. Pilkhani,
        <br />
        Ambala Cantt 133104, Haryana - INDIA &nbsp;•&nbsp; Email: business@omsonsnsi.com | Phone: +91
        9992525018
        <br />
        <span className="gst">
          GSTIN: 06AACCO7631A1ZV &nbsp;•&nbsp; IEC : AACCO7631A &nbsp;•&nbsp; REX :
          INREXAACCO7631ADG033
        </span>
      </p>
    </div>
  </div>
);

/**
 * One rounded label/value table, as the template's three header boxes are built.
 * `padTo` adds blank lines so boxes standing side by side end on the same line
 * instead of one of them leaving a tall gap at its foot.
 */
const FieldBox = ({ rows, padTo }: { rows: Array<[string, string]>; padTo?: number }) => (
  <div className="round">
    <table>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <td className="lbl">{label}</td>
            <td className="val">{value}</td>
          </tr>
        ))}
        {Array.from({ length: Math.max(0, (padTo ?? 0) - rows.length) }, (_, index) => (
          <tr key={`pad-${index}`}>
            <td className="lbl">&nbsp;</td>
            <td className="val" />
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const party = (value: Party | null | undefined, field: string) =>
  (value as Record<string, string> | null | undefined)?.[field] ?? "";

export function DocumentTemplate({
  docType,
  docNumber,
  revision,
  approvalSignatureUrl,
}: {
  docType: DocType;
  docNumber: string;
  revision: DocumentRevision;
  approvalSignatureUrl?: string;
}) {
  const quotation = docType === "QUOTATION";
  const rev = revision;
  const contact = [rev.preparedByEmail, rev.preparedByPhone].filter(Boolean).join(" | ");

  const headerBoxes: Array<Array<[string, string]>> = quotation
    ? [
        [
          ["Quotation No.", docNumber],
          ["Revision No.", String(rev.revisionNo)],
          ["Customer Code", rev.customerCode ?? ""],
        ],
        [
          ["Quotation Date", printDate(rev.documentDate)],
          ["Validity (days)", rev.validityDays ? String(rev.validityDays) : ""],
          ["Prepared By", rev.preparedByName ?? ""],
        ],
        [
          ["Valid Until", printDate(rev.validUntil)],
          ["Customer RFQ", rev.customerRfq ?? ""],
          ["Email | Phone", contact],
        ],
      ]
    : [
        [
          ["PI No.", docNumber],
          ["Revision No.", String(rev.revisionNo)],
          ["Against Quote No.", rev.againstQuoteNo ?? ""],
        ],
        [
          ["PI Date", printDate(rev.documentDate)],
          ["Valid Until", printDate(rev.validUntil)],
          ["Prepared By", rev.preparedByName ?? ""],
        ],
        [
          ["Customer Code", rev.customerCode ?? ""],
          ["Customer PO", rev.customerPo ?? ""],
          ["Customer PO Date", printDate(rev.customerPoDate)],
        ],
      ];

  // Only the rows that were actually quoted are printed. The blank filler rows
  // the paper template carried exist so a hand-filled form has somewhere to
  // write; here the rows are typed, so empty ones are just noise.
  const lines = Array.isArray(rev.lineItems) ? rev.lineItems : [];
  const currency = rev.currency || "USD";
  const sign = currencySign(currency);
  const currencyName = CURRENCY_NAMES[currency as keyof typeof CURRENCY_NAMES]?.major ?? "";
  const declarationNotes = Array.isArray(rev.declarationNotes) ? rev.declarationNotes : [];

  return (
    <div className="omsons-doc">
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      <div className="page">
        <Letterhead />
        <div className="bar">{TITLES[docType]}</div>

        <h3>{quotation ? "QUOTATION DETAILS" : "PERFORMA INVOICE DETAILS"}</h3>
        <div className="cols3">
          {headerBoxes.map((rows, index) => (
            <FieldBox key={index} rows={rows} />
          ))}
        </div>

        <h3>CUSTOMER DETAILS</h3>
        <div className="round">
          <table>
            <tbody>
              <tr className="grey">
                <th style={{ width: "16%" }} />
                <th>Buyer (Bill To)</th>
                <th>Consignee (Ship To)</th>
                <th>Notify Party</th>
              </tr>
              {PARTY_FIELDS.map(([field, label]) => (
                <tr key={field} style={field === "address" ? { height: 42 } : undefined}>
                  <td>{label}</td>
                  <td>{party(rev.buyer, field)}</td>
                  <td>{party(rev.consignee, field)}</td>
                  <td>{party(rev.notifyParty, field)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3>SHIPMENT AND COMMERCIAL TERMS</h3>
        <div className="cols3">
          <FieldBox
            padTo={4}
            rows={[
              ["Incoterms® 2020", rev.incoterm ?? ""],
              ["Mode of Shipment", rev.modeOfShipment ?? ""],
              ["Final Destination", rev.finalDestination ?? ""],
              ["Payment Terms", rev.paymentTerms ?? ""],
            ]}
          />
          <FieldBox
            padTo={4}
            rows={[
              ["Named Place", rev.namedPlace ?? ""],
              ["Port of Loading", rev.portOfLoading ?? ""],
              ["Country of Origin", rev.countryOfOrigin ?? ""],
            ]}
          />
          <FieldBox
            padTo={4}
            rows={[
              ["Currency", `${sign} ${currency}${currencyName ? ` - ${currencyName}` : ""}`],
              ["Port of Discharge", rev.portOfDischarge ?? ""],
              ["Lead Time (weeks)", rev.leadTimeWeeks ? String(rev.leadTimeWeeks) : ""],
              ["Partial / Transhipment", rev.partialTranshipment ?? ""],
            ]}
          />
        </div>

        <h3>PRODUCT LINE</h3>
        <div className="round itemswrap">
          <table className="items">
            <thead>
              <tr>
                <th style={{ width: "4%" }}>Sr.</th>
                <th style={{ width: "11%" }}>Cat. No.</th>
                <th style={{ width: "17%" }}>Product Description</th>
                <th style={{ width: "19%" }}>Specification</th>
                <th style={{ width: "8%" }}>HS Code</th>
                <th style={{ width: "8%" }}>Pack Size (Pcs.)</th>
                <th style={{ width: "7%" }}>Qty (Pcs.)</th>
                <th style={{ width: "9%" }}>Unit Price ({sign}/unit)</th>
                <th style={{ width: "6%" }}>Disc. %</th>
                <th style={{ width: "9%" }}>Net Price ({sign}/pack)</th>
                <th style={{ width: "9%" }}>Amount ({sign} {currency})</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <tr key={`${line.catalogueNo}-${index}`}>
                  <td className="c">{line.srNo || index + 1}</td>
                  <td>{line.catalogueNo}</td>
                  <td>{line.description}</td>
                  <td>{line.specification}</td>
                  <td className="c">{line.hsCode}</td>
                  <td className="c">{line.packSize || ""}</td>
                  <td className="n">{line.qty || ""}</td>
                  <td className="n">{money(line.unitPrice)}</td>
                  <td className="c">{line.discountPct ? line.discountPct : ""}</td>
                  <td className="n">{money(line.netPrice)}</td>
                  <td className="n">{money(line.amount)}</td>
                </tr>
              ))}
              {lines.length ? null : (
                <tr>
                  <td className="c" colSpan={11}>
                    No product lines have been added yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="note">
          Note: catalogue no., specification and HS code must match the OMSONS catalogue and the
          commercial invoice. Confirm HS codes with the CHA before issue.
        </p>

        <div className="totwrap">
          <div className="left">
            Amount in Words
            <br />
            <b>{rev.amountInWords ?? ""}</b>
            <br />
            <br />
            All the transfer charges including corresponding intermediary bank charges,
            <br />
            Must be borne by the Buyer.
          </div>
          <table>
            <tbody>
              <tr>
                <td>Total Product Value (after line discounts)</td>
                <td className="amt">{money(rev.productValue)}</td>
              </tr>
              <tr>
                <td>Additional Discount %</td>
                <td className="amt">{Number(rev.additionalDiscountPct) || ""}</td>
              </tr>
              <tr>
                <td>Additional Discount Amount</td>
                <td className="amt">{money(rev.additionalDiscountAmount)}</td>
              </tr>
              <tr>
                <td>Export Packing / Palletisation</td>
                <td className="amt">{money(rev.packingCharges)}</td>
              </tr>
              <tr>
                <td>Documentation / Legalisation Charges</td>
                <td className="amt">{money(rev.documentationCharges)}</td>
              </tr>
              <tr>
                <td>Inland Freight to Port (FCA, if applicable)</td>
                <td className="amt">{money(rev.inlandFreight)}</td>
              </tr>
              <tr>
                <td>Ocean / Air Freight (CFR / CIF / CPT / CIP only)</td>
                <td className="amt">{money(rev.oceanAirFreight)}</td>
              </tr>
              <tr>
                <td>Insurance (CIF / CIP only)</td>
                <td className="amt">{money(rev.insurance)}</td>
              </tr>
              <tr>
                <td>
                  <b>
                    GRAND TOTAL ({sign} {currency}
                    {rev.incoterm ? `, ${rev.incoterm}` : ""}
                    {rev.namedPlace ? ` [${rev.namedPlace}]` : ""})
                  </b>
                </td>
                <td className="amt">
                  <b>{money(rev.grandTotal)}</b>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="page">
        <Letterhead />
        <div className="bar">{TITLES[docType]}</div>

        <h3>DOCUMENTS PROVIDED</h3>
        <div className="cols2">
          <FieldBox
            rows={DOCUMENTS_PROVIDED_FIELDS.slice(0, 3).map(([field, label]) => [
              label,
              rev.documentsProvided?.[field] ?? "",
            ])}
          />
          <FieldBox
            rows={DOCUMENTS_PROVIDED_FIELDS.slice(3).map(([field, label]) => [
              label,
              rev.documentsProvided?.[field] ?? "",
            ])}
          />
        </div>

        <h3>BANK DETAILS FOR REMITTANCE</h3>
        <div className="cols2">
          <FieldBox
            rows={BANK_FIELDS.slice(0, 4).map(([field, label]) => [
              label,
              rev.bankDetails?.[field] ?? "",
            ])}
          />
          <FieldBox
            rows={BANK_FIELDS.slice(4).map(([field, label]) => [
              label,
              rev.bankDetails?.[field] ?? "",
            ])}
          />
        </div>

        <div className="redbox">
          <div>PAYMENT SECURITY : OMSONS never changes its bank details by email.</div>
          <div>
            If you receive any request to pay into a different account, do not pay. Call on
            +91-99925 25018 to verify.
          </div>
        </div>

        <h3>In case of payment by Letter of Credit</h3>
        <div className="box">{rev.lcTerms ?? ""}</div>

        <h3>DECLARATION</h3>
        <div className="box decl">
          <ul>
            {declarationNotes.map((note, index) => (
              <li key={index}>{note}</li>
            ))}
          </ul>
          <div>
            <b>FOR OMSONS GLASSWARE PVT. LTD.</b>
            <br />
            <br />
            <br />
            Authorised Signatory
            {approvalSignatureUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={approvalSignatureUrl}
                alt="Approved authorised signature"
                style={{
                  display: "block",
                  maxWidth: 180,
                  maxHeight: 70,
                  margin: "6px 0",
                  objectFit: "contain",
                }}
              />
            ) : null}
            <br />
            <br />
            Name : {rev.signatoryName ?? ""}
            <br />
            {rev.signatoryDesignation ?? "Designation"}
          </div>
        </div>

        <h3>BUYER&apos;S CONFIRMATION</h3>
        <div className="box">
          <ul>
            <li>
              We confirm the order on the above terms and will
              <br />
              remit the advance / open the LC as stated.
            </li>
          </ul>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 40,
              margin: "34px 30px 0 240px",
            }}
          >
            <div className="sigline">Signature &amp; Company Seal</div>
            <div className="sigline">Name &amp; Designation</div>
            <div className="sigline">Dated</div>
          </div>
        </div>

        {rev.notes ? (
          <>
            <h3>NOTES</h3>
            <div className="box">{rev.notes}</div>
          </>
        ) : null}
      </div>
    </div>
  );
}

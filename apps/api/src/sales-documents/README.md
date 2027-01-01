# Sales documents — export quotations and proforma invoices

Brings the two printed OMSONS templates (`OMSONS-Export-Quotation-Template.html`,
`OMSONS-Proforma-Invoice-Template.html`) into the CRM as stored records.

## Shape

- **`SalesDocument`** — the family: one quotation or PI number, its account, deal and status.
- **`SalesDocumentRevision`** — an immutable snapshot of every field on the printed page. Rev 0 is
  editable until it is sent; sending sets `isLocked`, and `POST /:id/revisions` clones it into the
  next revision number. Old revisions stay printable exactly as they went out.
- **`SalesDocumentSend`** — one row per send: who, when, to whom, by email (linked to the `Email`
  row) or logged manually for a courier, WhatsApp or a personal mailbox.

## Rules the service enforces

- **Numbering** — `OMS/EQ/<FY>/0001`, Indian financial year (April–March). Prefix, type code and
  padding come from the `Setting` row `sales_documents.numbering`; the unique index on
  `(docType, docNumber)` is the backstop against a race.
- **Totals** — recomputed from the product rows on every write; the client's figures are ignored.
  Unit price and quantity are per piece, so net price is one discounted piece and amount the
  discounted quantity; pack size is printed for information and never enters the arithmetic.
  An additional discount given as a percentage overrides a flat one.
- **Incoterms** — ocean/air freight only on CFR, CIF, CPT, CIP; insurance only on CIF, CIP. Charging
  them elsewhere is a 400, not a silent drop, because the printed totals block names them.
- **Options** — Incoterm, currency, mode of shipment, port of loading, payment terms and
  partial/transhipment must come from the template's own lists.
- **Approval before anything leaves** — a document is `DRAFT` → `PENDING_APPROVAL` →
  `APPROVED` / `REJECTED`. Only an admin (with a signature uploaded) approves, and only an
  approved document can be sent, printed or converted into a proforma. Submitting locks the
  revision; rejecting unlocks it to be fixed and resubmitted.
- **Approval is per revision** — `POST /:id/revisions` resets the document to `DRAFT` and drops the
  signature snapshot, so every revision is approved on its own. A document with the admin cannot be
  revised until the decision comes back.
- **Before sending** — the buyer's company name and country, at least one product row, and (for a
  quotation) a validity in days.
- **Locked revisions** — any edit returns 409 with a prompt to raise a new revision.

Every create, revise, send and status change is written to the account's activity feed with
`eventType: "DOCUMENT"` and `sourceType: "SALES_DOCUMENT"`.

## Shared arithmetic

`document-math.ts` is the authority. `apps/web/src/features/sales-documents/document-math.ts` is a
literal port of it for the editor's live preview — **change both together**.

## Tests

`npm run test:sales-documents` (in `apps/api`) covers the arithmetic, the financial-year numbering,
the Incoterm rules, the lock, the clone and the send log.

import assert from "node:assert/strict";
import { test } from "node:test";
import { amountInWords, computeTotals, round2 } from "../src/sales-documents/document-math";
import { SalesDocumentsService } from "../src/sales-documents/sales-documents.service";

const user = { sub: "user-1", email: "rep@omsons.com", roles: ["Staff"], scopeIds: [] };

const company = { id: "company-1", name: "Acme Labs", ownerId: "user-1", createdById: "user-1" };

const baseRevision = {
  id: "rev-0",
  documentId: "doc-1",
  revisionNo: 0,
  isLocked: false,
  lockedAt: null,
  validityDays: 30,
  buyer: { companyName: "Acme Labs", country: "Germany" },
  lineItems: [{ srNo: 1, catalogueNo: "A-1", qty: 10, unitPrice: 5 }],
};

const baseDocument = {
  id: "doc-1",
  companyId: "company-1",
  docType: "QUOTATION",
  docNumber: "OMS/EQ/2026-27/0001",
  contactId: null,
  dealId: null,
  status: "DRAFT",
  currentRevision: { ...baseRevision },
  revisions: [{ ...baseRevision }],
};

/** A service wired to in-memory stand-ins for Prisma, activity and mail. */
function createService(overrides: Record<string, unknown> = {}) {
  const calls: Record<string, unknown[]> = { revisionUpdates: [], created: [], activity: [] };
  // The document the current call created, so an update after it reads back what
  // was written rather than the fixture.
  let fresh: Record<string, unknown> | null = null;
  const prisma = {
    company: { findUnique: async () => company },
    salesDocument: {
      findUnique: async () => ({ ...baseDocument, ...(overrides.document ?? {}) }),
      findFirst: async () => (overrides.lastNumber ? { docNumber: overrides.lastNumber } : null),
      create: async ({ data }: any) => {
        calls.created.push(data);
        fresh = { id: "doc-1", ...data };
        return fresh;
      },
      update: async ({ data }: any) => ({
        ...baseDocument,
        ...(fresh ?? {}),
        ...data,
        currentRevision: baseRevision,
      }),
    },
    salesDocumentRevision: {
      create: async ({ data }: any) => {
        calls.created.push(data);
        return { id: "rev-new", ...data };
      },
      update: async (args: any) => {
        calls.revisionUpdates.push(args);
        return { id: args.where.id, ...args.data };
      },
    },
    salesDocumentSend: { create: async ({ data }: any) => ({ id: "send-1", ...data }) },
    setting: { findUnique: async () => null },
    user: { findUnique: async () => ({ name: "Rep", email: "rep@omsons.com", phone: null, designation: null }) },
    deal: { findFirst: async () => ({ id: "deal-1" }) },
    contact: { findFirst: async () => ({ id: "contact-1" }) },
    $transaction: async (fn: any) => fn(prisma),
  };
  const activity = { record: async (_db: unknown, input: unknown) => { calls.activity.push(input); return input; } };
  const mail = { send: async () => ({ id: "email-1" }) };
  const service = new SalesDocumentsService(prisma as any, activity as any, mail as any);
  return { service, calls, prisma };
}

test("line amounts come from quantity, net price from pack size", () => {
  const totals = computeTotals([
    { catalogueNo: "A-1", packSize: 10, qty: 100, unitPrice: 2.5, discountPct: 10 },
  ]);
  // 2.50 less 10% is 2.25 a piece: 22.50 a pack of ten, 225.00 for a hundred.
  assert.equal(totals.lineItems[0].netPrice, 22.5);
  assert.equal(totals.lineItems[0].amount, 225);
  assert.equal(totals.productValue, 225);
  assert.equal(totals.grandTotal, 225);
});

test("a percentage discount wins over a flat one, and charges add on top", () => {
  const totals = computeTotals(
    [{ catalogueNo: "A-1", packSize: 1, qty: 100, unitPrice: 10 }],
    {
      additionalDiscountPct: 5,
      additionalDiscountAmount: 999,
      packingCharges: 40,
      documentationCharges: 10,
      inlandFreight: 25,
      oceanAirFreight: 100,
      insurance: 15,
    },
  );
  assert.equal(totals.productValue, 1000);
  assert.equal(totals.additionalDiscountAmount, 50);
  assert.equal(totals.grandTotal, round2(1000 - 50 + 40 + 10 + 25 + 100 + 15));
});

test("blank rows are dropped and serial numbers are renumbered", () => {
  const totals = computeTotals([
    { catalogueNo: "A-1", qty: 1, unitPrice: 1 },
    { catalogueNo: "", description: "", qty: 0 },
    { catalogueNo: "B-2", qty: 2, unitPrice: 1 },
  ]);
  assert.deepEqual(
    totals.lineItems.map((line) => [line.srNo, line.catalogueNo]),
    [
      [1, "A-1"],
      [2, "B-2"],
    ],
  );
});

test("amount in words groups rupees the Indian way and dollars the western way", () => {
  assert.equal(amountInWords(1234567.89, "INR"), "Indian Rupees Twelve Lakh Thirty Four Thousand Five Hundred Sixty Seven and Eighty Nine Paise Only");
  assert.equal(amountInWords(1234567.89, "USD"), "US Dollars One Million Two Hundred Thirty Four Thousand Five Hundred Sixty Seven and Eighty Nine Cents Only");
  assert.equal(amountInWords(0, "EURO"), "Euro Zero Only");
});

test("document numbers run on within a financial year", async () => {
  const { service } = createService({ lastNumber: "OMS/EQ/2026-27/0007" });
  const created = await service.create(
    { companyId: "company-1", docType: "QUOTATION", documentDate: "2026-06-01", lineItems: [] },
    user as any,
  );
  assert.equal((created as any).docNumber, "OMS/EQ/2026-27/0008");
});

test("the financial year turns over in April, not January", async () => {
  const march = createService();
  const marchDoc = await march.service.create(
    { companyId: "company-1", documentDate: "2027-03-31", lineItems: [] },
    user as any,
  );
  const april = createService();
  const aprilDoc = await april.service.create(
    { companyId: "company-1", documentDate: "2027-04-01", lineItems: [] },
    user as any,
  );
  assert.equal((marchDoc as any).docNumber, "OMS/EQ/2026-27/0001");
  assert.equal((aprilDoc as any).docNumber, "OMS/EQ/2027-28/0001");
});

test("freight and insurance are refused on an Incoterm that does not carry them", async () => {
  const { service } = createService();
  await assert.rejects(
    service.create(
      { companyId: "company-1", incoterm: "FOB", oceanAirFreight: 500, lineItems: [] },
      user as any,
    ),
    /Ocean \/ air freight may only be charged on CFR, CIF, CPT, CIP/,
  );
  await assert.rejects(
    service.create(
      { companyId: "company-1", incoterm: "CFR", insurance: 100, lineItems: [] },
      user as any,
    ),
    /Insurance may only be charged on CIF, CIP/,
  );
  // CIF carries both, so the same figures are accepted there.
  await assert.doesNotReject(
    service.create(
      { companyId: "company-1", incoterm: "CIF", oceanAirFreight: 500, insurance: 100, lineItems: [] },
      user as any,
    ),
  );
});

test("an option outside the template's list is refused", async () => {
  const { service } = createService();
  await assert.rejects(
    service.create({ companyId: "company-1", currency: "ZWL", lineItems: [] }, user as any),
    /Currency must be one of/,
  );
  // The majors are all quotable, so a currency added to the list stays accepted.
  await assert.doesNotReject(
    service.create({ companyId: "company-1", currency: "JPY", lineItems: [] }, user as any),
  );
  await assert.rejects(
    service.create({ companyId: "company-1", portOfLoading: "Chennai", lineItems: [] }, user as any),
    /Port of loading must be one of/,
  );
});

test("a sent revision can no longer be edited", async () => {
  const { service } = createService({
    document: {
      revisions: [{ ...baseRevision, isLocked: true, lockedAt: new Date() }],
      currentRevision: { ...baseRevision, isLocked: true },
    },
  });
  await assert.rejects(
    service.updateRevision("doc-1", "rev-0", { companyId: "company-1", lineItems: [] }, user as any),
    /can no longer be edited/,
  );
});

test("a new revision clones the current one and locks what it came from", async () => {
  const { service, calls } = createService();
  await service.createRevision("doc-1", user as any);
  const locked = calls.revisionUpdates.find((call: any) => call.where.id === "rev-0") as any;
  assert.equal(locked.data.isLocked, true);
  const clone = calls.created.find((data: any) => data.revisionNo === 1) as any;
  assert.ok(clone, "a revision 1 should have been created");
  assert.equal(clone.isLocked, false);
  assert.deepEqual(clone.buyer, baseRevision.buyer);
});

test("sending locks the revision, logs it and records it on the account", async () => {
  const { service, calls } = createService();
  await service.send("doc-1", "rev-0", { to: ["buyer@acme.test"] }, user as any);
  const locked = calls.revisionUpdates.find((call: any) => call.where.id === "rev-0") as any;
  assert.equal(locked.data.isLocked, true);
  const event = calls.activity.at(-1) as any;
  assert.equal(event.eventType, "DOCUMENT");
  assert.equal(event.action, "sent");
  assert.match(event.afterValues.summary, /buyer@acme\.test/);
});

test("a quotation will not go out without a buyer, a line or a validity", async () => {
  const noBuyer = createService({
    document: { revisions: [{ ...baseRevision, buyer: {} }] },
  });
  await assert.rejects(
    noBuyer.service.send("doc-1", "rev-0", { to: ["a@b.test"] }, user as any),
    /buyer's company name is required/,
  );

  const noLines = createService({
    document: { revisions: [{ ...baseRevision, lineItems: [] }] },
  });
  await assert.rejects(
    noLines.service.send("doc-1", "rev-0", { to: ["a@b.test"] }, user as any),
    /At least one product line/,
  );

  const noValidity = createService({
    document: { revisions: [{ ...baseRevision, validityDays: null }] },
  });
  await assert.rejects(
    noValidity.service.send("doc-1", "rev-0", { to: ["a@b.test"] }, user as any),
    /validity in days is required/,
  );
});

test("a manual send needs to say how it went out", async () => {
  const { service } = createService();
  await assert.rejects(
    service.logSend("doc-1", "rev-0", { to: "buyer@acme.test" }, user as any),
    /How the document was sent is required/,
  );
  const sent = await service.logSend(
    "doc-1",
    "rev-0",
    { to: "buyer@acme.test", method: "WhatsApp" },
    user as any,
  );
  assert.equal((sent as any).status, "DRAFT");
});

test("only a quotation converts to a proforma invoice", async () => {
  const { service } = createService({ document: { docType: "PROFORMA" } });
  await assert.rejects(service.convert("doc-1", {}, user as any), /Only a quotation/);
});

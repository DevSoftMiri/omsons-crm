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
  approvalStatus: "APPROVED",
  currentRevision: { ...baseRevision },
  revisions: [{ ...baseRevision }],
};

/** A service wired to in-memory stand-ins for Prisma, activity and mail. */
function createService(overrides: Record<string, unknown> = {}) {
  const calls: Record<string, any[]> = {
    revisionUpdates: [],
    documentUpdates: [],
    created: [],
    activity: [],
    storageCopies: [],
    storageRemovals: [],
  };
  // The document the current call created, so an update after it reads back what
  // was written rather than the fixture.
  let fresh: Record<string, unknown> | null = null;
  const prisma = {
    company: { findUnique: async () => company },
    salesDocument: {
      // create() and createRevision() read the document back after their
      // transaction commits, so a read must see what the call just wrote.
      findUnique: async () => ({
        ...baseDocument,
        ...(fresh ?? {}),
        ...(overrides.document ?? {}),
      }),
      findFirst: async () => (overrides.lastNumber ? { docNumber: overrides.lastNumber } : null),
      create: async ({ data }: any) => {
        calls.created.push(data);
        fresh = { id: "doc-1", ...data };
        return fresh;
      },
      update: async ({ data }: any) => {
        calls.documentUpdates.push(data);
        return {
          ...baseDocument,
          ...(fresh ?? {}),
          ...data,
          currentRevision: baseRevision,
        };
      },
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
    user: {
      findUnique: async () => ({
        name: "Rep",
        email: "rep@omsons.com",
        phone: null,
        designation: null,
        signatureImageKey: "signature.png",
        signatureImageMime: "image/png",
        ...((overrides.approver as Record<string, unknown>) ?? {}),
      }),
    },
    deal: { findFirst: async () => ({ id: "deal-1" }) },
    contact: { findFirst: async () => ({ id: "contact-1" }) },
    $transaction: async (fn: any) => fn(prisma),
  };
  const activity = { record: async (_db: unknown, input: unknown) => { calls.activity.push(input); return input; } };
  const mail = { send: async () => ({ id: "email-1" }) };
  const storage = {
    copy: async (sourceKey: string, targetKey: string) => {
      calls.storageCopies.push({ sourceKey, targetKey });
    },
    remove: async (key: string | null | undefined) => {
      calls.storageRemovals.push(key);
    },
    read: () => ({ pipe: () => undefined }),
    openRead: async () => ({ pipe: () => undefined }),
  };
  const service = new SalesDocumentsService(
    prisma as any,
    activity as any,
    mail as any,
    storage as any,
  );
  return { service, calls, prisma };
}

test("net price is one discounted piece and the amount follows the quantity", () => {
  const totals = computeTotals([
    { catalogueNo: "A-1", packSize: 10, qty: 100, unitPrice: 2.5, discountPct: 10 },
  ]);
  // 2.50 less 10% is 2.25 a piece, so 225.00 for a hundred pieces.
  assert.equal(totals.lineItems[0].netPrice, 2.25);
  assert.equal(totals.lineItems[0].amount, 225);
  assert.equal(totals.productValue, 225);
  assert.equal(totals.grandTotal, 225);
});

test("pack size is printed for information and never moves the money", () => {
  const line = { catalogueNo: "A-1", qty: 3, unitPrice: 4.64, discountPct: 45 };
  const loose = computeTotals([{ ...line, packSize: 1 }]);
  const boxed = computeTotals([{ ...line, packSize: 6 }]);
  assert.equal(boxed.lineItems[0].netPrice, loose.lineItems[0].netPrice);
  assert.equal(boxed.lineItems[0].amount, loose.lineItems[0].amount);
  assert.equal(boxed.grandTotal, loose.grandTotal);
  // The pack itself still reaches the printed row.
  assert.equal(boxed.lineItems[0].packSize, 6);
});

test("the printed columns reconcile: net price times quantity is the amount", () => {
  const totals = computeTotals([
    { catalogueNo: "A-1", packSize: 6, qty: 3, unitPrice: 4.64, discountPct: 45 },
  ]);
  // 4.64 less 45% is 2.552, shown as 2.55; a buyer multiplying the printed
  // columns must land on the printed amount rather than 7.66.
  assert.equal(totals.lineItems[0].netPrice, 2.55);
  assert.equal(totals.lineItems[0].amount, 7.65);
  assert.equal(round2(2.55 * 3), totals.lineItems[0].amount);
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

test("an approved revision cannot be edited behind the approval", async () => {
  const { service } = createService({ document: { approvalStatus: "APPROVED" } });
  await assert.rejects(
    service.updateRevision("doc-1", "rev-0", { companyId: "company-1", lineItems: [] }, user as any),
    /approved and can no longer be edited/,
  );
});

test("an admin can withdraw an approval already given", async () => {
  const { service, calls } = createService({
    document: {
      approvalStatus: "APPROVED",
      approvalSignatureKey: "approval/doc-1/old.png",
      currentRevisionId: "rev-0",
    },
  });
  const withdrawn = await service.reject(
    "doc-1",
    { comment: "Price was wrong" },
    { ...user, roles: ["Admin"] } as any,
  );
  assert.equal((withdrawn as any).approvalStatus, "REJECTED");
  // The signature must come off the printed page with it.
  assert.ok(calls.storageRemovals.includes("approval/doc-1/old.png"));
  assert.equal((withdrawn as any).approvalSignatureKey, null);
  // And the revision opens again so it can be fixed.
  const unlocked = calls.revisionUpdates.find((call: any) => call.where.id === "rev-0") as any;
  assert.equal(unlocked.data.isLocked, false);
});

test("the buyer's answer is not recorded before the admin has approved", async () => {
  for (const approvalStatus of ["DRAFT", "PENDING_APPROVAL", "REJECTED"]) {
    const { service } = createService({ document: { approvalStatus } });
    await assert.rejects(
      service.setStatus("doc-1", { status: "ACCEPTED" }, user as any),
      /must be approved by an admin/,
    );
  }
  // Once approved it goes through, and so does cancelling at any time.
  const live = createService({ document: { approvalStatus: "APPROVED" } });
  assert.equal(
    (await live.service.setStatus("doc-1", { status: "ACCEPTED" }, user as any)).status,
    "ACCEPTED",
  );
  const draft = createService({ document: { approvalStatus: "DRAFT" } });
  assert.equal(
    (await draft.service.setStatus("doc-1", { status: "CANCELLED" }, user as any)).status,
    "CANCELLED",
  );
});

test("a draft document cannot be rejected before it is submitted", async () => {
  const { service } = createService({ document: { approvalStatus: "DRAFT" } });
  await assert.rejects(
    service.reject("doc-1", { comment: "No" }, { ...user, roles: ["Admin"] } as any),
    /pending or already approved/,
  );
});

test("a new revision sends the document back for approval", async () => {
  const { service, calls } = createService({
    document: {
      approvalStatus: "APPROVED",
      approvalSignatureKey: "approval/doc-1/old.png",
    },
  });
  await service.createRevision("doc-1", user as any);
  // The signature was given to revision 0; it must not travel onto revision 1.
  assert.ok(calls.storageRemovals.includes("approval/doc-1/old.png"));
  const reset = calls.documentUpdates.find((data: any) => data.currentRevisionId) as any;
  assert.equal(reset.approvalStatus, "DRAFT");
  assert.equal(reset.approvalSignatureKey, null);
  assert.equal(reset.approverId, null);
});

test("a document with the admin cannot be revised out from under the review", async () => {
  const { service } = createService({ document: { approvalStatus: "PENDING_APPROVAL" } });
  await assert.rejects(service.createRevision("doc-1", user as any), /waiting for admin approval/);
});

test("a proforma is only raised from an approved quotation", async () => {
  const { service } = createService({ document: { approvalStatus: "DRAFT" } });
  await assert.rejects(service.convert("doc-1", {}, user as any), /must be approved/);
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

test("approval transitions are independent and a pending document cannot be sent", async () => {
  const submit = createService({
    document: { approvalStatus: "DRAFT" },
  });
  const submitted = await submit.service.submitApproval("doc-1", user as any);
  assert.equal((submitted as any).approvalStatus, "PENDING_APPROVAL");

  const pending = createService({
    document: { approvalStatus: "PENDING_APPROVAL" },
  });
  await assert.rejects(
    pending.service.send("doc-1", "rev-0", { to: ["a@b.test"] }, user as any),
    /must be approved/,
  );

  const reject = createService({
    document: { approvalStatus: "PENDING_APPROVAL" },
  });
  await assert.rejects(
    reject.service.reject("doc-1", {}, { ...user, roles: ["Admin"] } as any),
    /rejection comment is required/,
  );
  const rejected = await reject.service.reject(
    "doc-1",
    { comment: "Add buyer country" },
    { ...user, roles: ["Admin"] } as any,
  );
  assert.equal((rejected as any).approvalStatus, "REJECTED");
  assert.equal((rejected as any).approvalComment, "Add buyer country");

  const approve = createService({
    document: { approvalStatus: "PENDING_APPROVAL" },
  });
  const approved = await approve.service.approve(
    "doc-1",
    { ...user, roles: ["Admin"] } as any,
  );
  assert.equal((approved as any).approvalStatus, "APPROVED");
  assert.equal((approved as any).approverId, "user-1");
});


test("only an admin can approve or reject", async () => {
  const approve = createService({ document: { approvalStatus: "PENDING_APPROVAL" } });
  await assert.rejects(
    approve.service.approve("doc-1", user as any),
    /Admin access required/,
  );
  const reject = createService({ document: { approvalStatus: "PENDING_APPROVAL" } });
  await assert.rejects(
    reject.service.reject("doc-1", { comment: "No" }, user as any),
    /Admin access required/,
  );
});

test("an admin without an uploaded signature cannot approve", async () => {
  const { service } = createService({
    document: { approvalStatus: "PENDING_APPROVAL" },
    approver: { signatureImageKey: null, signatureImageMime: null },
  });
  await assert.rejects(
    service.approve("doc-1", { ...user, roles: ["Admin"] } as any),
    /Upload your signature/,
  );
});

test("only a pending document can be approved, and only a live one rejected", async () => {
  for (const approvalStatus of ["DRAFT", "APPROVED", "REJECTED"]) {
    const approve = createService({ document: { approvalStatus } });
    await assert.rejects(
      approve.service.approve("doc-1", { ...user, roles: ["Admin"] } as any),
      /Only a pending document can be approved/,
    );
  }
  // Rejection also covers withdrawing an approval, so only a document that has
  // never been decided on is out of reach.
  for (const approvalStatus of ["DRAFT", "REJECTED"]) {
    const reject = createService({ document: { approvalStatus } });
    await assert.rejects(
      reject.service.reject("doc-1", { comment: "No" }, { ...user, roles: ["Admin"] } as any),
      /pending or already approved/,
    );
  }
});

test("a document already awaiting approval cannot be submitted again", async () => {
  const { service } = createService({ document: { approvalStatus: "PENDING_APPROVAL" } });
  await assert.rejects(
    service.submitApproval("doc-1", user as any),
    /cannot be submitted for approval/,
  );
});

test("submitting locks the revision and rejecting unlocks it for the creator", async () => {
  const submit = createService({
    document: { approvalStatus: "DRAFT", currentRevisionId: "rev-0" },
  });
  await submit.service.submitApproval("doc-1", user as any);
  assert.deepEqual(
    submit.calls.revisionUpdates.map((call: any) => call.data.isLocked),
    [true],
  );

  const reject = createService({
    document: { approvalStatus: "PENDING_APPROVAL", currentRevisionId: "rev-0" },
  });
  await reject.service.reject("doc-1", { comment: "Fix the buyer" }, { ...user, roles: ["Admin"] } as any);
  assert.deepEqual(
    reject.calls.revisionUpdates.map((call: any) => call.data.isLocked),
    [false],
  );
});

test("approving snapshots the signature instead of pointing at the live one", async () => {
  const { service, calls } = createService({
    document: { approvalStatus: "PENDING_APPROVAL" },
  });
  const approved = await service.approve("doc-1", { ...user, roles: ["Admin"] } as any);
  assert.equal(calls.storageCopies.length, 1);
  assert.equal(calls.storageCopies[0].sourceKey, "signature.png");
  // The snapshot is a separate per-document file, so replacing the admin
  // signature later cannot alter an already approved document.
  assert.notEqual(calls.storageCopies[0].targetKey, "signature.png");
  assert.match(calls.storageCopies[0].targetKey, /^approval\/doc-1\//);
  assert.equal(
    (approved as any).approvalSignatureKey,
    calls.storageCopies[0].targetKey,
  );
});

test("a stale snapshot is deleted when a document is rejected or resubmitted", async () => {
  const reject = createService({
    document: {
      approvalStatus: "PENDING_APPROVAL",
      approvalSignatureKey: "approval/doc-1/old.png",
    },
  });
  await reject.service.reject("doc-1", { comment: "Redo" }, { ...user, roles: ["Admin"] } as any);
  assert.ok(reject.calls.storageRemovals.includes("approval/doc-1/old.png"));

  const resubmit = createService({
    document: {
      approvalStatus: "REJECTED",
      approvalSignatureKey: "approval/doc-1/old.png",
    },
  });
  await resubmit.service.submitApproval("doc-1", user as any);
  assert.ok(resubmit.calls.storageRemovals.includes("approval/doc-1/old.png"));
});

test("a rejected document cannot be sent until it is approved again", async () => {
  const { service } = createService({ document: { approvalStatus: "REJECTED" } });
  await assert.rejects(
    service.send("doc-1", "rev-0", { to: ["a@b.test"] }, user as any),
    /must be approved/,
  );
  await assert.rejects(
    service.logSend("doc-1", "rev-0", { to: "a@b.test", method: "WhatsApp" }, user as any),
    /must be approved/,
  );
});

test("the approved signature is served only while the document stays approved", async () => {
  const approved = createService({
    document: {
      approvalStatus: "APPROVED",
      approvalSignatureKey: "approval/doc-1/a.png",
      approvalSignatureMime: "image/png",
    },
  });
  const image = await approved.service.approvedSignature("doc-1");
  assert.equal(image.mime, "image/png");

  for (const approvalStatus of ["DRAFT", "PENDING_APPROVAL", "REJECTED"]) {
    const other = createService({
      document: { approvalStatus, approvalSignatureKey: "approval/doc-1/a.png" },
    });
    await assert.rejects(
      other.service.approvedSignature("doc-1"),
      /Approved signature not found/,
    );
  }
});

test("only a quotation converts to a proforma invoice", async () => {
  const { service } = createService({ document: { docType: "PROFORMA" } });
  await assert.rejects(service.convert("doc-1", {}, user as any), /Only a quotation/);
});

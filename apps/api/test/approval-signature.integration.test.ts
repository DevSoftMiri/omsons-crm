/**
 * The approved signature, end to end on real files.
 *
 * Everything between "an admin approves" and "the printed page asks for the
 * image" runs here against the real AttachmentStorageService and a real
 * temporary directory: the snapshot copy, the per-document key, the stream the
 * controller pipes to the browser, and the bytes that come back out.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AttachmentStorageService } from "../src/attachments/attachment-storage.service";
import { SalesDocumentsService } from "../src/sales-documents/sales-documents.service";

// A one-pixel PNG: real image bytes, so a byte-for-byte comparison means
// something.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

const user = { sub: "admin-1", roles: ["Admin"], email: "admin@omsons.com" } as any;

async function harness() {
  const root = await mkdtemp(join(tmpdir(), "omsons-signature-"));
  const storage = new AttachmentStorageService({ get: () => root } as any);

  // The admin's uploaded signature, written exactly as users.service writes it.
  const uploadedKey = storage.keyFor("admin-1", ".png");
  await storage.write(uploadedKey, PNG);

  const document: Record<string, unknown> = {
    id: "doc-1",
    companyId: "company-1",
    docType: "PROFORMA",
    docNumber: "OMS/PI/2026-27/9999",
    approvalStatus: "PENDING_APPROVAL",
    approvalSignatureKey: null,
    approvalSignatureMime: null,
    ownerId: "admin-1",
    createdById: "admin-1",
    currentRevisionId: "rev-0",
    revisions: [{ id: "rev-0", revisionNo: 0 }],
  };

  const prisma = {
    company: { findUnique: async () => ({ id: "company-1", ownerId: "admin-1" }) },
    salesDocument: {
      findUnique: async () => document,
      update: async ({ data }: any) => Object.assign(document, data),
    },
    user: {
      findUnique: async () => ({
        signatureImageKey: uploadedKey,
        signatureImageMime: "image/png",
      }),
    },
    $transaction: async (fn: any) => fn(prisma),
  };

  const service = new SalesDocumentsService(
    prisma as any,
    { record: async () => undefined } as any,
    { send: async () => ({ id: "email-1" }) } as any,
    storage as any,
  );
  return { service, storage, root, uploadedKey, document };
}

const drain = async (stream: NodeJS.ReadableStream) => {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks);
};

test("an approval writes a real signature file the print route can stream back", async () => {
  const { service, root, uploadedKey, document } = await harness();

  await service.approve("doc-1", user);

  const key = document.approvalSignatureKey as string;
  assert.ok(key, "approving must store a signature key");
  assert.notEqual(key, uploadedKey, "the document must point at its own snapshot");
  assert.match(key, /^approval\/doc-1\/.*\.png$/);
  assert.equal(document.approvalSignatureMime, "image/png");

  // The copy is on disk and is the same image.
  assert.deepEqual(await readFile(join(root, key)), PNG);

  // What the controller pipes to the <img> in the printed page.
  const served = await service.approvedSignature("doc-1");
  assert.equal(served.mime, "image/png");
  assert.deepEqual(await drain(served.stream), PNG);
});

test("replacing the admin's own signature cannot change an approved document", async () => {
  const { service, storage, root, uploadedKey, document } = await harness();
  await service.approve("doc-1", user);

  // The admin uploads a different signature later.
  await storage.write(uploadedKey, Buffer.concat([PNG, Buffer.from("changed")]));

  const served = await service.approvedSignature("doc-1");
  assert.deepEqual(
    await drain(served.stream),
    PNG,
    "the approved document must keep the image it was signed with",
  );
  assert.ok(await storage.exists(document.approvalSignatureKey as string));
  assert.ok(root.length);
});

test("the signature is refused unless the document is still approved", async () => {
  const { service, document } = await harness();
  await service.approve("doc-1", user);
  document.approvalStatus = "DRAFT";
  await assert.rejects(service.approvedSignature("doc-1"), /not found/i);
});

test("an admin with no signature on file cannot approve", async () => {
  const { service } = await harness();
  (service as any).prisma.user.findUnique = async () => ({
    signatureImageKey: null,
    signatureImageMime: null,
  });
  await assert.rejects(service.approve("doc-1", user), /Upload your signature/);
});

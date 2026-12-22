import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { AttachmentStorageService } from "../src/attachments/attachment-storage.service";

const makeService = () => {
  const root = mkdtempSync(join(tmpdir(), "attach-"));
  const config = { get: (key: string) => (key === "FILE_STORAGE_DIR" ? root : undefined) };
  return { service: new AttachmentStorageService(config as never), root };
};

test("stored name is random, so the uploaded filename cannot steer the write", () => {
  const { service } = makeService();
  const key = service.keyFor("cmp1", ".pdf");
  assert.match(key, /^cmp1\/[0-9a-f-]{36}\.pdf$/);
  assert.notEqual(service.keyFor("cmp1", ".pdf"), key);
});

test("a hostile extension is dropped rather than written to disk", () => {
  const { service } = makeService();
  assert.match(service.keyFor("cmp1", "../../etc/passwd"), /^cmp1\/[0-9a-f-]{36}$/);
  assert.match(service.keyFor("../../..", ".png"), /^\/[0-9a-f-]{36}\.png$/);
});

test("a key that climbs out of the storage root is refused", async () => {
  const { service } = makeService();
  await assert.rejects(() => service.write("../escaped.txt", Buffer.from("x")), /escapes the storage root/);
  await assert.rejects(() => service.write("a/../../escaped.txt", Buffer.from("x")), /escapes the storage root/);
});

test("a file round-trips through write, exists and read", async () => {
  const { service, root } = makeService();
  const key = service.keyFor("cmp1", ".txt");
  await service.write(key, Buffer.from("quotation"));

  assert.equal(await service.exists(key), true);
  // Written where the key says, under the configured root.
  const absolute = resolve(root, key);
  assert.ok(absolute.startsWith(root + sep));
  assert.equal((await readFile(absolute)).toString(), "quotation");

  const chunks: Buffer[] = [];
  for await (const chunk of service.read(key)) chunks.push(chunk as Buffer);
  assert.equal(Buffer.concat(chunks).toString(), "quotation");

  await service.remove(key);
  assert.equal(await service.exists(key), false);
});

test("deleting a file that is already gone does not throw", async () => {
  const { service } = makeService();
  await service.remove("cmp1/missing.png");
  await service.remove(null);
});

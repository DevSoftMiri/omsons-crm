import assert from "node:assert/strict";
import { test } from "node:test";
import { UsersService } from "../src/users/users.service";

const png = (overrides: Record<string, unknown> = {}) => ({
  originalname: "signature.png",
  mimetype: "image/png",
  size: 1024,
  buffer: Buffer.from("png"),
  ...overrides,
});

/** A users service wired to in-memory stand-ins for Prisma and file storage. */
function createService(current: Record<string, unknown> = {}) {
  const calls: Record<string, any[]> = { writes: [], removals: [], updates: [] };
  const prisma = {
    user: {
      findUnique: async () => ({
        profileImageKey: null,
        profileImageMime: null,
        signatureImageKey: null,
        signatureImageMime: null,
        ...current,
      }),
      update: async (args: any) => {
        calls.updates.push(args.data);
        return { id: args.where.id, ...args.data };
      },
    },
  };
  const storage = {
    keyFor: (id: string, extension: string) => `users/${id}/new${extension}`,
    write: async (key: string, data: Buffer) => {
      calls.writes.push({ key, size: data.length });
    },
    remove: async (key: string | null | undefined) => {
      calls.removals.push(key);
    },
    read: () => ({ pipe: () => undefined }),
  };
  const service = new UsersService(prisma as any, storage as any);
  return { service, calls };
}

test("an upload is required", async () => {
  const { service } = createService();
  await assert.rejects(
    service.uploadAdminImage("user-1", "signature", undefined),
    /No image was uploaded/,
  );
});

test("only PNG, JPEG and WebP images are accepted", async () => {
  // An SVG is served back from the API origin and can carry script, so it is
  // refused however much it looks like an image.
  for (const mimetype of ["image/svg+xml", "image/gif", "application/pdf", "text/html"]) {
    const { service } = createService();
    await assert.rejects(
      service.uploadAdminImage("user-1", "signature", png({ mimetype })),
      /PNG, JPEG or WebP/,
    );
  }
  for (const mimetype of ["image/png", "image/jpeg", "image/webp", "IMAGE/PNG"]) {
    const { service, calls } = createService();
    await service.uploadAdminImage("user-1", "signature", png({ mimetype }));
    assert.equal(calls.writes.length, 1);
  }
});

test("an image over 5 MB is refused", async () => {
  const { service } = createService();
  await assert.rejects(
    service.uploadAdminImage("user-1", "profile", png({ size: 5 * 1024 * 1024 + 1 })),
    /5 MB or smaller/,
  );
  const ok = createService();
  await ok.service.uploadAdminImage("user-1", "profile", png({ size: 5 * 1024 * 1024 }));
  assert.equal(ok.calls.writes.length, 1);
});

test("a profile upload leaves the signature alone, and the reverse", async () => {
  const profile = createService();
  await profile.service.uploadAdminImage("user-1", "profile", png());
  assert.deepEqual(Object.keys(profile.calls.updates[0]).sort(), [
    "profileImageKey",
    "profileImageMime",
  ]);

  const signature = createService();
  await signature.service.uploadAdminImage("user-1", "signature", png());
  assert.deepEqual(Object.keys(signature.calls.updates[0]).sort(), [
    "signatureImageKey",
    "signatureImageMime",
  ]);
});

test("replacing an image deletes the file it replaces", async () => {
  const { service, calls } = createService({ signatureImageKey: "users/user-1/old.png" });
  await service.uploadAdminImage("user-1", "signature", png());
  assert.ok(calls.removals.includes("users/user-1/old.png"));
  // The new file is written before the old one goes, so a failed write cannot
  // leave the admin with no signature at all.
  assert.equal(calls.writes.length, 1);
});

test("a missing image is reported rather than streamed", async () => {
  const { service } = createService();
  await assert.rejects(
    service.adminImage("user-1", "signature"),
    /Image not uploaded/,
  );
  const stored = createService({
    signatureImageKey: "users/user-1/a.png",
    signatureImageMime: "image/png",
  });
  assert.deepEqual(await stored.service.adminImage("user-1", "signature"), {
    key: "users/user-1/a.png",
    mime: "image/png",
  });
});

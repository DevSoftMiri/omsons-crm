import assert from "node:assert/strict";
import { test } from "node:test";
import { MailMatchService } from "../src/mail/sync/match.service";

const service = (overrides: Record<string, any> = {}) => {
  const prisma = {
    contact: { findFirst: async () => null },
    company: { findFirst: async () => null },
    ...overrides,
  };
  return new MailMatchService(prisma as any);
};

test("an exact contact address wins", async () => {
  const matcher = service({
    contact: {
      findFirst: async ({ where }: any) => {
        assert.ok(where.email.in.includes("buyer@acme.com"));
        return { id: "contact-1", companyId: "company-1" };
      },
    },
  });
  const result = await matcher.match(
    ["buyer@acme.com", "me@omsons.com"],
    "me@omsons.com",
  );
  assert.deepEqual(result, { companyId: "company-1", contactId: "contact-1" });
});

test("the mailbox owner's own address is never used to match", async () => {
  const matcher = service();
  const result = await matcher.match(["me@omsons.com"], "me@omsons.com");
  assert.equal(result, null);
});

test("a generic sender domain does not match an account", async () => {
  let companyLookups = 0;
  const matcher = service({
    company: {
      findFirst: async () => {
        companyLookups += 1;
        return { id: "company-wrong" };
      },
    },
  });
  const result = await matcher.match(["someone@gmail.com"], "me@omsons.com");
  assert.equal(result, null);
  assert.equal(companyLookups, 0, "gmail.com must not reach a company lookup");
});

test("a company website domain matches when no contact exists", async () => {
  const matcher = service({
    company: { findFirst: async () => ({ id: "company-2" }) },
  });
  const result = await matcher.match(["new.person@acme.com"], "me@omsons.com");
  assert.deepEqual(result, { companyId: "company-2", contactId: null });
});

test("an unknown corporate domain is left unmatched rather than guessed", async () => {
  const matcher = service();
  const result = await matcher.match(["nobody@unknown-co.com"], "me@omsons.com");
  assert.equal(result, null);
});

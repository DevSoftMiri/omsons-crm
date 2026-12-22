import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildMimeMessage,
  encodeHeader,
  toBase64Url,
} from "../src/mail/providers/mime-builder";

test("plain text message carries the core headers", () => {
  const mime = buildMimeMessage("me@omsons.com", {
    to: ["buyer@acme.com"],
    subject: "Quotation",
    text: "Hello there",
  });
  assert.match(mime, /^From: me@omsons\.com\r\n/);
  assert.match(mime, /\r\nTo: buyer@acme\.com\r\n/);
  assert.match(mime, /\r\nSubject: Quotation\r\n/);
  assert.match(mime, /Content-Type: text\/plain; charset=UTF-8/);
  assert.ok(mime.includes(Buffer.from("Hello there").toString("base64")));
});

test("html and text produce a multipart/alternative body", () => {
  const mime = buildMimeMessage("me@omsons.com", {
    to: ["buyer@acme.com"],
    subject: "Both",
    text: "plain",
    html: "<p>rich</p>",
  });
  const boundary = mime.match(/multipart\/alternative; boundary="([^"]+)"/)?.[1];
  assert.ok(boundary, "a boundary must be declared");
  assert.equal(
    mime.split(`--${boundary}`).length - 1,
    3,
    "two parts plus the closing delimiter",
  );
  assert.ok(mime.trimEnd().endsWith(`--${boundary}--`));
});

test("attachments are wrapped in multipart/mixed with a disposition", () => {
  const mime = buildMimeMessage("me@omsons.com", {
    to: ["buyer@acme.com"],
    subject: "With file",
    text: "see attached",
    attachments: [
      {
        filename: "quote.pdf",
        mimeType: "application/pdf",
        content: Buffer.from("PDF-BYTES"),
      },
    ],
  });
  assert.match(mime, /Content-Type: multipart\/mixed; boundary="/);
  assert.match(mime, /Content-Disposition: attachment; filename="quote\.pdf"/);
  assert.ok(mime.includes(Buffer.from("PDF-BYTES").toString("base64")));
});

test("cc and bcc are emitted only when present", () => {
  const withCc = buildMimeMessage("me@omsons.com", {
    to: ["a@acme.com"],
    cc: ["b@acme.com"],
    subject: "s",
    text: "t",
  });
  assert.match(withCc, /\r\nCc: b@acme\.com\r\n/);
  const withoutCc = buildMimeMessage("me@omsons.com", {
    to: ["a@acme.com"],
    subject: "s",
    text: "t",
  });
  assert.ok(!/\r\nCc:/.test(withoutCc));
  assert.ok(!/\r\nBcc:/.test(withoutCc));
});

test("non-ascii subjects are RFC 2047 encoded", () => {
  assert.equal(encodeHeader("Quotation"), "Quotation");
  const encoded = encodeHeader("Preisanfrage — Köln");
  assert.match(encoded, /^=\?UTF-8\?B\?/);
  assert.equal(
    Buffer.from(encoded.slice(10, -2), "base64").toString("utf8"),
    "Preisanfrage — Köln",
  );
});

test("base64url output is safe for the Gmail API", () => {
  const encoded = toBase64Url("??>>>>????");
  assert.ok(!encoded.includes("+"));
  assert.ok(!encoded.includes("/"));
  assert.ok(!encoded.includes("="));
});

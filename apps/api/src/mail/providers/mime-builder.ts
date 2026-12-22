import type { OutgoingMessage } from "../mail.types";

const base64 = (value: string | Buffer) =>
  (typeof value === "string" ? Buffer.from(value, "utf8") : value).toString(
    "base64",
  );

/** Fold base64 at 76 chars, as RFC 2045 requires. */
const wrap = (value: string) => value.replace(/(.{76})/g, "$1\r\n");

/**
 * RFC 2047 encoded-word, so non-ASCII subjects and display names survive.
 */
export const encodeHeader = (value: string) =>
  /^[\x20-\x7E]*$/.test(value)
    ? value
    : `=?UTF-8?B?${base64(value)}?=`;

const boundary = (tag: string) =>
  `----omsons_${tag}_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

/**
 * Builds an RFC 5322 message. Gmail's REST API takes a raw MIME blob rather
 * than a JSON body, so this is written by hand instead of pulling in nodemailer
 * purely for its composer.
 */
export function buildMimeMessage(
  from: string,
  message: OutgoingMessage,
): string {
  const headers: string[] = [];
  headers.push(`From: ${from}`);
  headers.push(`To: ${message.to.join(", ")}`);
  if (message.cc?.length) headers.push(`Cc: ${message.cc.join(", ")}`);
  if (message.bcc?.length) headers.push(`Bcc: ${message.bcc.join(", ")}`);
  headers.push(`Subject: ${encodeHeader(message.subject)}`);
  headers.push(`Date: ${new Date().toUTCString()}`);
  headers.push("MIME-Version: 1.0");
  if (message.inReplyTo) {
    headers.push(`In-Reply-To: ${message.inReplyTo}`);
    headers.push(`References: ${message.inReplyTo}`);
  }

  const text = message.text ?? "";
  const html = message.html ?? "";
  const attachments = message.attachments ?? [];

  const bodyPart = () => {
    if (html && text) {
      const alt = boundary("alt");
      return {
        headers: [`Content-Type: multipart/alternative; boundary="${alt}"`],
        body: [
          `--${alt}`,
          "Content-Type: text/plain; charset=UTF-8",
          "Content-Transfer-Encoding: base64",
          "",
          wrap(base64(text)),
          `--${alt}`,
          "Content-Type: text/html; charset=UTF-8",
          "Content-Transfer-Encoding: base64",
          "",
          wrap(base64(html)),
          `--${alt}--`,
        ].join("\r\n"),
      };
    }
    const single = html || text;
    return {
      headers: [
        `Content-Type: text/${html ? "html" : "plain"}; charset=UTF-8`,
        "Content-Transfer-Encoding: base64",
      ],
      body: wrap(base64(single)),
    };
  };

  const part = bodyPart();
  if (!attachments.length)
    return [...headers, ...part.headers, "", part.body].join("\r\n");

  const mixed = boundary("mixed");
  const sections = [
    [...headers, `Content-Type: multipart/mixed; boundary="${mixed}"`, ""].join(
      "\r\n",
    ),
    [`--${mixed}`, ...part.headers, "", part.body].join("\r\n"),
  ];
  for (const file of attachments) {
    sections.push(
      [
        `--${mixed}`,
        `Content-Type: ${file.mimeType}; name="${file.filename}"`,
        "Content-Transfer-Encoding: base64",
        file.inline && file.contentId
          ? `Content-ID: <${file.contentId}>\r\nContent-Disposition: inline; filename="${file.filename}"`
          : `Content-Disposition: attachment; filename="${file.filename}"`,
        "",
        wrap(base64(file.content)),
      ].join("\r\n"),
    );
  }
  sections.push(`--${mixed}--`);
  return sections.join("\r\n");
}

export const toBase64Url = (value: string) =>
  Buffer.from(value, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

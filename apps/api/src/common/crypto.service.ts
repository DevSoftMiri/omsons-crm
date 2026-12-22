import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;

/**
 * AES-256-GCM for OAuth refresh tokens. A stolen database dump must not hand
 * anyone a working mailbox, so tokens are never written in plaintext.
 *
 * Stored form is `iv:authTag:ciphertext`, all base64.
 */
@Injectable()
export class CryptoService {
  constructor(private readonly config: ConfigService) {}

  /** True when MAIL_TOKEN_KEY is present and usable. */
  get available() {
    try {
      this.key();
      return true;
    } catch {
      return false;
    }
  }

  private key() {
    const raw = this.config.get<string>("MAIL_TOKEN_KEY")?.trim();
    if (!raw)
      throw new InternalServerErrorException(
        "MAIL_TOKEN_KEY is not set. Generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\"",
      );
    const key = Buffer.from(raw, "base64");
    if (key.length !== 32)
      throw new InternalServerErrorException(
        "MAIL_TOKEN_KEY must be 32 bytes encoded as base64",
      );
    return key;
  }

  encrypt(value: string): string {
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv(ALGORITHM, this.key(), iv);
    const ciphertext = Buffer.concat([
      cipher.update(value, "utf8"),
      cipher.final(),
    ]);
    return [
      iv.toString("base64"),
      cipher.getAuthTag().toString("base64"),
      ciphertext.toString("base64"),
    ].join(":");
  }

  decrypt(value: string): string {
    const [iv, tag, ciphertext] = value.split(":");
    if (!iv || !tag || !ciphertext)
      throw new InternalServerErrorException("Stored token is malformed");
    const decipher = createDecipheriv(
      ALGORITHM,
      this.key(),
      Buffer.from(iv, "base64"),
    );
    decipher.setAuthTag(Buffer.from(tag, "base64"));
    return Buffer.concat([
      decipher.update(Buffer.from(ciphertext, "base64")),
      decipher.final(),
    ]).toString("utf8");
  }

  encryptOrNull(value?: string | null) {
    return value ? this.encrypt(value) : null;
  }

  decryptOrNull(value?: string | null) {
    return value ? this.decrypt(value) : null;
  }
}

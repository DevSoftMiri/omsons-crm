import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CryptoService } from "../common/crypto.service";
import { MailConfig } from "./mail.config";
import type { MailProviderId } from "./mail.types";

type TokenResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  error?: string;
  error_description?: string;
};

export type StoredAccount = {
  id: string;
  provider: MailProviderId;
  address: string;
  accessToken: string | null;
  refreshToken: string | null;
  tokenExpiresAt: Date | null;
};

@Injectable()
export class MailOAuthService {
  private readonly logger = new Logger(MailOAuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
    private readonly mailConfig: MailConfig,
  ) {}

  private async requestToken(
    provider: MailProviderId,
    body: Record<string, string>,
  ) {
    const { clientId, clientSecret } = this.mailConfig.credentials(provider);
    const response = await fetch(this.mailConfig.tokenUrl(provider), {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        ...body,
      }),
    });
    const payload = (await response.json().catch(() => null)) as
      | TokenResponse
      | null;
    if (!response.ok || !payload?.access_token) {
      const reason =
        payload?.error_description || payload?.error || `HTTP ${response.status}`;
      const error = new BadRequestException(
        `${provider === "GMAIL" ? "Google" : "Microsoft"} refused the token request: ${reason}`,
      );
      (error as Error & { oauthError?: string }).oauthError =
        payload?.error ?? "";
      throw error;
    }
    return payload;
  }

  exchangeCode(provider: MailProviderId, code: string) {
    return this.requestToken(provider, {
      code,
      grant_type: "authorization_code",
      redirect_uri: this.mailConfig.redirectUri(provider),
    });
  }

  /**
   * A valid access token for this mailbox, refreshing when it has expired.
   * A rejected refresh marks the account NEEDS_RECONSENT rather than throwing
   * an opaque error at whatever was trying to send or sync.
   */
  async getAccessToken(account: StoredAccount): Promise<string> {
    const expiresAt = account.tokenExpiresAt?.getTime() ?? 0;
    // 60s of slack so a token cannot expire mid-request.
    if (account.accessToken && expiresAt > Date.now() + 60_000)
      return this.crypto.decrypt(account.accessToken);

    if (!account.refreshToken)
      throw new BadRequestException(
        "This mailbox has no refresh token. Disconnect it and connect again.",
      );

    try {
      const token = await this.requestToken(account.provider, {
        refresh_token: this.crypto.decrypt(account.refreshToken),
        grant_type: "refresh_token",
      });
      await this.prisma.mailAccount.update({
        where: { id: account.id },
        data: {
          accessToken: this.crypto.encrypt(token.access_token!),
          // Google only returns a new refresh token sometimes; keep the old one
          // when it is absent instead of wiping a working credential.
          ...(token.refresh_token
            ? { refreshToken: this.crypto.encrypt(token.refresh_token) }
            : {}),
          tokenExpiresAt: new Date(
            Date.now() + (token.expires_in ?? 3600) * 1000,
          ),
          status: "CONNECTED",
        },
      });
      return token.access_token!;
    } catch (error) {
      const code = (error as Error & { oauthError?: string }).oauthError ?? "";
      if (code === "invalid_grant" || code === "invalid_client") {
        await this.prisma.mailAccount.update({
          where: { id: account.id },
          data: {
            status: "NEEDS_RECONSENT",
            lastSyncError: "Access was revoked or expired. Reconnect the mailbox.",
          },
        });
      }
      this.logger.warn(
        `Token refresh failed for ${account.address}: ${(error as Error).message}`,
      );
      throw error;
    }
  }

  /** Best-effort revoke; a failure here must not block disconnecting. */
  async revoke(account: StoredAccount) {
    if (account.provider !== "GMAIL" || !account.refreshToken) return;
    try {
      await fetch("https://oauth2.googleapis.com/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          token: this.crypto.decrypt(account.refreshToken),
        }),
      });
    } catch {
      // The row is removed regardless; the user can also revoke in their
      // Google account settings.
    }
  }
}

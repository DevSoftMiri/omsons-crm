import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";
import { CryptoService } from "../common/crypto.service";
import { MailConfig } from "./mail.config";
import { MailOAuthService } from "./oauth.service";
import { GmailProvider } from "./providers/gmail.provider";
import { MicrosoftProvider } from "./providers/microsoft.provider";
import type { MailProvider, MailProviderId } from "./mail.types";
import type { AccessUser } from "../common/access-scope";

const STATE_TTL = "10m";

@Injectable()
export class MailAccountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly mailConfig: MailConfig,
    private readonly oauth: MailOAuthService,
    private readonly gmail: GmailProvider,
    private readonly microsoft: MicrosoftProvider,
  ) {}

  provider(id: MailProviderId): MailProvider {
    return id === "GMAIL" ? this.gmail : this.microsoft;
  }

  normalizeProvider(value: string): MailProviderId {
    const upper = value.trim().toUpperCase();
    if (upper === "GMAIL" || upper === "GOOGLE") return "GMAIL";
    if (upper === "MICROSOFT" || upper === "OUTLOOK") return "MICROSOFT";
    throw new BadRequestException(`Unknown mail provider "${value}"`);
  }

  async listForUser(userId: string) {
    const accounts = await this.prisma.mailAccount.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        provider: true,
        address: true,
        status: true,
        scopes: true,
        lastSyncedAt: true,
        lastSyncError: true,
        initialSyncDoneAt: true,
        tokenExpiresAt: true,
        createdAt: true,
      },
    });
    return {
      accounts,
      // The UI only offers providers an administrator has actually configured.
      availableProviders: this.mailConfig.configuredProviders,
      encryptionReady: this.crypto.available,
    };
  }

  async buildConsentUrl(provider: MailProviderId, user: AccessUser) {
    if (!this.mailConfig.isConfigured(provider))
      throw new BadRequestException(
        `${provider === "GMAIL" ? "Google" : "Microsoft"} sign-in is not configured on this server yet.`,
      );
    if (!this.crypto.available)
      throw new BadRequestException(
        "MAIL_TOKEN_KEY is not set, so mailbox tokens cannot be stored safely.",
      );
    const record = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: { email: true },
    });
    if (!record?.email)
      throw new BadRequestException("Your CRM account has no email address");
    const state = await this.jwt.signAsync(
      { sub: user.sub, provider, purpose: "mail-connect" },
      {
        secret: this.config.get("JWT_ACCESS_SECRET"),
        expiresIn: STATE_TTL,
      },
    );
    return {
      url: this.mailConfig.authorizeUrl(provider, state, record.email),
      expectedAddress: record.email,
    };
  }

  private async verifyState(state: string) {
    try {
      return await this.jwt.verifyAsync<{
        sub: string;
        provider: MailProviderId;
        purpose: string;
      }>(state, { secret: this.config.get("JWT_ACCESS_SECRET") });
    } catch {
      throw new BadRequestException(
        "This connection link has expired. Start again from Settings.",
      );
    }
  }

  /**
   * Completes the OAuth handshake. The mailbox must be the same address the
   * CRM account was created with — connecting someone else's mailbox would
   * attribute their mail to this user and send under the wrong identity.
   */
  async completeConnect(providerParam: string, code: string, state: string) {
    const provider = this.normalizeProvider(providerParam);
    const claims = await this.verifyState(state);
    if (claims.purpose !== "mail-connect" || claims.provider !== provider)
      throw new BadRequestException("This connection link is not valid");

    const user = await this.prisma.user.findUnique({
      where: { id: claims.sub },
      select: { id: true, email: true },
    });
    if (!user) throw new NotFoundException("User not found");

    const token = await this.oauth.exchangeCode(provider, code);
    const address = await this.provider(provider).getProfileAddress(
      token.access_token!,
    );
    const expected = user.email.trim().toLowerCase();
    if (address !== expected)
      throw new BadRequestException(
        `You signed in as ${address}, but this CRM account is ${expected}. Connect the mailbox that matches your CRM account.`,
      );

    const account = await this.prisma.mailAccount.upsert({
      where: { userId_provider: { userId: user.id, provider } },
      create: {
        userId: user.id,
        provider,
        address,
        accessToken: this.crypto.encrypt(token.access_token!),
        refreshToken: this.crypto.encryptOrNull(token.refresh_token),
        tokenExpiresAt: new Date(Date.now() + (token.expires_in ?? 3600) * 1000),
        scopes: (token.scope ?? "").split(" ").filter(Boolean),
        status: "CONNECTED",
      },
      update: {
        address,
        accessToken: this.crypto.encrypt(token.access_token!),
        ...(token.refresh_token
          ? { refreshToken: this.crypto.encrypt(token.refresh_token) }
          : {}),
        tokenExpiresAt: new Date(Date.now() + (token.expires_in ?? 3600) * 1000),
        scopes: (token.scope ?? "").split(" ").filter(Boolean),
        status: "CONNECTED",
        lastSyncError: null,
      },
    });
    return account;
  }

  async disconnect(id: string, user: AccessUser) {
    const account = await this.prisma.mailAccount.findFirst({
      where: { id, userId: user.sub },
    });
    if (!account) throw new NotFoundException("Mailbox not found");
    await this.oauth.revoke({
      id: account.id,
      provider: account.provider,
      address: account.address,
      accessToken: account.accessToken,
      refreshToken: account.refreshToken,
      tokenExpiresAt: account.tokenExpiresAt,
    });
    await this.prisma.mailAccount.delete({ where: { id } });
    return { ok: true };
  }

  /** The connected, usable mailbox for a user, or null. */
  async activeAccount(userId: string) {
    return this.prisma.mailAccount.findFirst({
      where: { userId, status: "CONNECTED" },
      orderBy: { createdAt: "asc" },
    });
  }
}

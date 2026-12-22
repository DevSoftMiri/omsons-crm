import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { MailProviderId } from "./mail.types";

export const GMAIL_SCOPES = [
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.modify",
  "https://www.googleapis.com/auth/userinfo.email",
];

export const MICROSOFT_SCOPES = [
  "https://graph.microsoft.com/Mail.Send",
  "https://graph.microsoft.com/Mail.ReadWrite",
  "https://graph.microsoft.com/User.Read",
  "offline_access",
];

@Injectable()
export class MailConfig {
  constructor(private readonly config: ConfigService) {}

  get webAppUrl() {
    return (
      this.config.get<string>("WEB_APP_URL")?.trim().replace(/\/$/, "") ||
      "http://localhost:3000"
    );
  }

  get apiPublicUrl() {
    return (
      this.config.get<string>("API_PUBLIC_URL")?.trim().replace(/\/$/, "") ||
      "http://localhost:4000"
    );
  }

  redirectUri(provider: MailProviderId) {
    return `${this.apiPublicUrl}/api/mail/callback/${provider.toLowerCase()}`;
  }

  credentials(provider: MailProviderId) {
    if (provider === "GMAIL")
      return {
        clientId: this.config.get<string>("GOOGLE_CLIENT_ID")?.trim() ?? "",
        clientSecret:
          this.config.get<string>("GOOGLE_CLIENT_SECRET")?.trim() ?? "",
        tenant: "",
      };
    return {
      clientId: this.config.get<string>("MICROSOFT_CLIENT_ID")?.trim() ?? "",
      clientSecret:
        this.config.get<string>("MICROSOFT_CLIENT_SECRET")?.trim() ?? "",
      tenant: this.config.get<string>("MICROSOFT_TENANT")?.trim() || "common",
    };
  }

  /** A provider can only be offered once its client id and secret are set. */
  isConfigured(provider: MailProviderId) {
    const { clientId, clientSecret } = this.credentials(provider);
    return Boolean(clientId && clientSecret);
  }

  get configuredProviders(): MailProviderId[] {
    return (["GMAIL", "MICROSOFT"] as MailProviderId[]).filter((provider) =>
      this.isConfigured(provider),
    );
  }

  authorizeUrl(provider: MailProviderId, state: string, loginHint: string) {
    const { clientId, tenant } = this.credentials(provider);
    if (provider === "GMAIL") {
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: this.redirectUri(provider),
        response_type: "code",
        scope: GMAIL_SCOPES.join(" "),
        // offline + consent are what actually yield a refresh token; without
        // prompt=consent Google omits it on every re-authorisation.
        access_type: "offline",
        prompt: "consent",
        include_granted_scopes: "true",
        login_hint: loginHint,
        state,
      });
      return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
    }
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: this.redirectUri(provider),
      response_type: "code",
      response_mode: "query",
      scope: MICROSOFT_SCOPES.join(" "),
      login_hint: loginHint,
      prompt: "select_account",
      state,
    });
    return `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize?${params}`;
  }

  tokenUrl(provider: MailProviderId) {
    const { tenant } = this.credentials(provider);
    return provider === "GMAIL"
      ? "https://oauth2.googleapis.com/token"
      : `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`;
  }
}

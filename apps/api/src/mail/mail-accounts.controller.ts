import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Res,
} from "@nestjs/common";
import type { Response } from "express";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Public } from "../common/decorators/public.decorator";
import type { AccessUser } from "../common/access-scope";
import { MailAccountsService } from "./mail-accounts.service";
import { MailConfig } from "./mail.config";
import { MailSyncService } from "./sync/mail-sync.service";

@Controller("mail")
export class MailAccountsController {
  constructor(
    private readonly accounts: MailAccountsService,
    private readonly mailConfig: MailConfig,
    private readonly sync: MailSyncService,
  ) {}

  @Get("accounts")
  list(@CurrentUser() user: AccessUser) {
    return this.accounts.listForUser(user.sub);
  }

  @Post("connect/:provider")
  connect(@Param("provider") provider: string, @CurrentUser() user: AccessUser) {
    return this.accounts.buildConsentUrl(
      this.accounts.normalizeProvider(provider),
      user,
    );
  }

  /**
   * The provider redirects the browser here, so it cannot carry the CRM's auth
   * cookie reliably. Trust comes from the signed `state` instead, which is why
   * this route is public.
   */
  @Get("callback/:provider")
  @Public()
  async callback(
    @Param("provider") provider: string,
    @Query("code") code: string,
    @Query("state") state: string,
    @Query("error") error: string,
    @Query("error_description") errorDescription: string,
    @Res() response: Response,
  ) {
    const target = `${this.mailConfig.webAppUrl}/settings/email`;
    if (error)
      return response.redirect(
        `${target}?error=${encodeURIComponent(errorDescription || error)}`,
      );
    if (!code || !state)
      return response.redirect(
        `${target}?error=${encodeURIComponent("The provider did not return an authorisation code")}`,
      );
    try {
      const account = await this.accounts.completeConnect(provider, code, state);
      void this.sync.queueInitialSync(account.id);
      return response.redirect(
        `${target}?connected=${encodeURIComponent(account.address)}`,
      );
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Could not connect mailbox";
      return response.redirect(`${target}?error=${encodeURIComponent(message)}`);
    }
  }

  @Post("accounts/:id/sync")
  resync(@Param("id") id: string, @CurrentUser() user: AccessUser) {
    return this.sync.syncAccountForUser(id, user.sub);
  }

  @Delete("accounts/:id")
  disconnect(@Param("id") id: string, @CurrentUser() user: AccessUser) {
    return this.accounts.disconnect(id, user);
  }
}

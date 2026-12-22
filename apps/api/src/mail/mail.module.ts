import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "../prisma/prisma.module";
import { CompanyActivityModule } from "../company-activity/company-activity.module";
import { CryptoService } from "../common/crypto.service";
import { MailConfig } from "./mail.config";
import { MailOAuthService } from "./oauth.service";
import { MailAccountsService } from "./mail-accounts.service";
import { MailAccountsController } from "./mail-accounts.controller";
import { MailSendService } from "./mail-send.service";
import { GmailProvider } from "./providers/gmail.provider";
import { MicrosoftProvider } from "./providers/microsoft.provider";
import { MailMatchService } from "./sync/match.service";
import { MailSyncService } from "./sync/mail-sync.service";

@Module({
  imports: [PrismaModule, CompanyActivityModule, JwtModule.register({})],
  controllers: [MailAccountsController],
  providers: [
    CryptoService,
    MailConfig,
    MailOAuthService,
    MailAccountsService,
    MailSendService,
    MailMatchService,
    MailSyncService,
    GmailProvider,
    MicrosoftProvider,
  ],
  exports: [MailAccountsService, MailSendService, MailSyncService],
})
export class MailModule {}

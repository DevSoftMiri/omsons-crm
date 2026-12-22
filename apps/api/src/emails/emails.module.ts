import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { CompanyActivityModule } from "../company-activity/company-activity.module";
import { EmailsController } from "./emails.controller";
import { EmailsService } from "./emails.service";
import { MailModule } from "../mail/mail.module";

@Module({ imports: [PrismaModule, CompanyActivityModule, MailModule], controllers: [EmailsController], providers: [EmailsService] })
export class EmailsModule {}

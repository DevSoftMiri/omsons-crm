import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { CompanyActivityModule } from "../company-activity/company-activity.module";
import { EmailsController } from "./emails.controller";
import { EmailsService } from "./emails.service";

@Module({ imports: [PrismaModule, CompanyActivityModule], controllers: [EmailsController], providers: [EmailsService] })
export class EmailsModule {}

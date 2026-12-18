import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { CompanyActivityModule } from "../company-activity/company-activity.module";
import { DealsController } from "./deals.controller";
import { DealsService } from "./deals.service";

@Module({ imports: [PrismaModule, CompanyActivityModule], controllers: [DealsController], providers: [DealsService] })
export class DealsModule {}

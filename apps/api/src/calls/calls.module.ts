import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { CompanyActivityModule } from "../company-activity/company-activity.module";
import { CallsController } from "./calls.controller";
import { CallsService } from "./calls.service";

@Module({ imports: [PrismaModule, CompanyActivityModule], controllers: [CallsController], providers: [CallsService] })
export class CallsModule {}

import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { CompanyActivityController } from "./company-activity.controller";
import { CompanyActivityService } from "./company-activity.service";

@Module({ imports: [PrismaModule], controllers: [CompanyActivityController], providers: [CompanyActivityService], exports: [CompanyActivityService] })
export class CompanyActivityModule {}

import { AccountBoardController } from "./account-board.controller";
import { AccountBoardService } from "./account-board.service";
import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "../prisma/prisma.module";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CompaniesController } from "./companies.controller";
import { CompaniesService } from "./companies.service";
import { CompanyActivityModule } from "../company-activity/company-activity.module";

@Module({ imports: [PrismaModule, JwtModule.register({}), CompanyActivityModule], controllers: [CompaniesController, AccountBoardController], providers: [CompaniesService, AccountBoardService, JwtAuthGuard] })
export class CompaniesModule {}

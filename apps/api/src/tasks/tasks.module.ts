import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { TasksController } from "./tasks.controller";
import { TasksService } from "./tasks.service";
import { CompanyActivityModule } from "../company-activity/company-activity.module";

@Module({ imports: [PrismaModule, CompanyActivityModule], controllers: [TasksController], providers: [TasksService], exports: [TasksService] })
export class TasksModule {}

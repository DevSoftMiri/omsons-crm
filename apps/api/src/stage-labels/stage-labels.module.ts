import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { StageLabelsController } from "./stage-labels.controller";
import { StageLabelsService } from "./stage-labels.service";

@Module({
  imports: [PrismaModule],
  controllers: [StageLabelsController],
  providers: [StageLabelsService],
})
export class StageLabelsModule {}

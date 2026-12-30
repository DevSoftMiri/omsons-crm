import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "../prisma/prisma.module";
import { CompanyActivityModule } from "../company-activity/company-activity.module";
import { AttachmentsController } from "./attachments.controller";
import { AttachmentsService } from "./attachments.service";
import { AttachmentStorageService } from "./attachment-storage.service";

@Module({
  imports: [PrismaModule, JwtModule.register({}), CompanyActivityModule],
  controllers: [AttachmentsController],
  providers: [AttachmentsService, AttachmentStorageService],
  exports: [AttachmentsService, AttachmentStorageService],
})
export class AttachmentsModule {}

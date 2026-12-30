import { Module } from "@nestjs/common";
import { CompanyActivityModule } from "../company-activity/company-activity.module";
import { MailModule } from "../mail/mail.module";
import { SalesDocumentsController } from "./sales-documents.controller";
import { SalesDocumentsService } from "./sales-documents.service";
import { AttachmentsModule } from "../attachments/attachments.module";

@Module({
  imports: [CompanyActivityModule, MailModule, AttachmentsModule],
  controllers: [SalesDocumentsController],
  providers: [SalesDocumentsService],
})
export class SalesDocumentsModule {}

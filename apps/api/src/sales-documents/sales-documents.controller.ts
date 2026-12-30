import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
  Res,
} from "@nestjs/common";
import type { Response } from "express";
import { FilesInterceptor } from "@nestjs/platform-express";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AccessUser } from "../common/access-scope";
import { SalesDocumentsService } from "./sales-documents.service";
import { Public } from "../common/decorators/public.decorator";

// The printed document goes out as one file; the same 20 MB ceiling the email
// composer uses applies here.
const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;

type UploadedFile = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

const addresses = (value?: string) =>
  (value ?? "")
    .split(/[,;]/)
    .map((item) => item.trim())
    .filter(Boolean);

@Controller("sales-documents")
export class SalesDocumentsController {
  constructor(private readonly documents: SalesDocumentsService) {}

  @Get()
  list(@Query() query: Record<string, string>, @CurrentUser() user: AccessUser) {
    return this.documents.list(query, user);
  }

  /** Prefill for a new document, plus the option lists the editor needs. */
  @Get("defaults")
  defaults(@Query() query: Record<string, string>, @CurrentUser() user: AccessUser) {
    return this.documents.defaults(query, user);
  }

  @Post()
  create(@Body() body: Record<string, unknown>, @CurrentUser() user: AccessUser) {
    return this.documents.create(body, user);
  }

  @Get(":id")
  find(@Param("id") id: string, @CurrentUser() user: AccessUser) {
    return this.documents.find(id, user);
  }

  @Post(":id/submit-approval")
  submitApproval(@Param("id") id: string, @CurrentUser() user: AccessUser) {
    return this.documents.submitApproval(id, user);
  }

  @Post(":id/approve")
  approve(@Param("id") id: string, @CurrentUser() user: AccessUser) {
    return this.documents.approve(id, user);
  }

  @Post(":id/reject")
  reject(
    @Param("id") id: string,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: AccessUser,
  ) {
    return this.documents.reject(id, body, user);
  }

  @Get(":id/approval-signature")
  @Public()
  async approvalSignature(@Param("id") id: string, @Res() response: Response) {
    const image = await this.documents.approvedSignature(id);
    response.setHeader("Content-Type", image.mime);
    image.stream.pipe(response);
  }

  @Get(":id/revisions/:revisionId")
  revision(
    @Param("id") id: string,
    @Param("revisionId") revisionId: string,
    @CurrentUser() user: AccessUser,
  ) {
    return this.documents.revision(id, revisionId, user);
  }

  @Patch(":id/revisions/:revisionId")
  updateRevision(
    @Param("id") id: string,
    @Param("revisionId") revisionId: string,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: AccessUser,
  ) {
    return this.documents.updateRevision(id, revisionId, body, user);
  }

  /** Clones the current revision into the next one and locks what it came from. */
  @Post(":id/revisions")
  createRevision(@Param("id") id: string, @CurrentUser() user: AccessUser) {
    return this.documents.createRevision(id, user);
  }

  /**
   * Emails a revision through the caller's connected mailbox. The printed
   * document arrives as a file in the same multipart request, exactly as the
   * email composer posts its attachments.
   */
  @Post(":id/revisions/:revisionId/send")
  @UseInterceptors(
    FilesInterceptor("attachments", 4, {
      limits: { fileSize: MAX_ATTACHMENT_BYTES, files: 4 },
    }),
  )
  send(
    @Param("id") id: string,
    @Param("revisionId") revisionId: string,
    @Body() body: Record<string, string>,
    @UploadedFiles() files: UploadedFile[] = [],
    @CurrentUser() user: AccessUser,
  ) {
    const total = files.reduce((sum, file) => sum + file.size, 0);
    if (total > MAX_ATTACHMENT_BYTES)
      throw new BadRequestException("Attachments exceed the 20 MB limit");
    return this.documents.send(
      id,
      revisionId,
      {
        to: addresses(body.to),
        cc: addresses(body.cc),
        bcc: addresses(body.bcc),
        subject: body.subject,
        html: body.html || undefined,
        text: body.text || undefined,
        attachments: files.map((file) => ({
          filename: file.originalname,
          mimeType: file.mimetype || "application/octet-stream",
          content: file.buffer,
        })),
      },
      user,
    );
  }

  /** Records a send made outside the CRM. */
  @Post(":id/revisions/:revisionId/log-send")
  logSend(
    @Param("id") id: string,
    @Param("revisionId") revisionId: string,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: AccessUser,
  ) {
    return this.documents.logSend(id, revisionId, body, user);
  }

  @Patch(":id/status")
  setStatus(
    @Param("id") id: string,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: AccessUser,
  ) {
    return this.documents.setStatus(id, body, user);
  }

  /** Raises a proforma invoice from this quotation. */
  @Post(":id/convert")
  convert(
    @Param("id") id: string,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: AccessUser,
  ) {
    return this.documents.convert(id, body, user);
  }
}

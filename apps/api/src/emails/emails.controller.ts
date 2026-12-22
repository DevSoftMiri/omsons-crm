import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Res,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import type { Response } from "express";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AccessUser } from "../common/access-scope";
import { EmailsService } from "./emails.service";
import { MailSendService } from "../mail/mail-send.service";

// Outlook refuses a single inline attachment over ~3 MB; 20 MB total is a
// common provider ceiling once base64 inflation is accounted for.
const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;
const BLOCKED_EXTENSIONS = /\.(exe|bat|cmd|com|scr|pif|js|jar|msi|vbs|ps1)$/i;

// The four fields this controller needs from a multer upload. Declared here so
// the API does not take a dependency on @types/multer for one signature.
type UploadedFile = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

@Controller("emails")
export class EmailsController {
  constructor(
    private readonly emails: EmailsService,
    private readonly sender: MailSendService,
  ) {}

  @Get() list(@Query("companyId") companyId: string, @CurrentUser() user: AccessUser) { return this.emails.list(companyId, user); }

  @Post() create(@Body() body: Record<string, unknown>, @CurrentUser() user: AccessUser) { return this.emails.create(body, user); }

  /**
   * Sends through the caller's connected mailbox. Attachments arrive in the
   * same multipart request and are held only for the duration of the send;
   * nothing is written to disk.
   */
  @Post("send")
  @UseInterceptors(
    FilesInterceptor("attachments", 10, {
      limits: { fileSize: MAX_ATTACHMENT_BYTES, files: 10 },
    }),
  )
  send(
    @Body() body: Record<string, string>,
    @UploadedFiles() files: UploadedFile[] = [],
    @CurrentUser() user: AccessUser,
  ) {
    const list = (value?: string) =>
      (value ?? "")
        .split(/[,;]/)
        .map((item) => item.trim())
        .filter(Boolean);
    const total = files.reduce((sum, file) => sum + file.size, 0);
    if (total > MAX_ATTACHMENT_BYTES)
      throw new BadRequestException("Attachments exceed the 20 MB limit");
    const blocked = files.find((file) =>
      BLOCKED_EXTENSIONS.test(file.originalname),
    );
    if (blocked)
      throw new BadRequestException(
        `"${blocked.originalname}" is not an allowed file type`,
      );
    return this.sender.send(
      {
        companyId: body.companyId,
        contactId: body.contactId || null,
        to: list(body.to),
        cc: list(body.cc),
        bcc: list(body.bcc),
        subject: body.subject ?? "",
        html: body.html || undefined,
        text: body.text || undefined,
        threadId: body.threadId || null,
        attachments: files.map((file) => ({
          filename: file.originalname,
          mimeType: file.mimetype || "application/octet-stream",
          content: file.buffer,
        })),
      },
      user,
    );
  }

  @Get(":id/attachments/:attachmentId")
  async download(
    @Param("id") id: string,
    @Param("attachmentId") attachmentId: string,
    @CurrentUser() user: AccessUser,
    @Res() response: Response,
  ) {
    const { attachment, content } = await this.sender.attachment(
      id,
      attachmentId,
      user,
    );
    response.setHeader("Content-Type", attachment.mimeType);
    response.setHeader(
      "Content-Disposition",
      `attachment; filename="${attachment.filename.replace(/"/g, "")}"`,
    );
    response.send(content);
  }
}

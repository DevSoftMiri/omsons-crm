import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Res,
  StreamableFile,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { FileFieldsInterceptor } from "@nestjs/platform-express";
import type { Response } from "express";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Public } from "../common/decorators/public.decorator";
import type { AccessUser } from "../common/access-scope";
import { AttachmentsService, MAX_ATTACHMENT_BYTES, type UploadedFile } from "./attachments.service";

// Only these open inside the page. Everything else downloads, so a stray HTML
// or SVG upload cannot run script on the CRM's own origin.
const INLINE_TYPES = /^(image\/(png|jpeg|gif|webp|avif|bmp)|application\/pdf|text\/plain)$/i;

@Controller("companies/:companyId/attachments")
export class AttachmentsController {
  constructor(private readonly service: AttachmentsService) {}

  @Get()
  list(@Param("companyId") companyId: string, @CurrentUser() user: AccessUser) {
    return this.service.list(companyId, user);
  }

  /**
   * One file per request. The browser uploads several in parallel, which keeps
   * each request small, gives per-file progress, and means one rejected file
   * does not throw away the rest of the batch.
   */
  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: "file", maxCount: 1 },
        { name: "thumbnail", maxCount: 1 },
      ],
      { limits: { fileSize: MAX_ATTACHMENT_BYTES, files: 2 } },
    ),
  )
  upload(
    @Param("companyId") companyId: string,
    @UploadedFiles() files: { file?: UploadedFile[]; thumbnail?: UploadedFile[] } | undefined,
    @CurrentUser() user: AccessUser,
  ) {
    return this.service.upload(companyId, files?.file?.[0], files?.thumbnail?.[0], user);
  }

  @Get(":attachmentId/thumbnail")
  @Public()
  thumbnail(
    @Param("companyId") companyId: string,
    @Param("attachmentId") attachmentId: string,
    @Query("t") token: string | undefined,
    @CurrentUser() user: AccessUser | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.stream(companyId, attachmentId, token, user, response, "thumbnail", false);
  }

  @Get(":attachmentId/raw")
  @Public()
  raw(
    @Param("companyId") companyId: string,
    @Param("attachmentId") attachmentId: string,
    @Query("t") token: string | undefined,
    @Query("download") download: string | undefined,
    @CurrentUser() user: AccessUser | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.stream(companyId, attachmentId, token, user, response, "file", download === "1");
  }

  private async stream(
    companyId: string,
    attachmentId: string,
    token: string | undefined,
    user: AccessUser | undefined,
    response: Response,
    variant: "file" | "thumbnail",
    forceDownload: boolean,
  ) {
    const found = await this.service.open(companyId, attachmentId, token, user, variant);
    const inline = !forceDownload && INLINE_TYPES.test(found.mimeType);
    // The bytes behind an id never change, so the browser can keep them for a
    // year. This is what makes a second visit to the record instant.
    response.setHeader("Cache-Control", "private, max-age=31536000, immutable");
    response.setHeader("Content-Type", found.mimeType);
    if (found.size !== undefined) response.setHeader("Content-Length", String(found.size));
    response.setHeader(
      "Content-Disposition",
      `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(found.filename)}`,
    );
    // Stops a download being rendered as a page if the type sniffs wrong.
    response.setHeader("X-Content-Type-Options", "nosniff");
    return new StreamableFile(found.stream);
  }

  @Delete(":attachmentId")
  remove(
    @Param("companyId") companyId: string,
    @Param("attachmentId") attachmentId: string,
    @CurrentUser() user: AccessUser,
  ) {
    return this.service.remove(companyId, attachmentId, user);
  }
}

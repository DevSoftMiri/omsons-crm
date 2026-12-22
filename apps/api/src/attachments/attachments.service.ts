import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { extname } from "node:path";
import { PrismaService } from "../prisma/prisma.service";
import { CompanyActivityService } from "../company-activity/company-activity.service";
import { canAccessOwner, type AccessUser } from "../common/access-scope";
import { AttachmentStorageService } from "./attachment-storage.service";

export const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024;

// Files a browser will happily execute or that Windows will run on a
// double-click. Blocking by extension is crude but it is what the mail
// controller already does, and it keeps the two consistent.
const BLOCKED_EXTENSIONS = /\.(exe|bat|cmd|com|scr|pif|msi|vbs|vbe|ps1|jar|lnk|hta|cpl|reg)$/i;

const VIEW_TOKEN_TTL = "6h";
const VIEW_PURPOSE = "attachment-view";

export type UploadedFile = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

@Injectable()
export class AttachmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: AttachmentStorageService,
    private readonly activity: CompanyActivityService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Same rule the rest of the account screens use: you can see a company you
   * own, one owned by somebody below you, or one you created. A company the
   * caller cannot see is reported as missing rather than forbidden, so the
   * endpoint does not confirm that an id exists.
   */
  private async company(companyId: string, user: AccessUser) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { id: true, name: true, ownerId: true, createdById: true },
    });
    if (!company || (!canAccessOwner(user, company.ownerId) && company.createdById !== user.sub)) {
      throw new NotFoundException("Company not found");
    }
    return company;
  }

  /**
   * A short-lived token that stands in for the session on <img> and <iframe>
   * requests, which cannot carry an Authorization header. It names one
   * attachment, so it cannot be replayed against another file.
   */
  private signViewToken(attachmentId: string) {
    return this.jwt.sign(
      { aid: attachmentId, purpose: VIEW_PURPOSE },
      { secret: this.config.get<string>("JWT_ACCESS_SECRET"), expiresIn: VIEW_TOKEN_TTL },
    );
  }

  private verifyViewToken(token: string, attachmentId: string) {
    try {
      const payload = this.jwt.verify<{ aid?: string; purpose?: string }>(token, {
        secret: this.config.get<string>("JWT_ACCESS_SECRET"),
      });
      return payload.purpose === VIEW_PURPOSE && payload.aid === attachmentId;
    } catch {
      return false;
    }
  }

  private shape(row: {
    id: string;
    filename: string;
    mimeType: string;
    size: number;
    thumbnailKey: string | null;
    createdAt: Date;
    uploadedBy: { id: string; name: string | null } | null;
  }) {
    const token = this.signViewToken(row.id);
    return {
      id: row.id,
      filename: row.filename,
      mimeType: row.mimeType,
      size: row.size,
      createdAt: row.createdAt,
      uploadedBy: row.uploadedBy,
      hasThumbnail: Boolean(row.thumbnailKey),
      viewToken: token,
    };
  }

  private static readonly select = {
    id: true,
    filename: true,
    mimeType: true,
    size: true,
    thumbnailKey: true,
    createdAt: true,
    uploadedBy: { select: { id: true, name: true } },
  } as const;

  async list(companyId: string, user: AccessUser) {
    await this.company(companyId, user);
    const rows = await this.prisma.companyAttachment.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
      select: AttachmentsService.select,
    });
    return rows.map((row) => this.shape(row));
  }

  async upload(
    companyId: string,
    file: UploadedFile | undefined,
    thumbnail: UploadedFile | undefined,
    user: AccessUser,
  ) {
    if (!file) throw new BadRequestException("No file was uploaded");
    if (file.size > MAX_ATTACHMENT_BYTES) {
      throw new BadRequestException(
        `${file.originalname} is larger than the ${Math.round(MAX_ATTACHMENT_BYTES / (1024 * 1024))} MB limit`,
      );
    }
    if (BLOCKED_EXTENSIONS.test(file.originalname)) {
      throw new BadRequestException(`${file.originalname} is a file type that cannot be uploaded`);
    }
    const company = await this.company(companyId, user);

    const storageKey = this.storage.keyFor(companyId, extname(file.originalname));
    await this.storage.write(storageKey, file.buffer);

    let thumbnailKey: string | null = null;
    // The thumbnail is rendered in the browser, so it is only trusted as far
    // as being a small image; anything else is dropped and the card falls back
    // to a file-type icon.
    if (thumbnail && thumbnail.size > 0 && thumbnail.size <= 512 * 1024 && thumbnail.mimetype.startsWith("image/")) {
      thumbnailKey = this.storage.keyFor(companyId, ".jpg");
      await this.storage.write(thumbnailKey, thumbnail.buffer);
    }

    const created = await this.prisma.companyAttachment.create({
      data: {
        companyId,
        filename: file.originalname.slice(0, 255),
        mimeType: file.mimetype || "application/octet-stream",
        size: file.size,
        storageKey,
        thumbnailKey,
        uploadedById: user.sub,
      },
      select: AttachmentsService.select,
    });

    await this.activity.record(this.prisma, {
      companyId: company.id,
      actorId: user.sub,
      eventType: "FILE_UPLOADED",
      action: "uploaded",
      sourceType: "FILE",
      sourceId: created.id,
      sourceLabel: created.filename,
      dedupeKey: `attachment:${created.id}:created`,
      afterValues: { filename: created.filename, size: created.size, mimeType: created.mimeType },
    });

    return this.shape(created);
  }

  /**
   * Resolves a file for streaming. Either a signed view token or a logged-in
   * caller who can see the company will do — the token path exists so an
   * <img> tag can load a preview.
   */
  async open(companyId: string, attachmentId: string, token: string | undefined, user: AccessUser | undefined, variant: "file" | "thumbnail") {
    // Authorise before touching the database, so an unauthenticated caller
    // cannot use the 404-vs-401 difference to learn which attachment ids exist.
    if (token) {
      if (!this.verifyViewToken(token, attachmentId)) throw new UnauthorizedException("This preview link has expired");
    } else if (user?.sub) {
      await this.company(companyId, user);
    } else {
      throw new UnauthorizedException("Authentication required");
    }

    const row = await this.prisma.companyAttachment.findFirst({
      where: { id: attachmentId, companyId },
      select: { id: true, filename: true, mimeType: true, size: true, storageKey: true, thumbnailKey: true },
    });
    if (!row) throw new NotFoundException("Attachment not found");

    const key = variant === "thumbnail" ? row.thumbnailKey : row.storageKey;
    if (!key || !(await this.storage.exists(key))) throw new NotFoundException("Attachment file is missing");

    return {
      stream: this.storage.read(key),
      filename: row.filename,
      mimeType: variant === "thumbnail" ? "image/jpeg" : row.mimeType,
      size: variant === "thumbnail" ? undefined : row.size,
    };
  }

  async remove(companyId: string, attachmentId: string, user: AccessUser) {
    const company = await this.company(companyId, user);
    const row = await this.prisma.companyAttachment.findFirst({
      where: { id: attachmentId, companyId },
      select: { id: true, filename: true, storageKey: true, thumbnailKey: true },
    });
    if (!row) throw new NotFoundException("Attachment not found");

    await this.prisma.companyAttachment.delete({ where: { id: row.id } });
    await this.storage.remove(row.storageKey);
    await this.storage.remove(row.thumbnailKey);

    await this.activity.record(this.prisma, {
      companyId: company.id,
      actorId: user.sub,
      eventType: "FILE_DELETED",
      action: "deleted",
      sourceType: "FILE",
      sourceId: row.id,
      sourceLabel: row.filename,
      dedupeKey: `attachment:${row.id}:deleted`,
      beforeValues: { filename: row.filename },
    });

    return { ok: true };
  }
}

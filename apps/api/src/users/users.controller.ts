import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import type { Response } from "express";
import { QueryDto } from "../common/dto/query.dto";
import {
  AdminCreateUserDto,
  AdminResetPasswordDto,
  CreateUserDto,
} from "./users.dto";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UsersService } from "./users.service";
import { AttachmentStorageService } from "../attachments/attachment-storage.service";

@Controller("users")
export class UsersController {
  constructor(
    private readonly users: UsersService,
    private readonly storage: AttachmentStorageService,
  ) {}

  private requireAdmin(user: { roles?: string[] }) {
    if (!user.roles?.some((role) => role.toLowerCase() === "admin"))
      throw new ForbiddenException("Admin access required");
  }

  @Get("admin")
  @UseGuards(JwtAuthGuard)
  adminList(@CurrentUser() user: { roles?: string[] }) {
    this.requireAdmin(user);
    return this.users.adminList();
  }

  @Post("admin")
  @UseGuards(JwtAuthGuard)
  adminCreate(
    @Body() dto: AdminCreateUserDto,
    @CurrentUser() user: { roles?: string[] },
  ) {
    this.requireAdmin(user);
    return this.users.adminCreate(dto);
  }

  @Post("admin/profile-image")
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 5 * 1024 * 1024 } }))
  uploadProfile(
    @UploadedFile() file: { originalname: string; mimetype: string; size: number; buffer: Buffer } | undefined,
    @CurrentUser() user: { sub: string; roles?: string[] },
  ) {
    this.requireAdmin(user);
    return this.users.uploadAdminImage(user.sub, "profile", file);
  }

  @Post("admin/signature-image")
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 5 * 1024 * 1024 } }))
  uploadSignature(
    @UploadedFile() file: { originalname: string; mimetype: string; size: number; buffer: Buffer } | undefined,
    @CurrentUser() user: { sub: string; roles?: string[] },
  ) {
    this.requireAdmin(user);
    return this.users.uploadAdminImage(user.sub, "signature", file);
  }

  // Live signature/profile images are per-user assets: keeping them public let
  // anyone enumerate admin signatures by id. The approved-document snapshot is
  // served separately by sales-documents/:id/approval-signature for printing.
  @Get("admin/:id/profile-image")
  @UseGuards(JwtAuthGuard)
  async profileImage(@Param("id") id: string, @Res() response: Response) {
    const image = await this.users.adminImage(id, "profile");
    // openRead before any header is set: a row whose file is gone must come
    // back as a 404, not as a half-sent image that tears down the process.
    const stream = await this.storage.openRead(image.key);
    response.setHeader("Content-Type", image.mime);
    // If the file vanishes mid-read, end the response instead of leaving the
    // request hanging until the browser gives up.
    stream.on("error", () => response.destroy());
    stream.pipe(response);
  }

  // Live signature/profile images are per-user assets: keeping them public let
  // anyone enumerate admin signatures by id. The approved-document snapshot is
  // served separately by sales-documents/:id/approval-signature for printing.
  @Get("admin/:id/signature-image")
  @UseGuards(JwtAuthGuard)
  async signatureImage(@Param("id") id: string, @Res() response: Response) {
    const image = await this.users.adminImage(id, "signature");
    // openRead before any header is set: a row whose file is gone must come
    // back as a 404, not as a half-sent image that tears down the process.
    const stream = await this.storage.openRead(image.key);
    response.setHeader("Content-Type", image.mime);
    // If the file vanishes mid-read, end the response instead of leaving the
    // request hanging until the browser gives up.
    stream.on("error", () => response.destroy());
    stream.pipe(response);
  }

  @Patch("admin/:id")
  @UseGuards(JwtAuthGuard)
  adminUpdate(
    @Param("id") id: string,
    @Body() dto: Partial<AdminCreateUserDto>,
    @CurrentUser() user: { roles?: string[] },
  ) {
    this.requireAdmin(user);
    return this.users.adminUpdate(id, dto);
  }

  @Post("admin/:id/status")
  @UseGuards(JwtAuthGuard)
  adminStatus(
    @Param("id") id: string,
    @Body() body: { isActive: boolean },
    @CurrentUser() user: { roles?: string[] },
  ) {
    this.requireAdmin(user);
    return this.users.adminUpdate(id, { isActive: body.isActive });
  }

  @Post("admin/:id/reset-password")
  @UseGuards(JwtAuthGuard)
  adminResetPassword(
    @Param("id") id: string,
    @Body() dto: AdminResetPasswordDto,
    @CurrentUser() user: { roles?: string[] },
  ) {
    this.requireAdmin(user);
    return this.users.resetPassword(id, dto.password);
  }

  @Get()
  list(@Query() query: QueryDto) {
    return this.users.list(query);
  }

  @Get("assignable")
  @UseGuards(JwtAuthGuard)
  assignable(@CurrentUser() user: { sub: string; roles?: string[] }) {
    return this.users.assignable(user.sub, user.roles);
  }

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.users.findOne(id);
  }
}

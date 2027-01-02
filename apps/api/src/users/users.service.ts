import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { QueryDto } from "../common/dto/query.dto";
import { PrismaService } from "../prisma/prisma.service";
import { AttachmentStorageService } from "../attachments/attachment-storage.service";
import * as bcrypt from "bcrypt";
import * as crypto from "crypto";
import { extname } from "node:path";

const ALLOWED_IMAGE_MIMES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
];

export type UserRecord = {
  id: string;
  email: string;
  name: string;
  roles: string[];
  designation?: string;
};

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: AttachmentStorageService,
  ) {}
  async uploadAdminImage(
    userId: string,
    kind: "profile" | "signature",
    file: { originalname: string; mimetype: string; size: number; buffer: Buffer } | undefined,
  ) {
    if (!file) throw new BadRequestException("No image was uploaded");
    // Restricted to raster formats on purpose. These files are streamed back from
    // the API origin, and an SVG can carry script, so accepting any "image/*" type
    // would turn a signature upload into stored XSS.
    if (!ALLOWED_IMAGE_MIMES.includes(file.mimetype.toLowerCase()))
      throw new BadRequestException(
        "Upload a PNG, JPEG or WebP image",
      );
    if (file.size > 5 * 1024 * 1024)
      throw new BadRequestException("Image must be 5 MB or smaller");
    const current =
      kind === "profile"
        ? await this.prisma.user.findUnique({
            where: { id: userId },
            select: { profileImageKey: true },
          })
        : await this.prisma.user.findUnique({
            where: { id: userId },
            select: { signatureImageKey: true },
          });
    if (!current) throw new NotFoundException("Admin user not found");
    const key = this.storage.keyFor(userId, extname(file.originalname));
    await this.storage.write(key, file.buffer);
    const oldKey =
      kind === "profile"
        ? (current as { profileImageKey: string | null }).profileImageKey
        : (current as { signatureImageKey: string | null }).signatureImageKey;
    await this.prisma.user.update({
      where: { id: userId },
      data:
        kind === "profile"
          ? { profileImageKey: key, profileImageMime: file.mimetype }
          : { signatureImageKey: key, signatureImageMime: file.mimetype },
    });
    await this.storage.remove(oldKey);
    return {
      profileImageUrl:
        kind === "profile"
          ? `/api/users/admin/${userId}/profile-image`
          : undefined,
      signatureImageUrl:
        kind === "signature"
          ? `/api/users/admin/${userId}/signature-image`
          : undefined,
    };
  }

  async adminImage(
    userId: string,
    kind: "profile" | "signature",
  ): Promise<{ key: string; mime: string }> {
    const user =
      kind === "profile"
        ? await this.prisma.user.findUnique({
            where: { id: userId },
            select: { profileImageKey: true, profileImageMime: true },
          })
        : await this.prisma.user.findUnique({
            where: { id: userId },
            select: { signatureImageKey: true, signatureImageMime: true },
          });
    if (!user) throw new NotFoundException("Admin user not found");
    const key =
      kind === "profile"
        ? (user as { profileImageKey: string | null }).profileImageKey
        : (user as { signatureImageKey: string | null }).signatureImageKey;
    if (!key) throw new NotFoundException("Image not uploaded");
    return {
      key,
      mime:
        (kind === "profile"
          ? (user as { profileImageMime: string | null }).profileImageMime
          : (user as { signatureImageMime: string | null }).signatureImageMime) ??
        "application/octet-stream",
    };
  }
  async list(query: QueryDto) {
    const users = await this.prisma.user.findMany({
      where: { isActive: true },
      select: {
        id: true,
        email: true,
        name: true,
        designation: true,
        managerId: true,
        roles: { select: { role: { select: { name: true } } } },
      },
      orderBy: { name: "asc" },
      take: query.limit,
      skip: ((query.page || 1) - 1) * (query.limit || 50),
    });
    const total = await this.prisma.user.count({ where: { isActive: true } });
    return {
      data: users.map((user) => ({
        id: user.id,
        email: user.email,
        name: user.name === "CRM Admin" ? "Omsons Admin" : user.name,
        designation: user.designation,
        managerId: user.managerId,
        roles: user.roles.map((item) => item.role.name),
      })),
      page: query.page,
      limit: query.limit,
      total,
    };
  }

  async assignable(userId: string, roles: string[] = []) {
    const users = await this.prisma.user.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        designation: true,
        managerId: true,
        roles: { select: { role: { select: { name: true } } } },
      },
    });
    // An admin can assign anything to anyone, themselves first. Other admins
    // used to be filtered out, which left a second admin unable to pick an
    // owner at all on records the first admin owned.
    if (roles.some((role) => role.trim().toLowerCase() === "admin"))
      return [
        users.find((user) => user.id === userId),
        ...users.filter((user) => user.id !== userId),
      ].filter(Boolean);
    const children = new Map<string, typeof users>();
    for (const user of users)
      if (user.managerId)
        children.set(user.managerId, [
          ...(children.get(user.managerId) ?? []),
          user,
        ]);
    const result: typeof users = [];
    const queue = [userId];
    while (queue.length) {
      const parent = queue.shift()!;
      const reports = children.get(parent) ?? [];
      result.push(...reports);
      queue.push(...reports.map((report) => report.id));
    }
    const self = users.find((user) => user.id === userId);
    return self ? [self, ...result] : result;
  }

  async findOne(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { roles: { include: { role: true } } },
    });
  }

  async create(dto: { email: string; name: string }) {
    const email = dto.email.trim().toLowerCase();
    return this.prisma.user.create({
      data: {
        email,
        name: dto.name.trim(),
        passwordHash: await bcrypt.hash(email, 12),
      },
    });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { roles: { include: { role: true } } },
    });
  }

  async adminList() {
    return this.prisma.user.findMany({
      orderBy: [{ designation: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        designation: true,
        isActive: true,
        managerId: true,
        manager: { select: { id: true, name: true, designation: true } },
        roles: { select: { role: { select: { name: true } } } },
      },
    });
  }

  private async roleFor(name: string) {
    return this.prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} hierarchy role` },
    });
  }

  private normalizeDesignation(value?: string | null) {
    const key = String(value ?? "Staff")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
    if (["sales manager", "sales manger", "sm"].includes(key)) return "SM";
    if (["area sales manager", "asm"].includes(key)) return "ASM";
    if (key === "rsm") return "RSM";
    if (key === "nsm") return "NSM";
    if (key === "dealer") return "Staff";
    if (key === "admin") return "Admin";
    return "Staff";
  }

  private async validateManager(
    designation: string | undefined,
    managerId: string | null | undefined,
    id?: string,
  ) {
    if (!managerId) return;
    const currentDesignation = this.normalizeDesignation(designation);
    if (currentDesignation === "Admin")
      throw new BadRequestException(
        "Admin users cannot report to another user",
      );
    if (managerId === id)
      throw new BadRequestException("A user cannot report to themselves");
    const manager = await this.prisma.user.findUnique({
      where: { id: managerId },
      select: { designation: true, isActive: true, managerId: true },
    });
    if (!manager) throw new BadRequestException("Reporting manager not found");
    if (!manager.isActive)
      throw new BadRequestException(
        "Inactive users cannot be reporting managers",
      );
    // Who each level may report to. Staff sits at the bottom of the ladder and
    // may hang off any level above it: an unrecognised designation normalises
    // to Staff, so leaving Staff unattachable left those users outside the
    // reporting tree, where nobody above could see their records.
    const allowed: Record<string, string[]> = {
      Admin: [],
      NSM: ["Admin"],
      RSM: ["NSM"],
      ASM: ["RSM"],
      SM: ["ASM", "RSM"],
      Staff: ["SM", "ASM", "RSM", "NSM", "Admin"],
    };
    if (
      !allowed[currentDesignation].includes(
        this.normalizeDesignation(manager.designation),
      )
    )
      throw new BadRequestException(
        `${currentDesignation} can only report to ${allowed[currentDesignation].join(" or ") || "no manager"}`,
      );
    const seen = new Set<string>();
    let cursor: string | null = managerId;
    while (cursor) {
      if (seen.has(cursor) || cursor === id)
        throw new BadRequestException(
          "Reporting hierarchy cannot contain a cycle",
        );
      seen.add(cursor);
      const next: { managerId: string | null } | null =
        await this.prisma.user.findUnique({
          where: { id: cursor },
          select: { managerId: true },
        });
      cursor = next?.managerId ?? null;
    }
  }

  async adminCreate(dto: any) {
    const designation = this.normalizeDesignation(dto.designation);
    await this.validateManager(designation, dto.managerId);
    const temporaryPassword = crypto.randomBytes(9).toString("base64url");
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.trim().toLowerCase(),
        name: dto.name.trim(),
        phone: dto.phone?.trim() || null,
        designation,
        managerId: dto.managerId || null,
        isActive: dto.isActive !== false,
        passwordHash: await bcrypt.hash(temporaryPassword, 12),
      },
    });
    const role = await this.roleFor(dto.role || designation);
    await this.prisma.userRole.create({
      data: { userId: user.id, roleId: role.id },
    });
    return { user: { ...user, passwordHash: undefined }, temporaryPassword };
  }

  async adminUpdate(id: string, dto: any) {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("User not found");
    const designation =
      dto.designation !== undefined
        ? this.normalizeDesignation(dto.designation)
        : this.normalizeDesignation(existing.designation);
    await this.validateManager(
      designation,
      dto.managerId ?? existing.managerId,
      id,
    );
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.email !== undefined
          ? { email: dto.email.trim().toLowerCase() }
          : {}),
        ...(dto.phone !== undefined
          ? { phone: dto.phone?.trim() || null }
          : {}),
        ...(dto.designation !== undefined ? { designation } : {}),
        ...(dto.managerId !== undefined
          ? { managerId: dto.managerId || null }
          : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
    if (dto.role || dto.designation) {
      const role = await this.roleFor(dto.role || designation || "Staff");
      // Replace the role instead of adding to it. Upserting alone left the
      // previous role row in place, so a user changed to or from Admin kept
      // both roles and the old permissions came along with the new ones.
      await this.prisma.$transaction([
        this.prisma.userRole.deleteMany({
          where: { userId: id, roleId: { not: role.id } },
        }),
        this.prisma.userRole.upsert({
          where: { userId_roleId: { userId: id, roleId: role.id } },
          update: {},
          create: { userId: id, roleId: role.id },
        }),
      ]);
    }
    return { ...user, passwordHash: undefined };
  }

  async resetPassword(id: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!user) throw new NotFoundException("User not found");
    if (password.trim() !== password)
      throw new BadRequestException("Password cannot start or end with spaces");
    await this.prisma.user.update({
      where: { id },
      data: {
        passwordHash: await bcrypt.hash(password, 12),
        refreshTokenHash: null,
      },
    });
    return { message: "Password updated successfully" };
  }
}

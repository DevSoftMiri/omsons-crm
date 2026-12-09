import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { UsersService } from "../users/users.service";
import { LoginDto } from "./dto/login.dto";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../prisma/prisma.service";
import type { Response } from "express";

@Injectable()
export class AuthService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly users: UsersService,
    private readonly prisma: PrismaService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.users.findByEmail(dto.email);
    if (
      !user ||
      !user.isActive ||
      !(await bcrypt.compare(dto.password, user.passwordHash))
    )
      throw new UnauthorizedException("Invalid credentials");
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string) {
    if (!refreshToken)
      throw new UnauthorizedException("Refresh token required");
    const payload = await this.jwt.verifyAsync<{
      sub: string;
      email: string;
      roles: string[];
    }>(refreshToken, {
      secret: this.config.get("JWT_REFRESH_SECRET"),
    });
    const user = await this.users.findOne(payload.sub);
    if (
      !user ||
      !user.isActive ||
      !user.refreshTokenHash ||
      !(await bcrypt.compare(refreshToken, user.refreshTokenHash))
    )
      throw new UnauthorizedException("Invalid refresh token");
    return this.issueTokens(user);
  }

  private async issueTokens(user: any) {
    const roles = user.roles.map((item: any) => item.role.name);
    const scopeIds = await this.getScopeIds(user.id, roles);
    const payload = { sub: user.id, email: user.email, roles, scopeIds };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.get("JWT_ACCESS_SECRET"),
      expiresIn: this.config.get("JWT_ACCESS_EXPIRES_IN", "24h"),
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: this.config.get("JWT_REFRESH_SECRET"),
      expiresIn: this.config.get("JWT_REFRESH_EXPIRES_IN", "24h"),
    });
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash: await bcrypt.hash(refreshToken, 12) },
    });
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        roles,
        designation: user.designation,
        scopeIds,
      },
    };
  }

  setCookies(response: Response, accessToken: string, refreshToken: string) {
    const secure = this.config.get("COOKIE_SECURE", "false") === "true";
    const sessionMaxAge = 24 * 60 * 60 * 1000;
    response.cookie("omsons_access_token", accessToken, {
      httpOnly: true,
      sameSite: secure ? "none" : "lax",
      secure,
      maxAge: sessionMaxAge,
      path: "/",
    });
    response.cookie("omsons_refresh_token", refreshToken, {
      httpOnly: true,
      sameSite: secure ? "none" : "lax",
      secure,
      maxAge: sessionMaxAge,
      path: "/",
    });
  }

  async logout(refreshToken?: string) {
    if (!refreshToken) return;
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string }>(
        refreshToken,
        { secret: this.config.get("JWT_REFRESH_SECRET") },
      );
      await this.prisma.user.update({
        where: { id: payload.sub },
        data: { refreshTokenHash: null },
      });
    } catch {
      /* already expired */
    }
  }

  async getCurrentUser(userId: string) {
    const user = await this.users.findOne(userId);
    if (!user || !user.isActive)
      throw new UnauthorizedException("Authentication required");
    const roles = user.roles.map((item: any) => item.role.name);
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      roles,
      designation: user.designation,
      scopeIds: await this.getScopeIds(user.id, roles),
    };
  }

  private async getScopeIds(userId: string, roles: string[]) {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        managerId: true,
        roles: { select: { role: { select: { name: true } } } },
      },
    });
    const children = new Map<string, string[]>();
    if (roles.some((role) => role.toLowerCase() === "admin"))
      return users
        .filter(
          (user) =>
            user.id !== userId &&
            !user.roles.some(
              (item) => item.role.name.toLowerCase() === "admin",
            ),
        )
        .map((user) => user.id);
    for (const item of users)
      if (item.managerId)
        children.set(item.managerId, [
          ...(children.get(item.managerId) ?? []),
          item.id,
        ]);
    const result: string[] = [];
    const queue = [...(children.get(userId) ?? [])];
    while (queue.length) {
      const id = queue.shift()!;
      result.push(id);
      queue.push(...(children.get(id) ?? []));
    }
    return result;
  }
}

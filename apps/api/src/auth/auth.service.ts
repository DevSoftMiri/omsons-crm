import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { UsersService } from "../users/users.service";
import { LoginDto } from "./dto/login.dto";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../prisma/prisma.service";
import type { Response } from "express";
import { isAdminDirectoryUser } from "../common/access-scope";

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

  /**
   * Role names for a user. An account whose designation is "Admin" but which
   * has no Admin role row still counts as an admin — the request guard already
   * treats it that way, and leaving it out here made the web app hide admin
   * controls (owner pickers included) from a perfectly valid admin.
   */
  private roleNames(user: any): string[] {
    const roles: string[] = (user.roles ?? []).map((item: any) => item.role.name);
    if (
      String(user.designation ?? "").trim().toLowerCase() === "admin" &&
      !roles.some((role) => role.trim().toLowerCase() === "admin")
    )
      roles.push("Admin");
    return roles;
  }

  private async issueTokens(user: any) {
    const roles = this.roleNames(user);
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

  // A cookie that outlives the token inside it is worse than no cookie: the web
  // middleware sees a session that the API then rejects, which used to leave the
  // browser bouncing between "/" and "/dashboard". Expire each cookie exactly
  // when its own token does.
  private cookieMaxAge(token: string, fallbackMs: number) {
    const expiry = this.jwt.decode<{ exp?: number }>(token)?.exp;
    if (!expiry) return fallbackMs;
    const remaining = expiry * 1000 - Date.now();
    return remaining > 0 ? remaining : 0;
  }

  setCookies(response: Response, accessToken: string, refreshToken: string) {
    const secure = this.config.get("COOKIE_SECURE", "false") === "true";
    const fallbackMaxAge = 12 * 60 * 60 * 1000;
    const options = {
      httpOnly: true,
      sameSite: (secure ? "none" : "lax") as "none" | "lax",
      secure,
      path: "/",
    };
    response.cookie("omsons_access_token", accessToken, {
      ...options,
      maxAge: this.cookieMaxAge(accessToken, fallbackMaxAge),
    });
    response.cookie("omsons_refresh_token", refreshToken, {
      ...options,
      maxAge: this.cookieMaxAge(refreshToken, fallbackMaxAge),
    });
  }

  // Clearing has to repeat the attributes the cookies were written with, or the
  // browser keeps the originals and the stale session survives the logout.
  clearCookies(response: Response) {
    const secure = this.config.get("COOKIE_SECURE", "false") === "true";
    const options = {
      httpOnly: true,
      sameSite: (secure ? "none" : "lax") as "none" | "lax",
      secure,
      path: "/",
    };
    response.clearCookie("omsons_access_token", options);
    response.clearCookie("omsons_refresh_token", options);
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
    const roles = this.roleNames(user);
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
        email: true,
        designation: true,
        managerId: true,
        roles: { select: { role: { select: { name: true } } } },
      },
    });
    const children = new Map<string, string[]>();
    // An admin is scoped to every non-admin in the directory. Other admins are
    // left out on purpose: admins do not see each other's records, while each
    // still reaches the whole organisation beneath them.
    if (roles.some((role) => role.trim().toLowerCase() === "admin"))
      return users
        .filter((user) => user.id !== userId && !isAdminDirectoryUser(user))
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

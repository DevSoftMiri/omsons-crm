import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";
import { PrismaService } from "../../prisma/prisma.service";
import { isAdminDirectoryUser, isMasterAdmin } from "../access-scope";

type GuardUser = {
  id: string;
  managerId: string | null;
  designation: string | null;
  roles: { role: { name: string } }[];
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  // This guard runs on every authenticated request. Refetching the whole User
  // table (with role joins) each time was adding a full extra DB round trip to
  // every single API call. Role/manager hierarchy changes rarely, so cache it
  // for a short window and share it across all requests instead.
  private static usersCache: { users: GuardUser[]; expiresAt: number } | null = null;
  private static readonly USERS_CACHE_TTL_MS = 30_000;
  private static inFlight: Promise<GuardUser[]> | null = null;

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  private async getUsers(): Promise<GuardUser[]> {
    const cached = JwtAuthGuard.usersCache;
    if (cached && cached.expiresAt > Date.now()) return cached.users;
    if (JwtAuthGuard.inFlight) return JwtAuthGuard.inFlight;
    const request = this.prisma.user
      .findMany({
        select: {
          id: true,
          managerId: true,
          designation: true,
          roles: { select: { role: { select: { name: true } } } },
        },
      })
      .then((users) => {
        JwtAuthGuard.usersCache = { users, expiresAt: Date.now() + JwtAuthGuard.USERS_CACHE_TTL_MS };
        return users;
      })
      .finally(() => {
        if (JwtAuthGuard.inFlight === request) JwtAuthGuard.inFlight = null;
      });
    JwtAuthGuard.inFlight = request;
    return request;
  }

  async canActivate(context: ExecutionContext) {
    if (
      this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
        context.getHandler(),
        context.getClass(),
      ])
    )
      return true;
    const request = context.switchToHttp().getRequest<{
      headers: { authorization?: string };
      cookies?: Record<string, string>;
      user?: {
        sub: string;
        email: string;
        roles: string[];
        scopeIds?: string[];
      };
    }>();
    const token =
      request.headers.authorization?.replace(/^Bearer\s+/i, "") ||
      request.cookies?.omsons_access_token;
    if (!token) throw new UnauthorizedException("Authentication required");
    try {
      const payload = await this.jwt.verifyAsync<{
        sub: string;
        email: string;
        roles: string[];
      }>(token, { secret: this.config.get("JWT_ACCESS_SECRET") });
      const users = await this.getUsers();
      const children = new Map<string, string[]>();
      for (const item of users)
        if (item.managerId)
          children.set(item.managerId, [
            ...(children.get(item.managerId) ?? []),
            item.id,
          ]);
      const currentUser = users.find((user) => user.id === payload.sub);
      // Resolve role membership from the database on each request. Tokens can
      // outlive role changes, which previously made admins behave differently.
      const databaseRoles =
        currentUser?.roles.map((item) => item.role.name) ?? [];
      // Some seeded accounts carry their Admin claim in the token before a
      // role join exists. Preserve that claim when the database has no role
      // rows, while preferring database roles whenever they are present.
      const roles = databaseRoles.length
        ? databaseRoles
        : (payload.roles ?? []);
      if (
        currentUser?.designation?.trim().toLowerCase() === "admin" &&
        !roles.some((role) => role.trim().toLowerCase() === "admin")
      ) {
        roles.push("Admin");
      }
      const isAdmin =
        roles.some((role) => role.trim().toLowerCase() === "admin") ||
        currentUser?.designation?.trim().toLowerCase() === "admin";
      // Every admin gets the whole directory in scope, not just the seeded
      // admin@omsons.com account. Excluding other admins from each other's
      // scope stopped a second admin from opening, saving or creating against
      // any record the first admin owned.
      const masterAdmin =
        isAdmin ||
        isMasterAdmin({
          sub: payload.sub,
          email: payload.email,
          roles,
        });
      // An admin reaches every non-admin in the directory, and no other admin:
      // one admin's own records stay private to them. Everyone else starts
      // empty and collects their reporting line below.
      const scopeIds: string[] = masterAdmin
        ? users
            .filter(
              (user) =>
                user.id !== payload.sub && !isAdminDirectoryUser(user),
            )
            .map((user) => user.id)
        : [];
      const queue = isAdmin ? [] : [...(children.get(payload.sub) ?? [])];
      while (queue.length) {
        const id = queue.shift()!;
        scopeIds.push(id);
        queue.push(...(children.get(id) ?? []));
      }
      request.user = { ...payload, roles, scopeIds };
      return true;
    } catch {
      throw new UnauthorizedException("Invalid or expired access token");
    }
  }
}

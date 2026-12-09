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

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext) {
    if (
      this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
        context.getHandler(),
        context.getClass(),
      ])
    )
      return true;
    const request = context
      .switchToHttp()
      .getRequest<{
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
      const users = await this.prisma.user.findMany({
        select: {
          id: true,
          managerId: true,
          roles: { select: { role: { select: { name: true } } } },
        },
      });
      const children = new Map<string, string[]>();
      for (const item of users)
        if (item.managerId)
          children.set(item.managerId, [
            ...(children.get(item.managerId) ?? []),
            item.id,
          ]);
      const isAdmin = payload.roles?.some(
        (role) => role.toLowerCase() === "admin",
      );
      const scopeIds: string[] = isAdmin
        ? users
            .filter(
              (user) =>
                user.id !== payload.sub &&
                !user.roles.some(
                  (item) => item.role.name.toLowerCase() === "admin",
                ),
            )
            .map((user) => user.id)
        : [];
      const queue = isAdmin ? [] : [...(children.get(payload.sub) ?? [])];
      while (queue.length) {
        const id = queue.shift()!;
        scopeIds.push(id);
        queue.push(...(children.get(id) ?? []));
      }
      request.user = { ...payload, scopeIds };
      return true;
    } catch {
      throw new UnauthorizedException("Invalid or expired access token");
    }
  }
}

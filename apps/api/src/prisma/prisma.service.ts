import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

// Supabase's session-mode pooler caps the whole project at a fixed number of
// clients (pool_size: 15). A burst of parallel queries — the account board and
// the company list both load at once on the first paint of /companies — can hit
// that ceiling while connections from a previous page or a restarted process
// are still being reclaimed, which is why the failure only shows on the first
// load and goes away on refresh. These errors are transient by nature, so the
// query is retried with a short backoff instead of being surfaced to the user.
const TRANSIENT_PATTERNS = [
  "max clients reached",
  "emaxconnsession",
  "emaxconn",
  "too many connections",
  "connection pool timeout",
  "timed out fetching a new connection",
  "server has closed the connection",
  "can't reach database server",
  "connection closed",
  "connection reset by peer",
];
const TRANSIENT_CODES = new Set(["P1001", "P1002", "P1008", "P1017", "P2024"]);
const RETRY_DELAYS_MS = [120, 350, 800];

const isTransientConnectionError = (error: unknown) => {
  const code = (error as { code?: unknown })?.code;
  if (typeof code === "string" && TRANSIENT_CODES.has(code)) return true;
  const message = (error as { message?: unknown })?.message;
  if (typeof message !== "string") return false;
  const haystack = message.toLowerCase();
  return TRANSIENT_PATTERNS.some((pattern) => haystack.includes(pattern));
};

const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super();
    this.$use(async (params, next) => {
      // A query inside an interactive transaction cannot be replayed on its
      // own: the surrounding transaction is already aborted. Let it bubble up
      // so the caller's own transaction retry (if any) handles it.
      if (params.runInTransaction) return next(params);
      let lastError: unknown;
      for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
        try {
          return await next(params);
        } catch (error) {
          if (!isTransientConnectionError(error)) throw error;
          lastError = error;
          if (attempt === RETRY_DELAYS_MS.length) break;
          this.logger.warn(
            `Transient database connection error on ${params.model ?? "raw"}.${params.action}; retrying (${attempt + 1}/${RETRY_DELAYS_MS.length})`,
          );
          await delay(RETRY_DELAYS_MS[attempt]);
        }
      }
      throw lastError;
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

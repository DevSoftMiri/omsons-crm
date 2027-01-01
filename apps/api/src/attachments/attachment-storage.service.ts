import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createReadStream, type ReadStream } from "node:fs";
import { copyFile, mkdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { randomUUID } from "node:crypto";

/**
 * Attachment bytes on the API's own disk.
 *
 * Postgres was the other option and was rejected: the account list, the
 * overview and the activity feed all read from tables next to this one, and a
 * few hundred 10 MB drawings in a bytea column make every one of those queries
 * pay for pages it never looks at. Supabase also bills database size, while a
 * mounted volume is effectively free.
 *
 * FILE_STORAGE_DIR must point at a path that survives a restart. Under Docker
 * that means a named volume (docker-compose.aws.yml mounts one at
 * /data/attachments); without it a redeploy wipes every uploaded file.
 */
@Injectable()
export class AttachmentStorageService {
  private readonly logger = new Logger(AttachmentStorageService.name);
  readonly root: string;

  constructor(config: ConfigService) {
    this.root = resolve(
      config.get<string>("FILE_STORAGE_DIR") ?? join(process.cwd(), "storage", "attachments"),
    );
  }

  /**
   * Builds the on-disk key for a new file. The name is a random UUID and the
   * original filename is kept only in the database row, so a caller cannot
   * steer the write with "../" or a reserved Windows name, and two people
   * uploading "quote.pdf" never collide.
   */
  keyFor(companyId: string, extension: string) {
    const safeExtension = /^\.[a-z0-9]{1,10}$/i.test(extension) ? extension.toLowerCase() : "";
    const safeCompany = companyId.replace(/[^a-zA-Z0-9_-]/g, "");
    return `${safeCompany}/${randomUUID()}${safeExtension}`;
  }

  /** Resolves a stored key back to an absolute path, refusing anything that escapes the root. */
  private pathFor(key: string) {
    const absolute = resolve(this.root, key);
    if (absolute !== this.root && !absolute.startsWith(this.root + sep)) {
      throw new Error("Attachment path escapes the storage root");
    }
    return absolute;
  }

  async write(key: string, data: Buffer) {
    const target = this.pathFor(key);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, data);
  }

  async copy(sourceKey: string, targetKey: string) {
    const source = this.pathFor(sourceKey);
    const target = this.pathFor(targetKey);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(source, target);
  }

  async exists(key: string) {
    try {
      const info = await stat(this.pathFor(key));
      return info.isFile();
    } catch {
      return false;
    }
  }

  /**
   * A read stream for a stored key.
   *
   * The error handler is not optional: an unhandled "error" event on a stream
   * is rethrown by Node and takes the whole API process down, so a single row
   * pointing at a file that is no longer on disk used to kill the server. With
   * a listener attached the request fails on its own and the process lives.
   */
  read(key: string): ReadStream {
    const stream = createReadStream(this.pathFor(key));
    stream.on("error", (error) => {
      this.logger.warn(`Could not read attachment file ${key}: ${(error as Error).message}`);
      stream.destroy();
    });
    return stream;
  }

  /**
   * Same, but checks the file is really there first, so a caller gets a clean
   * 404 instead of a half-written response that dies mid-stream.
   */
  async openRead(key: string): Promise<ReadStream> {
    if (!(await this.exists(key))) {
      throw new NotFoundException("File is missing from storage");
    }
    return this.read(key);
  }

  /** Best effort: a missing file must not block deleting the row that points at it. */
  async remove(key: string | null | undefined) {
    if (!key) return;
    try {
      await rm(this.pathFor(key), { force: true });
    } catch (error) {
      this.logger.warn(`Could not delete attachment file ${key}: ${(error as Error).message}`);
    }
  }
}

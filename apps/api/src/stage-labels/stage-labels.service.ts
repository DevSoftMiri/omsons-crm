import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AccessUser } from "../common/access-scope";

const MAX_LABEL_LENGTH = 40;

@Injectable()
export class StageLabelsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Every heading this person has renamed, as stageId -> label. */
  async list(user: AccessUser) {
    const rows = await this.prisma.stageLabel.findMany({
      where: { userId: user.sub },
      select: { stageId: true, label: true },
    });
    return Object.fromEntries(rows.map((row) => [row.stageId, row.label]));
  }

  /**
   * Renames a heading for this person only. An empty label, or one equal to the
   * stage's real name, clears the override instead of storing a duplicate.
   */
  async rename(stageId: string, body: Record<string, unknown>, user: AccessUser) {
    const stage = await this.prisma.pipelineStage.findUnique({ where: { id: stageId }, select: { id: true, name: true } });
    if (!stage) throw new NotFoundException("Stage not found");
    const label = String(body.label ?? "").trim().replace(/\s+/g, " ");
    if (label.length > MAX_LABEL_LENGTH) throw new BadRequestException(`A board name can be at most ${MAX_LABEL_LENGTH} characters`);
    if (!label || label === stage.name) {
      await this.prisma.stageLabel.deleteMany({ where: { userId: user.sub, stageId } });
      return { stageId, label: stage.name, custom: false };
    }
    await this.prisma.stageLabel.upsert({
      where: { userId_stageId: { userId: user.sub, stageId } },
      create: { userId: user.sub, stageId, label },
      update: { label },
    });
    return { stageId, label, custom: true };
  }

  async reset(user: AccessUser) {
    await this.prisma.stageLabel.deleteMany({ where: { userId: user.sub } });
    return { reset: true };
  }
}

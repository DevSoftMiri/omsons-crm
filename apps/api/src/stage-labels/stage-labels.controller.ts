import { Body, Controller, Delete, Get, Param, Patch } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { AccessUser } from "../common/access-scope";
import { StageLabelsService } from "./stage-labels.service";

@Controller("stage-labels")
export class StageLabelsController {
  constructor(private readonly service: StageLabelsService) {}
  @Get() list(@CurrentUser() user: AccessUser) { return this.service.list(user); }
  @Patch(":stageId") rename(@Param("stageId") stageId: string, @Body() body: Record<string, unknown>, @CurrentUser() user: AccessUser) { return this.service.rename(stageId, body, user); }
  @Delete() reset(@CurrentUser() user: AccessUser) { return this.service.reset(user); }
}

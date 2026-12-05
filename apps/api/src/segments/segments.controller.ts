import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { SegmentsService } from "./segments.service";
import { CurrentUser } from "../common/decorators/current-user.decorator";

@Controller("segments")
export class SegmentsController {
  constructor(private readonly service: SegmentsService) {}
  @Get() list(@Query() query: { search?: string; objectType?: string; includeDeleted?: string }, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.list(query, user); }
  @Post() create(@Body() body: { name: string; description?: string; objectType: "COMPANY" | "CONTACT" | "DEAL"; filters?: unknown }, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.create(body, user); }
  @Get(":id") get(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.get(id, user); }
  @Patch(":id") update(@Param("id") id: string, @Body() body: Partial<{ name: string; description: string; objectType: "COMPANY" | "CONTACT" | "DEAL"; filters: unknown }>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.update(id, body, user); }
  @Delete(":id") remove(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.remove(id, user); }
  @Get(":id/members") members(@Param("id") id: string, @Query("limit") limit: string | undefined, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.members(id, Number(limit) || 100, user); }
  @Get(":id/count") count(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.count(id, user); }
}

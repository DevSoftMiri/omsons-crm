import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { DealsService } from "./deals.service";
import { CurrentUser } from "../common/decorators/current-user.decorator";

@Controller("deals")
export class DealsController {
  constructor(private readonly deals: DealsService) {}

  @Get()
  list(@Query() query: Record<string, string>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.deals.list(query, user); }
  @Post()
  create(@Body() body: Record<string, unknown>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.deals.create(body, user); }
  @Patch(":id")
  update(@Param("id") id: string, @Body() body: Record<string, unknown>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.deals.update(id, body, user); }
  @Delete(":id")
  remove(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.deals.remove(id, user); }
}

import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { CallsService } from "./calls.service";

@Controller("calls")
export class CallsController {
  constructor(private readonly calls: CallsService) {}
  @Get() list(@Query("companyId") companyId: string, @CurrentUser() user: { sub: string; roles: string[]; scopeIds?: string[] }) { return this.calls.list(companyId, user); }
  @Post() create(@Body() body: Record<string, unknown>, @CurrentUser() user: { sub: string; roles: string[]; scopeIds?: string[]; email?: string }) { return this.calls.create(body, user); }
}

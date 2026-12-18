import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { EmailsService } from "./emails.service";

@Controller("emails")
export class EmailsController {
  constructor(private readonly emails: EmailsService) {}
  @Get() list(@Query("companyId") companyId: string, @CurrentUser() user: { sub: string; roles: string[]; scopeIds?: string[] }) { return this.emails.list(companyId, user); }
  @Post() create(@Body() body: Record<string, unknown>, @CurrentUser() user: { sub: string; roles: string[]; scopeIds?: string[]; email?: string }) { return this.emails.create(body, user); }
}

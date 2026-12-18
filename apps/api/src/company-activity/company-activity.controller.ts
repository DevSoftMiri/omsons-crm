import { Controller, Get, Param, Query } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { CompanyActivityService } from "./company-activity.service";

@Controller("companies")
export class CompanyActivityController {
  constructor(private readonly service: CompanyActivityService) {}

  @Get(":id/activity-events")
  list(@Param("id") id: string, @Query() query: Record<string, string | undefined>, @CurrentUser() user: { sub: string; roles: string[]; scopeIds?: string[] }) {
    return this.service.list(id, query, user);
  }
}

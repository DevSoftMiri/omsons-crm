import { Controller, Get, Query } from "@nestjs/common";
import { IsIn, IsOptional, IsString } from "class-validator";
import { DashboardService } from "./dashboard.service";
import { CurrentUser } from "../common/decorators/current-user.decorator";

class DashboardQuery {
  @IsOptional() @IsIn(["current-month", "current-quarter", "current-year"]) period = "current-quarter";
  @IsOptional() @IsString() ownerId?: string;
  @IsOptional() @IsString() region?: string;
  @IsOptional() @IsString() pipeline?: string;
}

@Controller("dashboard")
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get("summary")
  summary(@Query() query: DashboardQuery, @CurrentUser() user: { sub: string; roles: string[] }) {
    return this.dashboard.summary(query, user);
  }
}

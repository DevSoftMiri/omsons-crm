import { Controller, Get, Query, Res } from "@nestjs/common";
import { Response } from "express";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { ReportsService } from "./reports.service";

@Controller("reports")
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}
  @Get("summary") summary(@Query() query: Record<string, string | undefined>, @CurrentUser() user: any) { return this.reports.report(query, user); }
  @Get("export") async export(@Query() query: Record<string, string | undefined>, @CurrentUser() user: any, @Res() response: Response) { const file = await this.reports.export(query, query.format ?? "csv", user); response.setHeader("Content-Type", file.mime); response.setHeader("Content-Disposition", `attachment; filename="${file.filename}"`); return response.send(file.body); }
}

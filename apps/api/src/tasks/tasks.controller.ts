import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { TasksService } from "./tasks.service";
import { CurrentUser } from "../common/decorators/current-user.decorator";

@Controller("tasks")
export class TasksController {
  constructor(private readonly service: TasksService) {}
  @Get() list(@Query("companyId") companyId: string | undefined, @Query("contactId") contactId: string | undefined, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.list(companyId, contactId, user); }
  @Get("reminders") reminders(@CurrentUser() user: { sub: string; roles: string[]; scopeIds?: string[] }) { return this.service.reminders(user); }
  @Post() create(@Body() body: Record<string, unknown>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.create(body, user); }
  @Patch(":id") update(@Param("id") id: string, @Body() body: Record<string, unknown>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.update(id, body, user); }
  @Delete(":id") remove(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.remove(id, user); }
}

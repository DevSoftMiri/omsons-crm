import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { MeetingsService } from "./meetings.service";
import { CurrentUser } from "../common/decorators/current-user.decorator";

@Controller("meetings")
export class MeetingsController {
  constructor(private readonly meetings: MeetingsService) {}

  @Get()
  list(@Query() query: Record<string, string>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.meetings.list(query, user); }

  @Get("reminders")
  reminders(@CurrentUser() user: { sub: string; roles: string[]; scopeIds?: string[] }) { return this.meetings.reminders(user); }

  @Post()
  create(@Body() body: Record<string, unknown>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.meetings.create(body, user); }

  @Post("import")
  import(@Body() body: { records?: Array<Record<string, unknown>> } | Array<Record<string, unknown>>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.meetings.importRecords(Array.isArray(body) ? body : body.records ?? [], user); }

  @Patch(":id")
  update(@Param("id") id: string, @Body() body: Record<string, unknown>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.meetings.update(id, body, user); }

  @Delete(":id")
  remove(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.meetings.remove(id, user); }

  @Post(":id/reminders/dismiss")
  dismissReminders(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[]; scopeIds?: string[] }) { return this.meetings.dismissReminders(id, user); }
}

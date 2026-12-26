import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { AccessUser } from "../common/access-scope";
import { NotesService } from "./notes.service";

@Controller("notes")
export class NotesController {
  constructor(private readonly notes: NotesService) {}
  @Get() list(@Query() query: Record<string, string>, @CurrentUser() user: AccessUser) { return this.notes.list(query, user); }
  @Post() create(@Body() body: Record<string, unknown>, @CurrentUser() user: AccessUser) { return this.notes.create(body, user); }
  @Patch(":id") update(@Param("id") id: string, @Body() body: Record<string, unknown>, @CurrentUser() user: AccessUser) { return this.notes.update(id, body, user); }
  @Get(":id") find(@Param("id") id: string, @CurrentUser() user: AccessUser) { return this.notes.find(id, user); }
}

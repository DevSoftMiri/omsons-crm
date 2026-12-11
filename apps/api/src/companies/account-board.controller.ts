import { Body, Controller, Get, Header, Param, Patch, Post, Query } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { AccessUser } from "../common/access-scope";
import { AccountBoardService } from "./account-board.service";
import { AccountBoardColumnDto, AccountBoardImportDto, AccountBoardMoveDto } from "./account-board.dto";

@Controller("account-board")
export class AccountBoardController {
  constructor(private readonly service: AccountBoardService) {}
  @Get() @Header("Cache-Control", "private, no-store") list(@CurrentUser() user: AccessUser, @Query("archived") archived?: string, @Query("scope") scope?: string) { return this.service.list(user, archived === "true", scope); }
  @Post("columns") create(@Body() body: AccountBoardColumnDto, @CurrentUser() user: AccessUser) { return this.service.create(body.name, user); }
  @Patch("columns/:id") rename(@Param("id") id: string, @Body() body: AccountBoardColumnDto, @CurrentUser() user: AccessUser) { return this.service.rename(id, body.name, user); }
  @Patch("placements/:companyId") move(@Param("companyId") companyId: string, @Body() body: AccountBoardMoveDto, @CurrentUser() user: AccessUser) { return this.service.move(companyId, body.targetColumnId, body.sourceColumnId, user); }
  @Post("import") importLegacy(@Body() body: AccountBoardImportDto, @CurrentUser() user: AccessUser) { return this.service.importLegacy(body, user); }
}

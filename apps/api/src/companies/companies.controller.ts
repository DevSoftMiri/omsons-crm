import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { CompanyDto } from "./companies.dto";
import { CompaniesService } from "./companies.service";

@Controller("companies")
export class CompaniesController {
  constructor(private readonly service: CompaniesService) {}
  @Get() list(@Query() query: Record<string, string | undefined>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.list(query, user); }
  @Post() @UseGuards(JwtAuthGuard) create(@Body() dto: CompanyDto, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.create(dto, user.sub, user); }
  @Get(":id") findOne(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.findOne(id, user); }
  @Patch(":id") update(@Param("id") id: string, @Body() dto: CompanyDto, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.update(id, dto, user); }
  @Get(":id/metrics") metrics(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.metrics(id, user); }
  @Get(":id/overview") overview(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.overview(id, user); }
  @Get(":id/related") related(@Param("id") id: string, @Query() query: Record<string, string | undefined>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.related(id, query, user); }
  @Post(":id/contacts") @UseGuards(JwtAuthGuard) addContact(@Param("id") id: string, @Body() body: Record<string, unknown>, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.addContact(id, body, user.sub, user); }
  @Get(":id/contacts") listContacts(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.listContacts(id, user); }
  @Post(":id/contacts/:contactId") @UseGuards(JwtAuthGuard) linkContact(@Param("id") id: string, @Param("contactId") contactId: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.linkContact(id, contactId, user); }
  @Delete(":id/contacts/:contactId") unlinkContact(@Param("id") id: string, @Param("contactId") contactId: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.unlinkContact(id, contactId, user); }
  @Post(":id/archive") archive(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.archive(id, user); }
  @Post(":id/restore") restore(@Param("id") id: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.restore(id, user); }
  @Delete(":id/permanent") permanentlyDelete(@Param("id") id: string, @Query("reassignChildrenTo") reassignChildrenTo: string | undefined, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.permanentlyDelete(id, reassignChildrenTo, user); }
  @Post(":id/sub-companies/:subCompanyId") addSubCompany(@Param("id") id: string, @Param("subCompanyId") subCompanyId: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.addSubCompany(id, subCompanyId, user); }
  @Delete(":id/sub-companies/:subCompanyId") unlinkSubCompany(@Param("id") id: string, @Param("subCompanyId") subCompanyId: string, @CurrentUser() user: { sub: string; roles: string[] }) { return this.service.unlinkSubCompany(id, subCompanyId, user); }
}

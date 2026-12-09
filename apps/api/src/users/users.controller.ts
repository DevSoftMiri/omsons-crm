import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { QueryDto } from "../common/dto/query.dto";
import {
  AdminCreateUserDto,
  AdminResetPasswordDto,
  CreateUserDto,
} from "./users.dto";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(private readonly users: UsersService) {}

  private requireAdmin(user: { roles?: string[] }) {
    if (!user.roles?.some((role) => role.toLowerCase() === "admin"))
      throw new ForbiddenException("Admin access required");
  }

  @Get("admin")
  @UseGuards(JwtAuthGuard)
  adminList(@CurrentUser() user: { roles?: string[] }) {
    this.requireAdmin(user);
    return this.users.adminList();
  }

  @Post("admin")
  @UseGuards(JwtAuthGuard)
  adminCreate(
    @Body() dto: AdminCreateUserDto,
    @CurrentUser() user: { roles?: string[] },
  ) {
    this.requireAdmin(user);
    return this.users.adminCreate(dto);
  }

  @Patch("admin/:id")
  @UseGuards(JwtAuthGuard)
  adminUpdate(
    @Param("id") id: string,
    @Body() dto: Partial<AdminCreateUserDto>,
    @CurrentUser() user: { roles?: string[] },
  ) {
    this.requireAdmin(user);
    return this.users.adminUpdate(id, dto);
  }

  @Post("admin/:id/status")
  @UseGuards(JwtAuthGuard)
  adminStatus(
    @Param("id") id: string,
    @Body() body: { isActive: boolean },
    @CurrentUser() user: { roles?: string[] },
  ) {
    this.requireAdmin(user);
    return this.users.adminUpdate(id, { isActive: body.isActive });
  }

  @Post("admin/:id/reset-password")
  @UseGuards(JwtAuthGuard)
  adminResetPassword(
    @Param("id") id: string,
    @Body() dto: AdminResetPasswordDto,
    @CurrentUser() user: { roles?: string[] },
  ) {
    this.requireAdmin(user);
    return this.users.resetPassword(id, dto.password);
  }

  @Get()
  list(@Query() query: QueryDto) {
    return this.users.list(query);
  }

  @Get("assignable")
  @UseGuards(JwtAuthGuard)
  assignable(@CurrentUser() user: { sub: string; roles?: string[] }) {
    return this.users.assignable(user.sub, user.roles);
  }

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.users.findOne(id);
  }
}

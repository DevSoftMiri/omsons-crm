import {
  Body,
  Controller,
  Delete,
  Get,
  Module,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { CurrentUser } from "./decorators/current-user.decorator";
import { AccessUser, canAccessOwner, isAdmin } from "./access-scope";
import { CreateRecordDto } from "./dto/create-record.dto";
import { QueryDto } from "./dto/query.dto";

class GenericCrudService {
  private readonly records: Array<Record<string, unknown>> = [];

  list(query: QueryDto, user: AccessUser) {
    const visibleOwners = new Set([user.sub, ...(user.scopeIds ?? [])]);
    const records = this.records.filter((record) =>
      visibleOwners.has(String(record.ownerId ?? "")),
    );
    return {
      data: records,
      page: query.page,
      limit: query.limit,
      total: records.length,
    };
  }

  create(dto: CreateRecordDto, user: AccessUser) {
    const requestedOwner = (dto as CreateRecordDto & { ownerId?: string })
      .ownerId;
    const record = {
      id: crypto.randomUUID(),
      ...dto,
      ownerId: isAdmin(user) && requestedOwner ? requestedOwner : user.sub,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.records.push(record);
    return record;
  }

  findOne(id: string, user: AccessUser) {
    const record = this.records.find((item) => item.id === id);
    return record && canAccessOwner(user, String(record.ownerId ?? ""))
      ? record
      : null;
  }

  update(id: string, dto: CreateRecordDto, user: AccessUser) {
    const record = this.findOne(id, user);
    return record
      ? Object.assign(record, dto, { updatedAt: new Date() })
      : null;
  }

  remove(id: string, user: AccessUser) {
    const index = this.records.findIndex(
      (record) =>
        record.id === id && canAccessOwner(user, String(record.ownerId ?? "")),
    );
    return { deleted: index >= 0 };
  }

  exportCsv() {
    return { status: "queued", format: "csv" };
  }

  exportExcel() {
    return { status: "queued", format: "xlsx" };
  }
}

export function buildCrudModule(moduleName: string, route: string) {
  @Controller(route)
  class GenericCrudController {
    constructor(private readonly service: GenericCrudService) {}

    @Get()
    list(@Query() query: QueryDto, @CurrentUser() user: AccessUser) {
      return this.service.list(query, user);
    }

    @Post()
    create(@Body() dto: CreateRecordDto, @CurrentUser() user: AccessUser) {
      return this.service.create(dto, user);
    }

    @Get("export/csv")
    exportCsv() {
      return this.service.exportCsv();
    }

    @Get("export/excel")
    exportExcel() {
      return this.service.exportExcel();
    }

    @Get(":id")
    findOne(@Param("id") id: string, @CurrentUser() user: AccessUser) {
      return this.service.findOne(id, user);
    }

    @Patch(":id")
    update(
      @Param("id") id: string,
      @Body() dto: CreateRecordDto,
      @CurrentUser() user: AccessUser,
    ) {
      return this.service.update(id, dto, user);
    }

    @Delete(":id")
    remove(@Param("id") id: string, @CurrentUser() user: AccessUser) {
      return this.service.remove(id, user);
    }
  }

  Object.defineProperty(GenericCrudController, "name", {
    value: `${moduleName}Controller`,
  });
  Object.defineProperty(GenericCrudService, "name", {
    value: `${moduleName}Service`,
  });

  @Module({
    controllers: [GenericCrudController],
    providers: [GenericCrudService],
    exports: [GenericCrudService],
  })
  class GenericCrudModule {}

  Object.defineProperty(GenericCrudModule, "name", { value: moduleName });
  return GenericCrudModule;
}

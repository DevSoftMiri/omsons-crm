import { ArrayMaxSize, IsArray, IsObject, IsOptional, IsString, MaxLength } from "class-validator";

export class AccountBoardColumnDto {
  @IsString() @MaxLength(100) name!: string;
}

export class AccountBoardMoveDto {
  @IsOptional() @IsString() targetColumnId?: string;
  @IsOptional() @IsString() sourceColumnId?: string;
}

export class AccountBoardImportDto {
  @IsArray() @ArrayMaxSize(100) @IsString({ each: true }) columns!: string[];
  @IsObject() placements!: Record<string, unknown>;
}

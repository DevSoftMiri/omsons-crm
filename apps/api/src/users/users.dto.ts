import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";

export class CreateUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsString()
  @MinLength(8)
  password!: string;
}

export class AdminCreateUserDto {
  @IsEmail() email!: string;
  @IsString() name!: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() designation?: string;
  @IsOptional() @IsString() managerId?: string;
  @IsOptional() @IsString() role?: string;
  @IsOptional() isActive?: boolean;
}

export class AdminResetPasswordDto {
  @IsString()
  @MinLength(8)
  password!: string;
}

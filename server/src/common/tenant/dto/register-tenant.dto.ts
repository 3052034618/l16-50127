import { IsEmail, IsNotEmpty, IsString, MinLength, IsAlphanumeric } from 'class-validator';

export class RegisterTenantDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsAlphanumeric()
  @IsNotEmpty()
  slug: string;

  @IsEmail()
  adminEmail: string;

  @IsString()
  @MinLength(8)
  adminPassword: string;

  @IsString()
  @IsNotEmpty()
  subdomain: string;
}

import { IsEnum, IsObject, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ThemeMode } from '@prisma/client';

export class UpdateThemeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  colors?: Record<string, string>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  darkColors?: Record<string, string>;

  @ApiPropertyOptional({ enum: ThemeMode })
  @IsOptional()
  @IsEnum(ThemeMode)
  defaultMode?: ThemeMode;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  radius?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  tokens?: Record<string, unknown>;
}

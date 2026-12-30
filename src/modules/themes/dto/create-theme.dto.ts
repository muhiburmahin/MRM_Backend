import { IsEnum, IsNotEmpty, IsObject, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ThemeMode } from '@prisma/client';

export class CreateThemeDto {
  @ApiProperty({ example: 'Custom palette Dec 2026' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: 'colors: primary, primaryForeground, accent, background, surface, text, muted, border, success, warning, danger (hex)' })
  @IsObject()
  @IsNotEmpty()
  colors: Record<string, string>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  darkColors?: Record<string, string>;

  @ApiPropertyOptional({ enum: ThemeMode, default: ThemeMode.LIGHT })
  @IsOptional()
  @IsEnum(ThemeMode)
  defaultMode?: ThemeMode;

  @ApiPropertyOptional({ example: '0.5rem' })
  @IsOptional()
  @IsString()
  radius?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  tokens?: Record<string, unknown>;
}

import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'admin@mrminfotech.com' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  @MaxLength(254)
  email!: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: '4f8e...opaqueToken' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(16)
  @MaxLength(256)
  token!: string;

  @ApiProperty({
    format: 'password',
    example: 'NewSecureP@ssw0rd!2026',
    description: 'Min 12 characters. Full policy enforced server-side.',
  })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  newPassword!: string;
}

export class ResetPasswordWithOtpDto {
  @ApiProperty({ example: 'admin@mrminfotech.com' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({ example: '123456', description: '6-digit OTP from email. Valid 10 minutes, max 5 attempts.' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Matches(/^\d{6}$/, { message: 'OTP must be exactly 6 digits from your email' })
  otp!: string;

  @ApiProperty({ format: 'password', description: 'Min 12 characters. Full policy enforced server-side.' })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  newPassword!: string;
}

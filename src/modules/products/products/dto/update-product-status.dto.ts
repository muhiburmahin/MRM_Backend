import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ContentStatus, LaunchStage } from '@prisma/client';
import { IsIn, IsOptional } from 'class-validator';
import { CONTENT_STATUSES, LAUNCH_STAGES } from './create-product.dto';

export class UpdateProductStatusDto {
  @ApiProperty({ enum: CONTENT_STATUSES })
  @IsIn(CONTENT_STATUSES)
  status!: ContentStatus;

  @ApiPropertyOptional({ enum: LAUNCH_STAGES })
  @IsOptional()
  @IsIn(LAUNCH_STAGES)
  stage?: LaunchStage;
}

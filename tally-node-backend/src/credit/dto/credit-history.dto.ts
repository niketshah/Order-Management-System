import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreditHistoryDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  organizationPlanId: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  page: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  limit: number;
}

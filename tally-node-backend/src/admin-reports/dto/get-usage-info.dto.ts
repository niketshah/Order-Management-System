import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class GetUsageInfoDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  page: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  limit: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  exportData: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  exportFileType: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  displayName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  isInActiveUsers: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  isPaidPlanOnly: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  fromDate: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  toDate: string;
}

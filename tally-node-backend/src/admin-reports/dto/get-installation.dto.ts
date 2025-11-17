import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class GetInstallationDto {
  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  page: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  limit: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  exportData: boolean;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  exportFileType: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  filterPlan: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  actualName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  organizationName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  actualEmail: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  actualPhone: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  crmLeadName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  crmLeadEmail: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  crmLeadPhone: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  fromDate: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  toDate: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isPremium: boolean;
}

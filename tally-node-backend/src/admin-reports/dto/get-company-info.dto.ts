import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetCompanyInfoDto {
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
  tallyCompany: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  companyName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  gstNumber: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  organizationName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  businessName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  planId: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  industry: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  fromDate: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  toDate: string;
}

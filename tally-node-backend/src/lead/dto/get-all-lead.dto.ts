import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class GetAllLeadDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  page: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  limit: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  organizationName: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  fromDate: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  toDate: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  exportData: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  exportFileType: string;
}

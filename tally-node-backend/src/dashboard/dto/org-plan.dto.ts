import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class OrgPlanDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  page: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  limit: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  searchTerm: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  exportData: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  expiredWithInMonth: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  exportFileType: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  fromDate: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  toDate: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  email: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  agentCode: string;
}

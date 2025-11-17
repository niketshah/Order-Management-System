import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsIn, IsDateString, IsNotEmpty } from 'class-validator';

export class ListRuleDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  companyId: number;

  @ApiPropertyOptional()
  @IsOptional()
  page: string;

  @ApiPropertyOptional()
  @IsOptional()
  limit: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  sortBy: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder: 'ASC' | 'DESC';

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  fromDate?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  toDate?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchAccountNumber?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchFromDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  searchToDate?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchDescription?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchPaymentMode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  searchType?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchFromAmount?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchToAmount?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchPartyLedger?: string;
}

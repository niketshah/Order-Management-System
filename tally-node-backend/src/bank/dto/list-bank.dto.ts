import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray, IsIn, IsNotEmpty, IsBoolean } from 'class-validator';

export class ListBankDto {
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
  search: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchBank: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchBankLedgerGUID: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchCompany: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchAccountNumber: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchAccountName: string;

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  fields: string[];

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
  isArchive?: boolean;
}

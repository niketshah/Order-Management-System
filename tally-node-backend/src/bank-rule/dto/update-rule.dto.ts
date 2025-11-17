import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsDateString, IsInt, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateRuleDto {
  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  accountNumber?: string[];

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
  description?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  companyId?: number;

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  paymentMode?: string[];

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  type?: string[];

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  fromAmount?: number;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  toAmount?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  partyLedger?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  partyLedgerGUID?: string;
}

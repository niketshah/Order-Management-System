import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsDateString, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateRuleDto {
  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  accountNumber?: string[];

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  fromDate?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  companyId: number;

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

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  partyLedger: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  partyLedgerGUID: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  bankFileId: number;
}

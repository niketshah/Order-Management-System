import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsNumber, IsString, IsNotEmpty, IsInt, IsDateString, IsArray, IsBoolean, IsIn } from 'class-validator';

export class ListBankTransactionDto {
  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  page: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  limit: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  bankId: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  pageType: string;

  @ApiProperty()
  @IsInt()
  @IsNotEmpty()
  companyId: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  fromDate: Date;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  toDate: Date;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  fromAmount: number;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  toAmount: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  type: string;

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  partyLedgerGUID: string[];

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  chequeNumber: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  paymentMode: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  voucherTypeGUID: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  gstRegistrationGUID: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  costCenterGUID: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  voucherSeries: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isDuplicateOnly: boolean;

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  processStatus: string[];

  @ApiPropertyOptional({
    type: String,
    enum: ['set_off', 'split'],
  })
  @IsString()
  @IsOptional()
  @IsIn(['set_off', 'split'])
  setOfOrSplit: 'set_off' | 'split';
}

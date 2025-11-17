import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsArray, IsNotEmpty, ArrayNotEmpty, IsString, IsOptional } from 'class-validator';

export class BulkUpdateBankTransactionStatusDto {
  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  id?: number[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  transactionType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyLedger?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyLedgerGUID?: string;

  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  costCenter: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  costCenterGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistration: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistrationGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistrationNumber: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistrationState: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyGstRegistrationType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherTypeGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherSeries: string;
}

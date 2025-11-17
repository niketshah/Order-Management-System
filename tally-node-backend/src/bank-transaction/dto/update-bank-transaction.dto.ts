import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsDateString } from 'class-validator';

export class UpdateBankTransactionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentMode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  chequeNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  amount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyLedger?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyLedgerGUID?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistration?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyGstRegistrationType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistrationGUID?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistrationNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistrationState?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherTypeGUID?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherSeries?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  costCenter?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  costCenterGUID?: string;
}

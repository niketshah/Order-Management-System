import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateManySalesDto {
  @ApiProperty({
    type: [Number],
  })
  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  id: number[];

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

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
  saleLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  saleLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  additionalItemLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  additionalItemLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  stockLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  stockLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  stockItemUnit: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistration: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistrationNumber: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistrationPOS: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistrationState: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistrationGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyGstRegistrationType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherNumberSerial: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyPOS: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyMailingAddress: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyAddressLine1: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyAddressLine2: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyAddressLine3: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyAddressLine4: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyAddressLine5: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  state: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyPinCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyCountry: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyGstRegistrationType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyGSTIN: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyLedgerGUID: string;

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
  @IsNumber()
  GSTRate: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  CGSTLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  CGSTLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  SGSTLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  SGSTLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  IGSTLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  IGSTLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  TDSRate: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  TDSLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  TDSLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  TCSRate: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  TCSLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  TCSLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roundOfLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roundOfLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  narration: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeGSTIN: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeMailingAddress: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeAddressLine1: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeAddressLine2: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeAddressLine3: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeAddressLine4: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeAddressLine5: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeState: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeCountry: string;
}

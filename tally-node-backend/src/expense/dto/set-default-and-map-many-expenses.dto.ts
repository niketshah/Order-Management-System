import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { EExpenseProcessStatus } from '../../common/utilities/db.utils';
import { Type } from 'class-transformer';

export class DefaultItemValueDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  id: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  purchaseExpenseLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  purchaseExpenseLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  stockItemLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  stockItemLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  stockItemUnit: string;
}

export class DefaultInvoiceValueDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  id: number;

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
  processStatus: EExpenseProcessStatus;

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

  @ApiProperty({ type: [DefaultItemValueDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DefaultItemValueDto)
  defaultItemValue: DefaultItemValueDto[];
}

export class SetDefaultAndMapManyExpenseDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @ApiProperty({ type: [DefaultInvoiceValueDto] })
  @ArrayNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DefaultInvoiceValueDto)
  defaultInvoiceValue: DefaultInvoiceValueDto[];
}

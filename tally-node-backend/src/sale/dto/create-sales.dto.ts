import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsArray, IsNumber, ValidateNested, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { ESaleProcessStatus, ESaleType } from 'src/common/utilities/db.utils';

export class CreateSaleAddItemDetailDto {
  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  taxableValue: boolean;

  @ApiProperty()
  @IsString()
  @IsOptional()
  additionalItemName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  ledgerName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  ledgerNameGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  amount: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  GSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  CGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  CGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  SGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  SGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  IGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  IGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  subTotal: number;
}

export class CreateSaleDetailsDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  saleName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  saleLedger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  saleLedgerGUID: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  stockItemLedger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  stockItemLedgerGUID: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  stockItemUnit: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  hsnSacCode: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  quantity: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  rate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  discount: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  amount: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  GSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  CGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  CGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  SGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  SGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  IGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  IGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  subTotal: number;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isRcmApplicable: boolean;

  @ApiProperty()
  @IsString()
  @IsOptional()
  taxabilityType: string;
}

export class CreateSaleTdsDetailsDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  ledger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  ledgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  assessableValue: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  rate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  amount: number;
}

export class CreateSaleTcsDetailsDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  ledger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  ledgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  assessableValue: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  rate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  amount: number;
}

export class CreateSaleGstDetailsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  CGSTLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  SGSTLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  IGSTLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  CGSTLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  SGSTLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  IGSTLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  CGSTRate: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  SGSTRate: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  IGSTRate: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  CGSTAmount: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  SGSTAmount: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  IGSTAmount: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  subTotal: number;
}
export class CreateSaleDto {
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
  voucherDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherNumber: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  invoiceDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  invoiceNo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  saleLedger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  saleLedgerGUID: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  gstRegistration: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  gstRegistrationNumber: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  gstRegistrationPOS: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  gstRegistrationState: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  gstRegistrationGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherNumberSerial: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyName: string;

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
  companyGstRegistrationType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyGSTIN: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyGSTINFromOCR: string;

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
  @IsString()
  godown: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  godownGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeName: string;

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

  @ApiProperty({
    enum: ESaleType,
  })
  @IsNotEmpty()
  @IsEnum(ESaleType)
  saleType: ESaleType;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isDuplicate: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  narration: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  baseTotal: number;

  @ApiProperty({
    description: 'Total of itemSubTotal and addItemSubTotal',
  })
  @IsNumber()
  @IsOptional()
  subTotal: number;

  @ApiProperty({
    description: 'Total of saleGstDetails.amount if saleGstDetails.type === CGST',
  })
  @IsNumber()
  @IsOptional()
  CGST: number;

  @ApiProperty({
    description: 'Total of saleGstDetails.amount if saleGstDetails.type === SGST',
  })
  @IsNumber()
  @IsOptional()
  SGST: number;

  @ApiProperty({
    description: 'Total of saleGstDetails.amount if saleGstDetails.type === IGST',
  })
  @IsNumber()
  @IsOptional()
  IGST: number;

  @ApiProperty({
    description: 'Total of saleDetails.amount',
  })
  @IsNumber()
  @IsOptional()
  itemBaseTotal: number;

  @ApiProperty({
    description: 'Total of saleDetails.amount + saleDetails.CGST + saleDetails.SGST + saleDetails.IGST',
  })
  @IsNumber()
  @IsOptional()
  itemSubTotal: number;

  @ApiProperty({
    description: 'Total of saleDetails.CGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  itemCGST: number;

  @ApiProperty({
    description: 'Total of saleDetails.SGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  itemSGST: number;

  @ApiProperty({
    description: 'Total of saleDetails.IGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  itemIGST: number;

  @ApiProperty({
    description: 'Total of saleAddItemDetails.amount',
  })
  @IsNumber()
  @IsOptional()
  addItemBaseTotal: number;

  @ApiProperty({
    description: 'Total of saleAddItemDetails.amount + saleAddItemDetails.CGST + saleAddItemDetails.SGST + saleAddItemDetails.IGST',
  })
  @IsNumber()
  @IsOptional()
  addItemSubTotal: number;

  @ApiProperty({
    description: 'Total of saleAddItemDetails.CGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  addItemCGST: number;

  @ApiProperty({
    description: 'Total of saleAddItemDetails.SGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  addItemSGST: number;

  @ApiProperty({
    description: 'Total of saleAddItemDetails.IGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  addItemIGST: number;

  @ApiProperty({
    description: 'Total of saleGstDetails.amount',
  })
  @IsNumber()
  @IsOptional()
  gstSubTotal: number;

  @ApiProperty({
    description: 'Total of saleTcsDetails.amount',
  })
  @IsNumber()
  @IsOptional()
  TCS: number;

  @ApiProperty({
    description: 'Total of saleTdsDetails.amount',
  })
  @IsNumber()
  @IsOptional()
  TDS: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roundOfLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roundOfLedgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  roundOfAmount: number;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isRoundOfCleared: boolean;

  @ApiProperty({
    description: 'Total of subTotal + CGST + SGST + IGST',
  })
  @IsNumber()
  @IsOptional()
  grandTotal: number;

  @IsEnum(ESaleProcessStatus)
  @IsOptional()
  processStatus: ESaleProcessStatus;

  @ApiProperty({ type: [CreateSaleAddItemDetailDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSaleAddItemDetailDto)
  saleAddItemDetails: CreateSaleAddItemDetailDto[];

  @ApiProperty({ type: [CreateSaleDetailsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSaleDetailsDto)
  saleDetails: CreateSaleDetailsDto[];

  @ApiProperty({ type: [CreateSaleTdsDetailsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSaleTdsDetailsDto)
  saleTdsDetails: CreateSaleTdsDetailsDto[];

  @ApiProperty({ type: [CreateSaleTcsDetailsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSaleTcsDetailsDto)
  saleTcsDetails: CreateSaleTcsDetailsDto[];

  @ApiProperty({ type: [CreateSaleGstDetailsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSaleGstDetailsDto)
  saleGstDetails: CreateSaleGstDetailsDto[];
}

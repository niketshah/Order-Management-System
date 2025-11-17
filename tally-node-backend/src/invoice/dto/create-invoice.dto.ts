import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { EInvoiceModuleType } from 'src/common/utilities/db.utils';

export class CreateInvoiceAddItemDetailDto {
  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  taxableValue: boolean;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  ledgerName: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  ledgerNameGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  CGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  CGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  SGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  SGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  IGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  IGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  subTotal: number;
}

export class CreateInvoiceItemDetailsDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  itemName: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  itemNameGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  stockItemUnit: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hsnSacCode: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  quantity: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  rate: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  discount: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  CGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  CGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  SGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  SGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  IGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  IGSTAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  subTotal: number;
}

export class CreateInvoiceTcsDetailsDto {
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

export class CreateInvoiceDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  voucherType: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  voucherTypeGUID: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  voucherNumberSerial: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  date: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  billNo: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  invoiceNo: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  companyName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyGstRegistration: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyGstRegistrationGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyGSTIN: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  companyContactNo: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  companyEmail: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyPAN: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyStateId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  companyAdd1: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  companyAdd2: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  companyCity: string;

  @ApiProperty()
  @IsNotEmpty()
  companyPin: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  partyName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyGSTIN: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyContactNo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyEmail: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyPAN: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  partyStateId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  partyAdd1: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  partyAdd2: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  partyCity: string;

  @ApiProperty()
  @IsNotEmpty()
  partyPin: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isShipToEnabled: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isShipToSameAsBillTo: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shipToName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shipToGSTIN: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shipToContactNo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shipToEmail: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shipToPAN: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  shipToStateId: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shipToAdd1: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shipToAdd2: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shipToCity: string;

  @ApiPropertyOptional()
  @IsOptional()
  shipToPin: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  poNo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  poDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  challanNo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  challanDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  vehicleNo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  creditDays: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  transName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lrNo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  remarks: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  errorMsg: string;

  @ApiProperty({
    enum: EInvoiceModuleType,
  })
  @IsNotEmpty()
  @IsEnum(EInvoiceModuleType)
  invoiceType: EInvoiceModuleType;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  baseTotal: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  subTotal: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  CGST: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  SGST: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  IGST: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  itemBaseTotal: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  itemSubTotal: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  itemCGST: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  itemSGST: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  itemIGST: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  addItemBaseTotal: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  addItemSubTotal: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  addItemCGST: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  addItemSGST: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  addItemIGST: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  roundOfAmount: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  grandTotal: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  supplyType: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  subType: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  docType: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  transactionType: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dispatchFrom: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dispatchFromGUID: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dispatchFromGSTIN: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dispatchFromAdd1: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dispatchFromAdd2: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dispatchFromAdd3: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dispatchFromAdd4: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dispatchFromAdd5: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dispatchFromPin: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dispatchFromState: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  transporterId: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  distance: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  mode: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  vehicleType: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  transDocNo: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  transDocDate: string;

  @ApiProperty({ type: [CreateInvoiceAddItemDetailDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceAddItemDetailDto)
  invoiceAddItemDetails: CreateInvoiceAddItemDetailDto[];

  @ApiProperty({ type: [CreateInvoiceItemDetailsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceItemDetailsDto)
  invoiceItemDetails: CreateInvoiceItemDetailsDto[];

  @ApiProperty({ type: [CreateInvoiceTcsDetailsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceTcsDetailsDto)
  invoiceTcsDetails: CreateInvoiceTcsDetailsDto[];
}

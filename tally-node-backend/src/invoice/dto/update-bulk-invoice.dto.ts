import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsNotEmpty, IsNumber, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';
import { EInvoiceModuleType } from 'src/common/utilities/db.utils';

export class CreateInvoiceItemDetailsDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  itemName: string;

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

export class bulkUpdateInvoiceDto {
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

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyContactNo: string;

  @ApiPropertyOptional()
  @IsOptional()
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

  @ApiPropertyOptional()
  @IsOptional()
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

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyCity: string;

  @ApiProperty()
  @IsNotEmpty()
  partyPin: string;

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

  @ApiProperty({ type: [CreateInvoiceItemDetailsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceItemDetailsDto)
  invoiceItemDetails: CreateInvoiceItemDetailsDto[];

  @ApiProperty({ type: CreateInvoiceTcsDetailsDto })
  @IsObject()
  @Type(() => CreateInvoiceTcsDetailsDto)
  invoiceTcsDetails: CreateInvoiceTcsDetailsDto;
}

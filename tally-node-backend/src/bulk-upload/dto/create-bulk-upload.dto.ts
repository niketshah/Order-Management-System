import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { File } from 'buffer';
import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString, ValidateIf } from 'class-validator';
import { EBulkUploadInvoiceType, EBulkUploadModule } from 'src/common/utilities/db.utils';

export class CreateBulkUploadDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
  })
  file: File;

  @ApiProperty({ type: 'string', enum: EBulkUploadModule })
  @Transform(({ value }) => Number(value))
  @IsEnum(EBulkUploadModule)
  module: EBulkUploadModule;

  @ApiProperty({ type: 'string', enum: EBulkUploadInvoiceType })
  @Transform(({ value }) => Number(value))
  @IsEnum(EBulkUploadInvoiceType)
  invoiceType: EBulkUploadInvoiceType;

  @ApiProperty({ type: 'string' })
  @Transform(({ value }) => JSON.parse(value))
  @IsNotEmpty()
  @IsString({ each: true })
  headers: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id: string;

  @ApiProperty()
  @ValidateIf(o => o.module === EBulkUploadModule.INVOICE)
  @IsNotEmpty()
  @IsString()
  srNo: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  invoiceDate: string;

  @ApiProperty()
  @ValidateIf(o => o.module !== EBulkUploadModule.INVOICE)
  @IsNotEmpty()
  @IsString()
  invoiceNumber: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  partyName: string;

  @ApiPropertyOptional()
  @ValidateIf(o => o.module === EBulkUploadModule.INVOICE)
  @IsOptional()
  @IsString()
  GSTIN: string;

  @ApiProperty()
  @ValidateIf(o => o.module === EBulkUploadModule.INVOICE)
  @IsNotEmpty()
  @IsString()
  contact: string;

  @ApiProperty()
  @ValidateIf(o => o.module === EBulkUploadModule.INVOICE)
  @IsNotEmpty()
  @IsString()
  email: string;

  @ApiPropertyOptional()
  @ValidateIf(o => o.module === EBulkUploadModule.INVOICE)
  @IsOptional()
  @IsString()
  pan: string;

  @ApiProperty()
  @ValidateIf(o => o.module === EBulkUploadModule.INVOICE)
  @IsNotEmpty()
  @IsString()
  address1: string;

  @ApiProperty()
  @ValidateIf(o => o.module === EBulkUploadModule.INVOICE)
  @IsNotEmpty()
  @IsString()
  address2: string;

  @ApiProperty()
  @ValidateIf(o => o.module === EBulkUploadModule.INVOICE)
  @IsNotEmpty()
  @IsString()
  city: string;

  @ApiProperty()
  @ValidateIf(o => o.module === EBulkUploadModule.INVOICE)
  @IsNotEmpty()
  @IsString()
  state: string;

  @ApiProperty()
  @ValidateIf(o => o.module === EBulkUploadModule.INVOICE)
  @IsNotEmpty()
  @IsString()
  pinCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeGSTIN: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeContact: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeEmail: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneePan: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeAddress1: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeAddress2: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeCity: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneeState: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consigneePinCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  itemName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  itemDescription: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hsnCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  unit: string;

  @ApiProperty()
  @ValidateIf(o => o.invoiceType === EBulkUploadInvoiceType.WITH_ITEM)
  @IsString()
  @IsNotEmpty()
  rate: string;

  @ApiProperty()
  @ValidateIf(o => o.invoiceType === EBulkUploadInvoiceType.WITH_ITEM)
  @IsString()
  @IsNotEmpty()
  quantity: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  discount: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  freightDiscount: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  launchDiscount: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  amount: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  CGSTRate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  CGSTAmount: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  SGSTRate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  SGSTAmount: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  IGSTRate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  IGSTAmount: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  TCSRate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  TCSAmount: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  remarks: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  total: string;
}

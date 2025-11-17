import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsArray, IsNumber, ValidateNested, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { EQuotationProcessStatus, ESaleProcessStatus, EQuotationType } from 'src/common/utilities/db.utils';

export class CreateQuotationAddItemDetailDto {
  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  taxableValue: boolean;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  additionalItemName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  additionalItemNameGUID: string;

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
  GSTAmount: number;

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

export class CreateQuotationItemDetailsDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  itemName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  itemNameGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hsnSacCode: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  stockItemUnit: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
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
  GSTAmount: number;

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

export class CreateQuotationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  seriesName: string;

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
  prefix: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  suffix: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  quotationNo: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  quotationDate: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  partyName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyGSTIN: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  partyAddress: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyPhone: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyEmail: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  validUpto: string;

  @ApiProperty({
    enum: EQuotationType,
  })
  @IsNotEmpty()
  @IsEnum(EQuotationType)
  quotationType: EQuotationType;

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
  gstSubTotal: number;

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

  @IsEnum(EQuotationProcessStatus)
  @IsOptional()
  processStatus: EQuotationProcessStatus;

  @IsOptional()
  @IsNumber()
  clonedFromQuotationId: number;

  @ApiProperty({ type: [CreateQuotationAddItemDetailDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateQuotationAddItemDetailDto)
  quotationAddItemDetails: CreateQuotationAddItemDetailDto[];

  @ApiProperty({ type: [CreateQuotationItemDetailsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateQuotationItemDetailsDto)
  quotationItemDetails: CreateQuotationItemDetailsDto[];
}

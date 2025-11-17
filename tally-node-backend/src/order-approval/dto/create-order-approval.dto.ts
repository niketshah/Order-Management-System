import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsArray, IsNumber, ValidateNested, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderApprovalItemDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  itemName: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  orderStockMasterId: number;

  @ApiProperty()
  @IsString()
  @IsOptional()
  stockItemUnit: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description: string;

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
}

export class CreateOrderApprovalDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyLedgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  baseTotal: number;

  @ApiProperty({
    description: 'Total of expenseDetails.amount',
  })
  @IsNumber()
  @IsOptional()
  itemBaseTotal: number;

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

  @ApiProperty({ type: [CreateOrderApprovalItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderApprovalItemDto)
  orderApprovalItemDetails: CreateOrderApprovalItemDto[];
}

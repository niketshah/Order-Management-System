import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';

export class UpdateExpenseDetailsDto {
  @ApiProperty()
  @IsNumber()
  @IsOptional()
  id: number;

  @ApiProperty()
  @IsString()
  @IsOptional()
  purchaseExpenseName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  purchaseExpenseLedger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  purchaseExpenseLedgerGUID: string;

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
  @IsString()
  @IsOptional()
  CGSTLedger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  CGSTLedgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  SGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  SGSTAmount: number;

  @ApiProperty()
  @IsString()
  @IsOptional()
  SGSTLedger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  SGSTLedgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  IGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  IGSTAmount: number;

  @ApiProperty()
  @IsString()
  @IsOptional()
  IGSTLedger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  IGSTLedgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  subTotal: number;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isItcInEligible: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isRcmApplicable: boolean;

  @ApiProperty()
  @IsString()
  @IsOptional()
  taxabilityType: string;
}

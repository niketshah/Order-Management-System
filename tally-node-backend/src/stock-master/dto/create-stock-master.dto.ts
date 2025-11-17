import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { bool } from 'aws-sdk/clients/signer';
import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateStockMasterDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  stockName: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  stockGroup: string;

  @IsNotEmpty()
  @ApiProperty()
  @IsString()
  unit: string;

  @IsInt()
  @IsNotEmpty()
  @ApiProperty()
  companyId: number;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  gstApplicable: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  hsnSource: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  hsnClassification: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  hsnCode: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  gstSource: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  gstClassification: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  taxabilityType: string;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional()
  gstRate: number;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional()
  rcmApplicable: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional()
  itcIneligible: boolean;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  typeOfSupply: string;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString, IsNotEmpty, IsOptional, IsNumber, IsArray, ValidateNested } from 'class-validator';

export class InvoiceSetupSeriesDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  voucherType: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  voucherTypeGUID: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  voucherSeries: string;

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
  companyGSTIN: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  address1: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  address2: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  city: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyStateId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  pinCode: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phoneNo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  termsAndCondition: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rawTermsAndCondition: string;
}

export class CreateInvoiceSetupDto {
  @ApiProperty({ type: [InvoiceSetupSeriesDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceSetupSeriesDto)
  series: InvoiceSetupSeriesDto[];
}

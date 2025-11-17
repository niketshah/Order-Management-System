import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';

export class QuotationSetupSeriesDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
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
  @IsString()
  @IsOptional()
  prefix: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  srNo: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  suffix: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyGSTIN: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address1: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address2: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address3: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address4: string;

  @ApiPropertyOptional()
  @IsOptional()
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
  resetSeries: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  termsAndCondition: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rawTermsAndCondition: string;
}

export class CreateQuotationSetupDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  template: string;

  @ApiProperty({ type: [QuotationSetupSeriesDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuotationSetupSeriesDto)
  series: QuotationSetupSeriesDto[];
}

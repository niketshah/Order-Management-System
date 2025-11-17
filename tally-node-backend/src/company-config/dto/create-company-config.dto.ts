import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateCompanyConfigDto {
  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  companyId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  eInvoiceFileFormat: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  letterHead: boolean;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  acHolderName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  bankName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  accountNo: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  branchName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  branchIfsc: string;
}

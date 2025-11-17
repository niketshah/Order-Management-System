import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { EDocumentModuleName } from 'src/common/utilities/db.utils';

export class GetDocumentListDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  companyId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  groupKey: string;

  @ApiProperty({
    type: String,
    enum: EDocumentModuleName,
  })
  @IsNotEmpty()
  @IsEnum(EDocumentModuleName)
  type: EDocumentModuleName;

  @ApiProperty({
    type: String,
    enum: ['by-month', 'by-party'],
  })
  @IsString()
  @IsOptional()
  @IsIn(['by-month', 'by-party'])
  groupBy: 'by-month' | 'by-party';

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  page: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  limit: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  fromDate: Date;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  toDate: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  invoiceNo?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchInvoiceFromDate: Date;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchInvoiceToDate: Date;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchFromBaseTotal: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchToBaseTotal: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchFromSubTotal: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchToSubTotal: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchFromGrandTotal: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchToGrandTotal: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchFromGST: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchToGST: string;

  @ApiPropertyOptional()
  @IsOptional()
  originalFileName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  bankLedger?: string;
}

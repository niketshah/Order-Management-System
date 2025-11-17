import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsIn, IsNotEmpty } from 'class-validator';

export class GetAllExpenseDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  companyId: number;

  @ApiProperty({
    type: String,
    enum: ['inbox', 'review', 'archive'],
  })
  @IsString()
  @IsIn(['inbox', 'review', 'archive'])
  @IsNotEmpty()
  type: string;

  @ApiPropertyOptional()
  @IsOptional()
  page: string;

  @ApiPropertyOptional()
  @IsOptional()
  limit: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchInvoiceNumber: string;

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
  searchPartyName: string;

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
  searchFromTcsTotal: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchToTcsTotal: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  exportData: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  exportFileType: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  sortBy: string;

  @ApiPropertyOptional({
    type: String,
    enum: ['ASC', 'DESC'],
  })
  @IsString()
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder: 'ASC' | 'DESC';
}

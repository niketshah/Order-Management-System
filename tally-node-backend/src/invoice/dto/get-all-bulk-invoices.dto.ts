import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, IsIn, IsNotEmpty } from 'class-validator';
import { EInvoiceModuleType } from 'src/common/utilities/db.utils';

export class GetAllBulkInvoicesDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  companyId: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  fileId: number;

  @ApiPropertyOptional()
  @IsOptional()
  page: string;

  @ApiPropertyOptional()
  @IsOptional()
  limit: string;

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

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search: string;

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
}

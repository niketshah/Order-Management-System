import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, IsIn, IsNotEmpty } from 'class-validator';
import { EExpenseType } from 'src/common/utilities/db.utils';

export class GetAllBulkExpenseDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  companyId: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  fileId: number;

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
  searchInvoiceDateFrom: Date;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchInvoiceDateTo: Date;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchInvoiceNumber: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchPartyName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchPartyLedgerGUID: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchStockLedger: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchStockLedgerGUID: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchAdditionalLedger: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchAdditionalLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => Number(value))
  expenseType: EExpenseType;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchPartyGSTIN: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchPurchaseExpenseName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchPurchaseExpenseLedgerGUID: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchBaseAmountFrom: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchBaseAmountTo: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchCGSTRate: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchSGSTRate: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchIGSTRate: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchTotalAmountFrom: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchTotalAmountTo: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchTDSRate: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchTCSRate: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchNarration: string;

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
}

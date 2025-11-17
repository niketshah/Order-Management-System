import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsArray, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class GetAllExpenseApprovalDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  companyId: number;

  @ApiPropertyOptional()
  @IsOptional()
  page: string;

  @ApiPropertyOptional()
  @IsOptional()
  limit: string;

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
  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value?.map((e: string) => Number(e)) : [Number(value)]))
  categoryIds: number[];

  @ApiPropertyOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value?.map((e: string) => Number(e)) : [Number(value)]))
  approverIds: number[];

  @ApiPropertyOptional({
    isArray: true,
    enum: ['nonAssignCategory', 'assignCategory', 'pendingApprovals', 'approvedApprovals', 'rejectedApprovals'],
  })
  @IsOptional()
  @IsArray()
  @IsIn(['nonAssignCategory', 'assignCategory', 'pendingApprovals', 'approvedApprovals', 'rejectedApprovals'], { each: true })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  categoryFilters?: ('nonAssignCategory' | 'assignCategory' | 'pendingApprovals' | 'approvedApprovals' | 'rejectedApprovals')[];

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchFromInvoiceAmount: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchToInvoiceAmount: string;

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

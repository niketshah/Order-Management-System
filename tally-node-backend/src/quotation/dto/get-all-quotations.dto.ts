import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsIn, IsNotEmpty, IsEnum } from 'class-validator';
import { EQuotationProcessStatus } from 'src/common/utilities/db.utils';

export class GetAllQuotationsDto {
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
  searchQuotationNumber: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchQuotationFromDate: Date;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchQuotationToDate: Date;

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

  @ApiPropertyOptional({
    type: String,
    enum: EQuotationProcessStatus,
  })
  @IsOptional()
  @IsEnum(EQuotationProcessStatus)
  processStatus: EQuotationProcessStatus;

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

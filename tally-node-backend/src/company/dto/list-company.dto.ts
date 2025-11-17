import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray, IsIn } from 'class-validator';
import { ECompanyFields } from 'src/common/utilities/db.utils';

export class ListCompanyDto {
  @ApiPropertyOptional()
  @IsOptional()
  page: string;

  @ApiPropertyOptional()
  @IsOptional()
  limit: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchBuisnessOwner: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchGstNumber: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchAccountant: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchState: string;

  @ApiPropertyOptional({
    type: [String],
    enum: ECompanyFields,
  })
  @IsArray()
  @IsOptional()
  fields: ECompanyFields[];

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

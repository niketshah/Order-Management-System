import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

export class FetchSkuDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  brand: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  type: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  modelNo: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  sku: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  variation: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchTerm: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  minPrice: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  maxPrice: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  inStockOnly: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @IsIn(['sku', 'price', 'quantity'])
  sort: 'sku' | 'price' | 'quantity';

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order: 'asc' | 'desc';

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  limit: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  page: string;
}

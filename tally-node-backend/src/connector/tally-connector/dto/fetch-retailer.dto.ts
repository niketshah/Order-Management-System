import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class FetchRetailerDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  city: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  pincode: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @IsIn(['name', 'address', 'pincode'])
  sort: 'name' | 'address' | 'pincode';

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

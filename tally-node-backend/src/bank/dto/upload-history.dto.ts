import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsNumber, IsNotEmpty, IsDateString, IsString, IsIn, IsBoolean } from 'class-validator';

export class UploadHistoryDto {
  @ApiPropertyOptional()
  @IsOptional()
  page: number;

  @ApiPropertyOptional()
  @IsOptional()
  limit: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  bankId: number;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  fromDate?: Date;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  toDate?: Date;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  fileName?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  sortBy: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder: 'ASC' | 'DESC';

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  type?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isArchive?: boolean;
}

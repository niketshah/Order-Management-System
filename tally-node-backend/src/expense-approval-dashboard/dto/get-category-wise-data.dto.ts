import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class GetCategoryWiseDataDto {
  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  @Transform(({ value }) => Number(value))
  companyId: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fromDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  toDate: string;
}

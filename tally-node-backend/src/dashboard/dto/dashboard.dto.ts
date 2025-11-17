import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class ListCompanyCountDto {
  @IsOptional()
  page: any;

  @IsOptional()
  limit: any;

  @IsOptional()
  @IsString()
  organizationId: string;
}

export class DateRangeDto {
  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  fromDate?: Date;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  toDate?: Date;
}

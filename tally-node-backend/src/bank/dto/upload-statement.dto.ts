import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, IsOptional, IsNotEmpty, IsDateString } from 'class-validator';
import { EPageType } from 'src/common/utilities/db.utils';

export class UploadBankStatement {
  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  fromDate?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  toDate?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  bankId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value)) // Ensures companyId is treated as a string
  companyId: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  fromPage?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  toPage?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  headerPageNo?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  pageType?: EPageType;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  filePassword?: string;
}

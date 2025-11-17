import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';
import { EFileType, EInvoiceType, EPageType } from 'src/common/utilities/db.utils';

export class CreateOcrFileUploadDTO {
  @ApiProperty({
    type: 'string',
    format: 'binary',
  })
  file: any;

  @ApiProperty({
    enum: EFileType,
  })
  @IsEnum(EFileType)
  @IsNotEmpty()
  fileType: EFileType;

  @ApiProperty({
    enum: EPageType,
  })
  @IsEnum(EPageType)
  @IsNotEmpty()
  pageType: EPageType;

  @ApiProperty({
    enum: EInvoiceType,
  })
  @IsEnum(EInvoiceType)
  @IsNotEmpty()
  invoiceType: EInvoiceType;

  @ApiProperty()
  @IsNotEmpty()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  pageCount: number;

  @ApiProperty()
  @IsNotEmpty()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  fromPage: number;

  @ApiProperty()
  @IsNotEmpty()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  toPage: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  categoryId?: number;
}

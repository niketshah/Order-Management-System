import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ESapMasterDataType } from 'src/common/utilities/db.utils';

export class BulkUpdateSapMasterDataDto {
  @ApiProperty({
    type: [Number],
  })
  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  id: number[];

  @ApiProperty({
    type: String,
    enum: ESapMasterDataType,
  })
  @IsString()
  @IsEnum(ESapMasterDataType)
  @IsNotEmpty()
  type: ESapMasterDataType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  invoicePrefix: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  saleVoucherType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  saleVoucherTypeGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  internalSaleLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  internalSaleLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  externalSaleLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  externalSaleLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistration: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstRegistrationGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  CGSTLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  CGSTLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  SGSTLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  SGSTLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  IGSTLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  IGSTLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  godown: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  godownGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  freightDiscountLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  freightDiscountLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  launchDiscountLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  launchDiscountLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roundOfLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roundOfLedgerGUID: string;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsArray, IsEnum, IsNotEmpty, ArrayNotEmpty, IsOptional, IsDateString, IsString, ValidateNested } from 'class-validator';
import { EBankFileStatus } from 'src/common/utilities/db.utils';
export class UpdateBankTransactionDto {
  @ApiProperty()
  @IsNumber()
  id: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherTypeGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherSeries: string;
}
export class UpdateBankTransactionStatusDto {
  @ApiProperty({ type: [UpdateBankTransactionDto] })
  @ArrayNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateBankTransactionDto)
  records: UpdateBankTransactionDto[];

  @IsNotEmpty()
  @IsEnum(EBankFileStatus)
  status?: EBankFileStatus;

  @IsNotEmpty()
  @IsNumber()
  companyId: number;
}

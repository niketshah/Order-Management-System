import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class GetBillNoSequenceInvoiceDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  voucherTypeGUID: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  voucherNumberSerial: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;
}

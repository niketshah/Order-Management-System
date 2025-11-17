import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class InvoiceCancelEWayBillDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  invoiceId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  remarks: string;
}

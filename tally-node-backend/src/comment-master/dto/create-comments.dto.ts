import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty()
  @IsOptional()
  @IsNumber()
  expenseId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  comment: string;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  saleId: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  bankTransactionId: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  invoiceId: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  originalQuotationId: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  expenseApprovalId: number;
}

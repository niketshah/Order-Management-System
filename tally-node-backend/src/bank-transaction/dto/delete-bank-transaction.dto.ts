import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsArray, IsNotEmpty, ArrayNotEmpty } from 'class-validator';

export class DeleteBankTransactionDto {
  @ApiProperty()
  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  id?: number[];

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class UpdateBankDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  bankLedger: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  bankLedgerGUID: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  accountName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  accountNumber: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  companyId: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  bankId: number;
}

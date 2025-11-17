import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';

export enum EOcrProviderType {
  INVOICE = 'invoice',
  BANK = 'bank',
}

export class UpdateOcrProviderDto {
  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  providerId: number;

  @IsEnum(EOcrProviderType)
  @IsNotEmpty()
  @ApiProperty({ enum: EOcrProviderType })
  type: EOcrProviderType;
}

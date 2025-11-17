import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class ChangePlanDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  orgId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  planId: number;
}

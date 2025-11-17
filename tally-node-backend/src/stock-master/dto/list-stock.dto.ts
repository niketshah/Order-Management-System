import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ListStockDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  companyId: number;
}

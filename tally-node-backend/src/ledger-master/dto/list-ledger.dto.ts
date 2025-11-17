import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ListLedgerDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  companyId: number;
}

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateLedgerMasterDto {
  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  ledgerName: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  ledgerGroup: string;
}

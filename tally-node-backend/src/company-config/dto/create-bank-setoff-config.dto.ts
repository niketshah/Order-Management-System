import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateBankSetOffConfigDto {
  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  companyId: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  setOffType: string;
}

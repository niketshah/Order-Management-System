import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

export class CreateCompanyNarrationConfigDto {
  @ApiProperty()
  @IsNumber()
  companyId: number;

  @ApiProperty()
  @IsString()
  narrationText: string;

  @ApiProperty()
  @IsString()
  type: string;
}

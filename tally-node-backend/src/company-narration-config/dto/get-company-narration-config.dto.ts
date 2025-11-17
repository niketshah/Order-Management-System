import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class GetCompanyNarrationConfigDto {
  @ApiProperty()
  @IsString()
  companyId: number;

  @ApiProperty()
  @IsString()
  type: string;
}

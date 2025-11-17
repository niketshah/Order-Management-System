import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class TallyMappingDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  tallyCompanyName: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  tallyGuid: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;
}

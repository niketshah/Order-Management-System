import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ListXmlUploadHistoryDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  page: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  limit: number;
}

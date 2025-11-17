import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class OcrProcessManuallyDto {
  @ApiProperty()
  @IsNotEmpty()
  jobId: number;
}

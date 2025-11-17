import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

export class FetchLastFiveOrdersDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  limit: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  page: string;
}

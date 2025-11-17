import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { EPlanType } from 'src/common/utilities/db.utils';

export class ListPlanDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  userTypeId: string;

  @ApiPropertyOptional({
    type: [String],
    enum: EPlanType,
  })
  @IsString()
  @IsOptional()
  planType: EPlanType;
}

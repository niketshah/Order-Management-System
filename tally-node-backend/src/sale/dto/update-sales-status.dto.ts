import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEnum, IsNotEmpty, IsNumber } from 'class-validator';
import { ESaleProcessStatus } from 'src/common/utilities/db.utils';

export class UpdateSaleStatusDto {
  @ApiProperty({
    type: [Number],
  })
  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  id: number[];

  @ApiProperty({
    enum: ESaleProcessStatus,
  })
  @IsNotEmpty()
  @IsEnum(ESaleProcessStatus)
  status: ESaleProcessStatus;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;
}

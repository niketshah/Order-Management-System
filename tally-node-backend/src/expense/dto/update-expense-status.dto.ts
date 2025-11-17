import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEnum, IsNotEmpty, IsNumber } from 'class-validator';
import { EExpenseProcessStatus } from 'src/common/utilities/db.utils';

export class UpdateExpenseStatusDto {
  @ApiProperty({
    type: [Number],
  })
  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  id: number[];

  @ApiProperty({
    enum: EExpenseProcessStatus,
  })
  @IsNotEmpty()
  @IsEnum(EExpenseProcessStatus)
  status: EExpenseProcessStatus;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;
}

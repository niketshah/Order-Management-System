import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';
import { EStatus } from 'src/common/utilities/db.utils';

export class ActiveInactiveExpenseStatusDto {
  @ApiProperty({
    enum: EStatus,
  })
  @IsNotEmpty()
  @IsEnum(EStatus)
  status: EStatus;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;
}

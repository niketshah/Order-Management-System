import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { EStatus } from 'src/common/utilities/db.utils';

export class UpdateExpenseCategoryStatusDto {
  @ApiProperty({
    enum: EStatus,
  })
  @IsNotEmpty()
  @IsEnum(EStatus)
  status: EStatus;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { EStatus } from 'src/common/utilities/db.utils';

export class ActiveInactiveCompanyDto {
  @ApiProperty({
    type: String,
    enum: EStatus,
  })
  @IsEnum(EStatus)
  @IsNotEmpty()
  status: EStatus;
}

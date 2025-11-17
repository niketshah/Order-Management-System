import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEnum, IsNotEmpty, IsNumber } from 'class-validator';
import { EOrderApprovalProcessStatus } from 'src/common/utilities/db.utils';

export class UpdateOrderApprovalStatusDto {
  @ApiProperty({
    type: [Number],
  })
  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  id: number[];

  @ApiProperty({
    enum: EOrderApprovalProcessStatus,
  })
  @IsNotEmpty()
  @IsEnum(EOrderApprovalProcessStatus)
  status: EOrderApprovalProcessStatus;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { EExpenseApprovalStatus } from 'src/common/utilities/db.utils';

export class UpdateExpenseApprovalStatusDto {
  @ApiProperty({
    enum: EExpenseApprovalStatus,
  })
  @IsNotEmpty()
  @IsEnum(EExpenseApprovalStatus)
  status: EExpenseApprovalStatus;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  remarks: string;
}

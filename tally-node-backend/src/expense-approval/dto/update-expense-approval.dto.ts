import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { EExpenseApprovalProcessStatus } from 'src/common/utilities/db.utils';

export class UpdateExpenseApprovalDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  invoiceDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyName: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  invoiceAmount: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  categoryId: number;

  @IsEnum(EExpenseApprovalProcessStatus)
  @IsOptional()
  processStatus: EExpenseApprovalProcessStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  categoryWarningMsg: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isCategoryAutoMapped: boolean;
}

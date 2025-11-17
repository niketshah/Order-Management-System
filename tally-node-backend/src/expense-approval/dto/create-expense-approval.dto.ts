import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { EExpenseApprovalProcessStatus } from 'src/common/utilities/db.utils';

export class CreateExpenseApprovalDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  invoiceDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  invoiceAmount: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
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

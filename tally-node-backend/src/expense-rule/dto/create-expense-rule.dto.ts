import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsNumber, ValidateNested } from 'class-validator';

export class ExpenseRuleApproverDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  approverId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  sequenceNo: number;
}

export class CreateExpenseRuleDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  categoryId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  fromAmount: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  toAmount: number;

  @ApiProperty({ type: [ExpenseRuleApproverDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExpenseRuleApproverDto)
  ruleApprovers: ExpenseRuleApproverDto[];
}

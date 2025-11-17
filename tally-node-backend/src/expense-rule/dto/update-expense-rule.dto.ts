import { PartialType } from '@nestjs/swagger';
import { CreateExpenseRuleDto } from './create-expense-rule.dto';

export class UpdateExpenseRuleDto extends PartialType(CreateExpenseRuleDto) {}

import { ICategoryMappingParties } from './category.model';
import { FormControlType } from './common.model';

export interface IExpenseRule {
  categoryId: number;
  categoryName: string;
  status: string;
  isEditing: boolean;
  expenseApprovalsCount: number;
  createdBy: string;
  rules: IRuleCreate[];
  currentAssignments: unknown; // it will be array of string
  expensePendingApprovalsCount: number;
  expenseRejectedApprovalsCount: number;
  expenseApprovedApprovalsCount: number;
  autoMappedExpenseCount: number;
}

export interface IRuleCreate {
  id: number | null;
  fromAmount: number;
  toAmount: number;
  categoryId: number;
  isEditing?: boolean;
  ruleApprovers: IRuleApprover[];
}

export interface IRuleApprover {
  approverId: number;
  sequenceNo: number;
}

export interface IExpenseRuleForm extends FormControlType<IExpenseRule> {}
export interface IRuleCreateForm extends FormControlType<IRuleCreate> {}
export interface IRuleApproverForm extends FormControlType<IRuleApprover> {}
export interface ICategoryMappingPartiesForm extends FormControlType<ICategoryMappingParties> {}

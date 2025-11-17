import { FormControlType } from './common.model';

export interface IRuleCreate {
  id: number;
  categoryId: number;
  fromAmount: number;
  toAmount: number;
  ruleApprovers: IRuleApprover[];
}

export interface IRuleApprover {
  approverId: number;
  sequenceNo: number;
}

export interface ICreateRuleForm extends FormControlType<IRuleCreate> {}

export interface ICreateRuleApproverForm extends FormControlType<IRuleApprover> {}

export interface IRules {
  id: number;
  companyId: number;
  fromAmount: number;
  toAmount: number;
  createdAt: string;
  updatedAt: string;
  createdByUser: CreatedByUser;
  updatedByUser: any;
  category: Category;
  approvers: Approver[];
}

export interface Approver {
  id: number;
  sequenceNo: number;
  approverId: number;
}

export interface CreatedByUser {
  displayName: string;
}

export interface Category {
  name: string;
}

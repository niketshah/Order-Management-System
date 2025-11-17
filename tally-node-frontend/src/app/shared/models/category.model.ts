// import { FormControlType } from './common.model';

// export interface ICreateCategory {
//   id: number;
//   name: string;
// }

// export interface ICreateCategoryForm extends FormControlType<ICreateCategory> {}

// export interface ICategory {
//   id: number;
//   name: string;
//   companyId: number;
//   status: string;
//   createdAt: string;
//   updatedAt: string;
//   createdByUser: IUserDetails;
//   updatedByUser: IUserDetails;
//   expenseApprovalsCount: number;
// }

// export interface IUserDetails {
//   displayName: string;
// }

import { FormControlType } from './common.model';

export interface ICreateCategory {
  id: number;
  name: string;
  partyLedgers: unknown;
  uploaderUserIds: unknown;
  isAllUserAccess: boolean;
}

export interface ICreateCategoryPayload {
  id?: number;
  name: string;
  parties: ICategoryMappingParties[];
  uploaderUserIds: number[];
  isAllUserAccess: boolean;
}

export interface ICategoryMappingParties {
  partyGSTIN: string;
  partyLedger: string;
  partyLedgerGUID: string;
}

export interface ICreateCategoryForm extends FormControlType<ICreateCategory> {}
export interface ICategoryMappingPartiesForm extends FormControlType<ICategoryMappingParties> {}

export interface IUserDetails {
  displayName: string;
}

export interface ICategory {
  id: number;
  name: string;
  companyId: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  createdByUser: ICreatedByUser;
  updatedByUser?: IUpdatedByUser;
  expenseRules: IExpenseRule[];
  expenseApprovalsCount: number;
  parties: ICategoryMappingParties[];
  uploaderUserIds: number[];
  isAllUserAccess: boolean;
  expenseCategoryUsers?: ExpenseCategoryUser[];
  expensePendingApprovalsCount: number;
  expenseRejectedApprovalsCount: number;
  expenseApprovedApprovalsCount: number;
  autoMappedExpenseCount: number;
}

export interface ICreatedByUser {
  displayName: string;
}

export interface IUpdatedByUser {
  displayName: string;
}

export interface IExpenseRule {
  id: number;
  fromAmount: number;
  toAmount: number;
  categoryId: number;
  approvers: Approver[];
}

export interface Approver {
  sequenceNo: number;
  approver: Approver2;
}

export interface Approver2 {
  id: number;
  displayName: string;
}

export interface ExpenseCategoryUser {
  id: number;
  categoryId: number;
  userId: number;
}

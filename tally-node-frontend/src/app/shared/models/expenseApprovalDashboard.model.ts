import { FormControlType } from './common.model';

export interface IExpenseApprovalDashboardFilter {
  range: Date;
}

export interface IExpenseApprovalDashboardFilterForm extends FormControlType<IExpenseApprovalDashboardFilter> {}

export interface IExpenseApprovalDashboardData {
  category: string;
  invoiceAmount: number;
  monthYear: string;
}

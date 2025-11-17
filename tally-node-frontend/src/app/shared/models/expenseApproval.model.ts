import { EExpenseApprovalProcessStatus, EInvoiceSource, FormControlType } from './common.model';

export interface IExpenseApprovals {
  id: number;
  srNo: number;
  invoiceDate: string;
  partyName: string;
  invoiceAmount: number;
  categoryName: string;
  processStatus: EExpenseApprovalProcessStatus;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  canTakeAction: boolean;
  approvedBy: IApproved[]; //'[{"name":"dakshesh007approver","status":"PENDING","remarks":""}]'
  approvedByNames: string; // "dakshesh007approver"
  pendingApprovers: IPendingApproval[]; //'[{"name":"dakshesh007approver","sequenceNo":1}]',
  pendingApproverNames: string; // "dakshesh007approver"
  S3BucketFileLocation: string;
  originalFileName: string;
  isEditable: boolean;
  jobId: string;
  jobStatus: string;
  errorMsg: string;
}

export interface IApproved {
  name: string;
  status: string;
  remarks: string;
}

export interface IPendingApproval {
  name: string;
  sequenceNo: number;
}

export interface IDeleteExpenseApproval {
  id: number[];
  companyId: number;
}

export interface IUpdateExpenseApprovalStatus {
  status: EExpenseApprovalProcessStatus;
  companyId: number;
  remarks: string;
}

export interface IExpenseApproval {
  id: number;
  srNo: number;
  companyId: number;
  expenseApprovalFileUploadId: number;
  categoryId: number;
  invoiceDate: Date | string;
  partyName: string;
  invoiceAmount: number;
  source: EInvoiceSource;
  processStatus: EExpenseApprovalProcessStatus;
  isDuplicate: boolean;
}

export interface ICreateExpenseApproval {
  id: number;
  categoryId: number;
  invoiceDate: Date | string;
  partyName: string;
  invoiceAmount: number | null;
  file: unknown | null;
}

export interface ICreateExpenseApprovalForm extends FormControlType<ICreateExpenseApproval> {}

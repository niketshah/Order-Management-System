import { EOrderApprovalProcessStatus, FormControlType } from '../../shared/models/common.model';

export interface IOrderApproval {
  id?: number;
  partyLedger: string;
  partyLedgerGUID: string;
  baseTotal: number;
  grandTotal: number;
  itemBaseTotal: number;
  roundOfAmount: number;
  isRoundOfCleared: boolean;
  orderApprovalItemDetails: IOrderApprovalItemDetails[];
}

export interface IOrderApprovals {
  id: number;
  partyLedger: string;
  baseTotal: string;
  grandTotal: string;
  processStatus: EOrderApprovalProcessStatus;
  createdAt: Date;
  updatedAt: Date;
  createdByUser: {
    displayName: string;
  };
}

export interface IOrderApprovalItemDetails {
  id?: number;
  itemName: string;
  orderStockMasterId: number;
  description: string;
  amount: number;
  discount: number;
  stockItemUnit: string;
  quantity: number;
  rate: number;
}

export interface IOrderApprovalItemDetailsForm extends FormControlType<IOrderApprovalItemDetails> {}

export interface IOrderApprovalForm extends FormControlType<IOrderApproval> {}

export interface IDeleteOrderApproval {
  id: number[];
  companyId: number;
}

//  Manage - Bank

import { FormControl } from '@angular/forms';
import { EAgainstRefModelType, EPageType, FormControlType, ICompany } from './common.model';
import { IDeleteExpense } from './expense.model';

// ------------------ Bank Main Interface ------------------
export interface IAddBankModel {
  bankId: number;
  bankLedger: string;
  bankLedgerGUID: string;
  accountName: string;
  accountNumber: string;
  companyId: number;
}
export interface ILinkBankForm {
  bank: string;
  bankLedger: string;
  bankLedgerGUID: string;
  accountName: string;
  accountNumber: string;
}
export interface IBankModel {
  id: number;
  displayOrder: number;
  displayName: string;
  displayValue: string;
  actualValue: string;
  type: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdByIp: string | null;
  updatedByIp: string | null;
}
export interface IListBankMain {
  id: number;
  bankLedger: string;
  bankLedgerGUID: string;
  accountName: string;
  accountNumber: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdBy: number;
  updatedBy: number | null;
  createdByIp: string;
  updatedByIp: string | null;
  bank: IBankModel;
  company: ICompany;
  inboxCount: number;
  reviewCount: number;
  createdByUser: { displayName: string };
}
export interface IBankMainResponse {
  statusCode: number;
  data: IListBankMain[];
  totalCount: number;
}
export interface IEditBankInfo {
  id: number;
  bank: IBankModel;
  bankLedger: string;
  bankLedgerGUID: string;
  accountName: string;
  accountNumber: string;
}
export interface IBankList {
  displayOrder: number;
  displayName: string;
  displayValue: string;
  actualValue: string;
  type: string;
}

export interface IEditBankMain {
  isEdit: boolean;
  editInfo: IListBankMain | null;
}

// ------------------ Bank Rule Interface ------------------
export interface IListBankRule {
  id: number;
  accountNumber: string[];
  fromDate: string;
  toDate: string;
  description: string;
  paymentMode: string[];
  type: string[];
  fromAmount: number;
  toAmount: number;
  partyLedger: string;
  partyLedgerGUID: string;
  status: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdByIp: string;
  updatedByIp: string;
}
export interface IAddRuleForm {
  accountNumber: number[];
  fromDate: string | null;
  toDate: string | null;
  description: string;
  companyId: number;
  paymentMode: string[];
  type: string[];
  fromAmount: number;
  toAmount: number;
  partyLedger: string;
  partyLedgerGUID: string;
  bankFileId?: number;
}
export interface IEditRuleForm {
  id: number;
  accountNumber: number[];
  fromDate: string;
  toDate: string;
  description: string;
  companyId: number;
  paymentMode: string[];
  type: string[];
  fromAmount: number;
  toAmount: number;
  partyLedger: string;
  partyLedgerGUID: string;
}

// ------------------ Bank Transaction Form & Interface ------------------

export enum EBankListType {
  INBOX = 'inbox',
  REVIEW = 'review',
  ARCHIVE = 'archive'
}
export interface IBankTransactionForm {
  id: FormControl<number | null>;
  srNo: FormControl<number | null>;
  date: FormControl<Date | string | null>;
  description: FormControl<string | null>;
  paymentMode: FormControl<string | null>;
  chequeNumber: FormControl<string | null>;
  type: FormControl<string | null>;
  amount: FormControl<number | null>;
  partyLedger: FormControl<string | null>;
  partyLedgerGUID: FormControl<string | null>;
  gstRegistration: FormControl<string | null>;
  companyGstRegistrationType: FormControl<string | null>;
  gstRegistrationGUID: FormControl<string | null>;
  gstRegistrationNumber: FormControl<string | null>;
  gstRegistrationState: FormControl<string | null>;
  voucherType: FormControl<string | null>;
  voucherTypeGUID: FormControl<string | null>;
  voucherSeries: FormControl<string | null>;
  voucherNumberingMethod: FormControl<string | null>;
  costCenter: FormControl<string | null>;
  costCenterGUID: FormControl<string | null>;
  processStatus: FormControl<string | null>;
  errorMsg: FormControl<string | null>;
  totalBankSetOff: FormControl<number | null>;
  totalBankSplitEntry: FormControl<number | null>;
  isDuplicate: FormControl<boolean | null>;
}
export interface IBankFile {
  id: number;
  fromDate: string;
  toDate: string;
  fileName: string;
  originalFileName: string;
  S3BucketFileLocation: string;
  uploadStatus: string;
  isProcess: number;
  lamdaProcess: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  createdByIp: string;
  updatedByIp: string;
}
export interface IBankTransaction {
  srNo?: number | null;
  id?: number | null;
  date?: Date | string | null;
  description?: string | null;
  paymentMode?: string | null;
  chequeNumber?: string | null;
  type?: string | null;
  amount?: number | null;
  partyLedger?: string | null;
  partyLedgerGUID?: string | null;
  gstRegistration?: string | null;
  companyGstRegistrationType?: string | null;
  gstRegistrationGUID?: string | null;
  gstRegistrationNumber?: string | null;
  gstRegistrationState?: string | null;
  voucherType?: string | null;
  voucherTypeGUID?: string | null;
  voucherSeries?: string | null;
  voucherNumberingMethod?: string | null;
  costCenter?: string | null;
  costCenterGUID?: string | null;
  processStatus?: string | null;
  errorMsg?: string | null;
  totalBankSetOff?: number | null;
  totalBankSplitEntry?: number | null;
  isDuplicate?: boolean | null;
}

export interface IDeleteBankTransaction extends IDeleteExpense {}

//  ------------------
export interface ISetOffFormModel extends FormControlType<IAddSetOffEntry> {}

export interface IAddSetOffEntry {
  id?: number;
  type: string;
  againstRefType: EAgainstRefModelType | null;
  refNo: string;
  date: Date | string | null;
  partyName: string;
  tallyAmt: number;
  adjustedAmt: number;
  actualAdjustedAmt?: number;
  maxAdjAmt?: number;
}
export interface IGetSetOffEntry extends IAddSetOffEntry {
  companyId: number;
  bankTransactionId: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdBy: number;
  updatedBy: string | null;
  createdByIp: string | null;
  updatedByIp: string | null;
}

export enum EBankSetOffType {
  AGAINST_REFERENCE = 'Agst Ref',
  ON_ACCOUNT = 'On Account',
  NEW_REFERENCE = 'New Ref',
  ADVANCE = 'Advance'
}

export interface ISetoffSettledAmt {
  settleAmt: number;
  refNo: string;
  againstRefType: EAgainstRefModelType;
}

export interface IGetSettleAmtModel {
  refNo: string;
  againstRefType: EAgainstRefModelType;
}
// ------------------ Bank Upload History / Bank Statement Data Interface------------------

export interface IBankStatementData {
  value: any;
  id: number;
  fromDate: string;
  toDate: string;
  fileName: string;
  originalFileName: string;
  uploadStatus: string;
  createdAt: string;
  deletedAt: any;
  bank: IListBankMain;
  countInbox: number;
  countReview: number;
  countArchive: number;
  S3BucketFileLocation: string;
  createdBy: CreatedBy;
  jobId: number;
  jobStatus: string;
}

export interface CreatedBy {
  id: number;
  displayName: string;
  email: string;
  number: string;
  password: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: any;
  leadId: number;
  createdBy: any;
  updatedBy: any;
  createdByIp: string;
  updatedByIp: any;
}

// ------------------ Split Entry Form & Interface ------------------

export interface ISplitEntryForm extends FormControlType<ISetOffEntry> {}

export interface ISetOffEntry {
  id?: number;
  partyLedger: string;
  partyLedgerGUID: string;
  amount: number;
  description?: string;
  bankSetOff: IAddSetOffEntry[];
}

export interface ISetOffDataForSplitEntry {
  id?: number;
  partyLedger: string;
  amount: number;
  bankSetOff: IGetSetOffEntry[];
  processStatus: string;
  transactionDate: string | Date;
}

//  --------------- Enum

export enum BANK_TRANSACTION_TYPE {
  PAYMENT = 'PAYMENT',
  RECEIPT = 'RECEIPT',
  CONTRA = 'CONTRA'
}

export enum PAYMENT_MODE {
  ONLINE = 'ONLINE',
  CASH = 'CASH',
  CHEQUE = 'CHEQUE'
}

export interface IStatementUploadForm {
  bank: FormControl<null | number>;
  dateRange: FormControl<null | string>;
  name: FormControl<null | string>;
  size: FormControl<null | number>;
  type: FormControl<null | string>;
  pageCount: FormControl<null | number>;
  fromPage: FormControl<null | number>;
  toPage: FormControl<null | number>;
  headerPageNo: FormControl<null | number>;
  file: FormControl<null | File>;
  pageType: FormControl<null | EPageType>;
  password: FormControl<null | string>;
}

export interface IBulkUpdateForm {
  transactionType: FormControl<string | null>;
  partyLedger: FormControl<string | null>;
  partyLedgerGUID: FormControl<string | null>;
  isRemovePartyLedger: FormControl<boolean | null>;
  costCenter: FormControl<string | null>;
  costCenterGUID: FormControl<string | null>;
  gstRegistration: FormControl<string | null>;
  gstRegistrationGUID: FormControl<string | null>;
  voucherType: FormControl<string | null>;
  voucherTypeGUID: FormControl<string | null>;
  voucherSeries: FormControl<string | null>;
  gstRegistrationNumber: FormControl<string | null>;
  gstRegistrationState: FormControl<string | null>;
  companyGstRegistrationType: FormControl<string | null>;
}

export interface IBulkUpdate {
  id: number[];
  transactionType: string;
  partyLedger: string;
  partyLedgerGUID: string;
  voucherType: string;
  voucherTypeGUID: string;
  voucherSeries: string;
  gstRegistration: string;
  gstRegistrationGUID: string;
  costCenter: string;
  costCenterGUID: string;
  gstRegistrationNumber: string;
  gstRegistrationState: string;
  companyGstRegistrationType: string;
  companyId: number;
}

export interface IPushToReview {
  records: ITransactionsToUpdate[];
  status: string;
  companyId: number;
}

export interface ITransactionsToUpdate {
  id: number | null;
  voucherType: string | null;
  voucherTypeGUID: string | null;
  voucherSeries: string | null;
}

export interface IFilterEvent {
  checked: boolean;
  originalEvent: Event;
}

//  bank setoff config form

export interface IBankSetOffConfig {
  companyId?: number;
  setOffType: string;
}

export interface IBankSetOffConfigForm extends FormControlType<IBankSetOffConfig> {}

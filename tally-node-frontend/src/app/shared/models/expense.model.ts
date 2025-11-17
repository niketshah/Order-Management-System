import { EExpenseType, EInvoiceSource, EInvoiceStatus, FormControlType } from './common.model';

export interface IExpenses {
  id: number;
  srNo: number;
  status: string;
  source: string;
  invoiceDate: string;
  invoiceNo: string;
  partyName: string;
  baseTotal: string;
  subTotal: string;
  CGST: string;
  SGST: string;
  IGST: string;
  TCS: string;
  grandTotal: string;
  createdAt: Date;
  updatedAt: Date;
  createdByUser: {
    displayName: string;
  };
  S3BucketFileLocation: string;
  originalFileName: string;
  fileType: string;
  jobId: number;
  jobStatus: string;
  processStatus: string;
  isDuplicate: boolean;
  expenseType: EExpenseType;
  errorMsg: string;
}

export enum EExpenseListType {
  INBOX = 'inbox',
  REVIEW = 'review',
  ARCHIVE = 'archive'
}

export interface IExpense {
  id: number;
  processStatus: EInvoiceStatus;
  voucherType: string;
  voucherTypeGUID: string;
  voucherDate: Date | string;
  voucherNumber: string;
  invoiceDate: Date | string;
  invoiceNo: string;
  purchaseExpenseLedger: string;
  purchaseExpenseLedgerGUID: string;
  gstRegistration: string;
  gstRegistrationGUID: string;
  gstRegistrationNumber: string;
  gstRegistrationPOS: string;
  gstRegistrationState: string;
  voucherNumberSerial: string;
  voucherNumberingMethod: string;
  partyName: string;
  partyMailingAddress: string;
  partyAddressLine1: string;
  partyAddressLine2: string;
  partyAddressLine3: string;
  partyAddressLine4: string;
  partyAddressLine5: string;
  state: string;
  partyPinCode: string;
  partyCountry: string;
  partyPOS: string;
  partyGstRegistrationType: string;
  companyGstRegistrationType: string;
  partyGSTIN: string;
  partyGSTINFromOCR: string;
  partyLedger: string;
  partyLedgerGUID: string;
  costCenter: string;
  costCenterGUID: string;
  expenseType: number;
  narration: string;
  baseTotal: number;
  subTotal: number;
  CGST: number;
  SGST: number;
  IGST: number;
  itemBaseTotal: number;
  itemSubTotal: number;
  itemCGST: number;
  itemSGST: number;
  itemIGST: number;
  addItemSubTotal: number;
  addItemBaseTotal: number;
  addItemCGST: number;
  addItemSGST: number;
  addItemIGST: number;
  gstSubTotal: number;
  TCS: number;
  TDS: number;
  roundOfLedger: string;
  roundOfLedgerGUID: string;
  roundOfAmount: number;
  isRoundOfCleared: boolean;
  grandTotal: number;
  expenseAddItemDetails: IExpenseAdditionalItems[];
  expenseDetails: IExpenseDetails[];
  expenseTdsDetails: IExpenseTdsDetails[];
  expenseTcsDetails: IExpenseTcsDetails[];
  expenseGstDetails: IExpenseGstDetails[];
  path: string;
  fileExtension: string;
  source: EInvoiceSource;
}

export interface IExpenseGstDetails {
  id: number;
  CGSTLedger: string;
  SGSTLedger: string;
  IGSTLedger: string;
  CGSTLedgerGUID: string;
  SGSTLedgerGUID: string;
  IGSTLedgerGUID: string;
  CGSTRate: number;
  SGSTRate: number;
  IGSTRate: number;
  CGSTAmount: number;
  SGSTAmount: number;
  IGSTAmount: number;
  subTotal: number;
}
export interface IExpenseTcsDetails {
  id: number;
  ledger: string;
  ledgerGUID: string;
  assessableValue: number;
  rate: number;
  amount: number;
}

export interface IExpenseTdsDetails extends IExpenseTcsDetails {}

export interface IExpenseDetails {
  id: number;
  purchaseExpenseName: string;
  purchaseExpenseLedger: string;
  purchaseExpenseLedgerGUID: string;
  description: string;
  hsnSacCode: string;
  amount: number;
  GSTRate: number;
  CGSTRate: number;
  CGSTAmount: number;
  SGSTRate: number;
  SGSTAmount: number;
  IGSTRate: number;
  IGSTAmount: number;
  isItcInEligible: boolean;
  isRcmApplicable: boolean;
  taxabilityType: string;
  subTotal: number;
  stockItemLedger: string;
  stockItemLedgerGUID: string;
  stockItemUnit: string;
  quantity: number;
  rate: number;
  discount: number;
}

export interface IExpenseAdditionalItems {
  id: number;
  taxableValue: boolean;
  additionalItemName: string;
  ledgerName: string;
  ledgerNameGUID: string;
  amount: number;
  GSTRate: number;
  CGSTRate: number;
  CGSTAmount: number;
  SGSTRate: number;
  SGSTAmount: number;
  IGSTRate: number;
  IGSTAmount: number;
  subTotal: number;
}

export interface IExpenseGstDetailsForm extends FormControlType<IExpenseGstDetails> {}

export interface IExpenseAdditionalItemsForm extends FormControlType<IExpenseAdditionalItems> {}

export interface IExpenseDetailsForm extends FormControlType<IExpenseDetails> {}

export interface IExpenseTdsTcsForm extends FormControlType<IExpenseTcsDetails> {}

export interface IExpenseForm extends FormControlType<IExpense> {}

export interface IDeleteExpense {
  id: number[];
  companyId: number;
}
export interface IPushToReview {
  id: number[];
  status: string;
  companyId: number;
}

export enum EItemFieldName {
  STOCK_LEDGER = 'Stock Item Ledger',
  C_SGST_RATE = 'C and S GST',
  IGST_RATE = 'IGST',
  ITC = 'ITC Eligible',
  RCM = 'RCM Applicable',
  DISCOUNT = 'Discount',
  TAXABILITY_TYPE = 'Taxability Type',
  ADDITIONAL_LEDGER = 'Additional ledger'
}

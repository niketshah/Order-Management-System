import { FormGroup } from '@angular/forms';
import { EExpenseType, EInvoiceStatus, FormControlType, Nullable } from './common.model';

export interface IBulkExpense {
  id: number;
  srNo: number;
  processStatus: EInvoiceStatus;
  voucherType: string;
  voucherTypeGUID: string;
  voucherDate: string | Date;
  voucherNumber: string;
  invoiceDate: string | Date;
  invoiceNo: string;
  purchaseExpenseLedger: string;
  purchaseExpenseLedgerGUID: string;
  gstRegistration: string;
  gstRegistrationNumber: string;
  gstRegistrationPOS: string;
  gstRegistrationState: string;
  gstRegistrationGUID: string;
  voucherNumberSerial: string;
  voucherNumberingMethod: string;
  partyName: string;
  partyPOS: string;
  partyMailingAddress: string;
  partyAddressLine1: string;
  partyAddressLine2: string;
  partyAddressLine3: string;
  partyAddressLine4: string;
  partyAddressLine5: string;
  state: string;
  partyPinCode: string;
  partyCountry: string;
  partyGstRegistrationType: string;
  companyGstRegistrationType: string;
  partyGSTIN: string;
  partyGSTINFromOCR: string;
  partyLedger: string;
  partyLedgerGUID: string;
  costCenter: string;
  costCenterGUID: string;
  expenseType: EExpenseType;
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
  gstSubTotal: number;
  TCS: number;
  TDS: number;
  roundOfLedger: string;
  roundOfLedgerGUID: string;
  roundOfAmount: number;
  isRoundOfCleared: boolean;
  grandTotal: number;
  pushInvoice: number;
  narration: string;
  errorMsg: string;
  isTallyProcessing: boolean;
  bulkFileId: number;
  createdAt: string | Date;
  expenseDetails: IExpenseDetails[];
  expenseTdsDetails: ExpenseTdsDetails;
  expenseTcsDetails: ExpenseTcsDetails;
  isValid: boolean;
}

export interface ExpenseTdsDetails {
  id: number;
  ledger: string;
  ledgerGUID: string;
  assessableValue: number;
  rate: number;
  amount: number;
}

export interface ExpenseTcsDetails extends ExpenseTdsDetails {}

export interface IBulkExpenseTDSForm extends FormControlType<ExpenseTdsDetails> {}
export interface IBulkExpenseTCSForm extends FormControlType<ExpenseTcsDetails> {}

export interface IBulkExpenseDetailsForm extends FormControlType<IExpenseDetails> {}

export interface IBulkExpenseForm extends Omit<FormControlType<IBulkExpense>, 'expenseTdsDetails' | 'expenseTcsDetails'> {
  expenseTdsDetails: FormGroup<IBulkExpenseTDSForm>;
  expenseTcsDetails: FormGroup<IBulkExpenseTCSForm>;
}

export interface IExpenseDetails {
  id: number;
  purchaseExpenseName: string;
  purchaseExpenseLedger: string;
  purchaseExpenseLedgerGUID: string;
  description: string;
  hsnSacCode: string;
  amount: number;
  GSTRate: number;
  CGSTLedger: string | null;
  SGSTLedger: string | null;
  IGSTLedger: string | null;
  CGSTLedgerGUID: string | null;
  SGSTLedgerGUID: string | null;
  IGSTLedgerGUID: string | null;
  CGSTRate: number;
  SGSTRate: number;
  IGSTRate: number;
  CGSTAmount: number;
  SGSTAmount: number;
  IGSTAmount: number;
  subTotal: number;
  stockItemLedger: string;
  stockItemLedgerGUID: string;
  stockItemUnit: string;
  quantity: number;
  rate: number;
  discount: number;
  isItcInEligible: boolean;
  isRcmApplicable: boolean;
  taxabilityType: string;
}

export interface IDeleteExpense {
  id: number[];
  companyId: number;
}
export interface IPushToReview {
  id: number[];
  status: string;
  companyId: number;
}

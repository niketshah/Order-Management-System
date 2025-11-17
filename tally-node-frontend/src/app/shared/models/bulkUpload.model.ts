import { FormControl } from '@angular/forms';
import { EExpenseType, FormControlType } from './common.model';
import { ESaleType } from './sales.model';
import { EInvoiceModuleType } from './invoice.model';

export enum EInvoiceType {
  WITHOUT_ITEM = 1,
  WITH_ITEM = 2,
  JOURNAL = 3
}

export enum EModuleType {
  EXPENSE = 1,
  SALES = 2,
  INVOICE = 3
}

export interface IBulkUpload {
  file: File;
  invoiceType: EInvoiceType;
  module: EModuleType;
  headers: string[];
}

export interface IBulkUploadForm extends Omit<FormControlType<IBulkUpload>, 'headers'> {
  headers: FormControl<string[] | null>;
}

export interface IBulkUploadColumns {
  id: string;
  invoiceDate: string;
  invoiceNumber: string;
  partyName: string;
  consigneeName: string;
  branchName: string;
  GSTIN: string;
  itemName: string;
  hsnCode: string;
  rate: string;
  quantity: string;
  discount: string;
  freightDiscount: string;
  launchDiscount: string;
  amount: string;
  CGSTRate: string;
  CGSTAmount: string;
  SGSTRate: string;
  SGSTAmount: string;
  IGSTRate: string;
  IGSTAmount: string;
  dispatchDocNo: string;
  dispatchThru: string;
  dispatchRH: string;
  destinationRH: string;
  transporterName: string;
  vehicleNumber: string;
  total: string;

  // Invoice fields
  billToName: string;
  partyGSTIN: string;
  partyContact: string;
  partyEmail: string;
  partyPAN: string;
  partyAddress1: string;
  partyCity: string;
  partyState: string;
  partyPincode: string;
}

export interface IBulkUploadColumnsForm extends FormControlType<IBulkUploadColumns> { }

export interface IBulkFiles {
  id: number;
  fileName: string;
  originalFileName: string;
  createdAt: string;
  createdBy: { displayName: string };
  updatedBy: { displayName: string };
  url: string;
  status: string;
  errorMessage: string;
  invoiceType: EExpenseType | ESaleType | EInvoiceModuleType;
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

export enum EItemFieldName {
  STOCK_LEDGER = 'Stock Item Ledger',
  C_SGST_RATE = 'C and S GST',
  IGST_RATE = 'IGST',
  ITC = 'ITC Eligible',
  RCM = 'RCM Applicable',
  TAXABILITY_TYPE = 'Taxability Type',
  ADDITIONAL_LEDGER = 'Additional ledger'
}

export interface BulkExpenseFilter {
  invoiceDate: [Date, Date] | null;
  searchInvoiceDateFrom: string | null;
  searchInvoiceDateTo: string | null;
  searchInvoiceNumber: string | null;
  searchPartyName: string | null;
  searchPartyLedger: string | null;
  searchPartyLedgerGUID: string | null;
  searchPartyGSTIN: string | null;
  searchPurchaseExpenseName: string | null;
  searchPurchaseExpenseLedger: string | null;
  searchPurchaseExpenseLedgerGUID: string | null;
  searchSaleName: string | null;
  searchSaleLedger: string | null;
  searchSaleLedgerGUID: string | null;
  searchAdditionalLedger: string | null;
  searchAdditionalLedgerGUID: string | null;
  searchStockLedger: string | null;
  searchStockLedgerGUID: string | null;
  searchBaseAmountFrom: number | null;
  searchBaseAmountTo: number | null;
  searchCGSTRate: number | null;
  searchSGSTRate: number | null;
  searchIGSTRate: number | null;
  searchTotalAmountFrom: number | null;
  searchTotalAmountTo: number | null;
  searchTDSRate: number | null;
  searchTCSRate: number | null;
  searchNarration: string | null;
}
export interface IBulkFilterForm extends FormControlType<BulkExpenseFilter> { }

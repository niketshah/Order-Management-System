import { FormGroup } from '@angular/forms';
import { EInvoiceStatus, FormControlType, Nullable } from './common.model';
import { ESaleType } from './sales.model';

export interface IBulkSales {
  id: number;
  srNo: number;
  processStatus: EInvoiceStatus;
  voucherType: string;
  voucherTypeGUID: string;
  voucherDate: string | Date;
  voucherNumber: string;
  invoiceDate: string | Date;
  invoiceNo: string;
  saleLedger: string;
  saleLedgerGUID: string;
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
  saleType: ESaleType;
  consigneeName: string;
  consigneeGSTINFromOCR: string;
  freightDiscountTotal: number;
  freightDiscountLedger: string;
  freightDiscountLedgerGUID: string;
  launchDiscountTotal: number;
  launchDiscountLedger: string;
  launchDiscountLedgerGUID: string;
  consigneeLedger: string;
  consigneeLedgerGUID: string;
  consigneeGSTIN: string;
  consigneeMailingAddress: string;
  consigneeAddressLine1: string;
  consigneeAddressLine2: string;
  consigneeAddressLine3: string;
  consigneeAddressLine4: string;
  consigneeAddressLine5: string;
  consigneeState: string;
  consigneeCountry: string;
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
  saleDetails: ISaleDetails[];
  saleTdsDetails: SaleTdsDetails;
  saleTcsDetails: SaleTcsDetails;
  isValid: boolean;
  godown: string;
  godownGUID: string;
}

export interface SaleTdsDetails {
  id: number;
  ledger: string;
  ledgerGUID: string;
  assessableValue: number;
  rate: number;
  amount: number;
}

export interface SaleTcsDetails extends SaleTdsDetails {}

export interface IBulkSaleTDSForm extends FormControlType<SaleTdsDetails> {}
export interface IBulkSaleTCSForm extends FormControlType<SaleTcsDetails> {}

export interface IBulkSaleDetailsForm extends FormControlType<ISaleDetails> {}

export interface IBulkSaleForm extends Omit<FormControlType<IBulkSales>, 'saleTdsDetails' | 'saleTcsDetails'> {
  saleTdsDetails: FormGroup<IBulkSaleTDSForm>;
  saleTcsDetails: FormGroup<IBulkSaleTCSForm>;
}

export interface ISaleDetails {
  id: number;
  saleName: string;
  saleLedger: string;
  saleLedgerGUID: string;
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
  freightDiscount: number;
  launchDiscount: number;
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

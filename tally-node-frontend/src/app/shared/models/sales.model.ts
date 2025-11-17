import { EInvoiceSource, EInvoiceStatus, FormControlType } from './common.model';

export enum ESalesListType {
  INBOX = 'inbox',
  REVIEW = 'review',
  ARCHIVE = 'archive'
}
export enum ESaleType {
  WITHOUT_ITEM = 1,
  WITH_ITEM = 2,
  JOURNAL = 3
}

export interface IDeleteSale {
  id: number[];
  companyId: number;
}
export interface IPushToReviewSale {
  id: number[];
  status: string;
  companyId: number;
}

export interface ISales {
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
  saleType: ESaleType;
  errorMsg: string;
}

export interface ISale {
  id: number;
  processStatus: EInvoiceStatus;
  voucherType: string;
  voucherTypeGUID: string;
  voucherDate: Date | string;
  voucherNumber: string;
  invoiceDate: Date | string;
  invoiceNo: string;
  saleLedger: string;
  saleLedgerGUID: string;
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
  godown: string;
  godownGUID: string;
  saleType: ESaleType;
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
  saleAddItemDetails: ISaleAdditionalItems[];
  saleDetails: ISaleDetails[];
  saleTdsDetails: ISaleTdsDetails[];
  saleTcsDetails: ISaleTcsDetails[];
  saleGstDetails: ISaleGstDetails[];
  path: string;
  fileExtension: string;
  source: EInvoiceSource;
}
export interface ISaleGstDetails {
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
export interface ISaleTcsDetails {
  id: number;
  ledger: string;
  ledgerGUID: string;
  assessableValue: number;
  rate: number;
  amount: number;
}

export interface ISaleTdsDetails extends ISaleTcsDetails {}

export interface ISaleDetails {
  id: number;
  saleName: string;
  saleLedger: string;
  saleLedgerGUID: string;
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

export interface ISaleAdditionalItems {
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

export interface ISaleForm extends FormControlType<ISale> {}

export interface ISaleGstDetailsForm extends FormControlType<ISaleGstDetails> {}

export interface ISaleTcsDetailsForm extends FormControlType<ISaleTcsDetails> {}

export interface ISaleTdsDetailsForm extends FormControlType<ISaleTdsDetails> {}

export interface ISaleDetailsForm extends FormControlType<ISaleDetails> {}

export interface ISaleAdditionalItemsForm extends FormControlType<ISaleAdditionalItems> {}

export enum EItemFieldName {
  STOCK_LEDGER = 'Stock Item Ledger',
  C_SGST_RATE = 'C and S GST',
  IGST_RATE = 'IGST',
  RCM = 'RCM Applicable',
  DISCOUNT = 'Discount',
  TAXABILITY_TYPE = 'Taxability Type',
  ADDITIONAL_LEDGER = 'Additional ledger'
}

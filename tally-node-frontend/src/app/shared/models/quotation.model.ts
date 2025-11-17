import { EInvoiceSource, EInvoiceStatus, EQuotationStatus, FormControlType } from './common.model';

export enum EQuotationType {
  WITHOUT_JOURNAL_ITEM = 1,
  WITH_ITEM = 2
}

export interface IDeleteQuotation {
  id: number[];
  companyId: number;
}

export interface IQuotations {
  id: number;
  status: string;
  quotationDate: string;
  quotationNo: string;
  partyName: string;
  version: number;
  baseTotal: string;
  subTotal: string;
  CGST: string;
  SGST: string;
  IGST: string;
  prefix: string;
  suffix: string;
  gstSubTotal: string;
  grandTotal: string;
  createdAt: Date;
  updatedAt: Date;
  createdByUser: {
    displayName: string;
  };
  processStatus: EQuotationStatus;
  quotationType: EQuotationType;
  invoiceId: number | null;
  originalQuotationId: number;
}

export interface IQuotation {
  id: number;
  processStatus: EQuotationStatus;
  seriesName: string;
  gstRegistration: string;
  gstRegistrationGUID: string;
  prefix: string;
  suffix: string;
  quotationDate: Date | string;
  quotationNo: string;
  partyName: string;
  partyGSTIN: string;
  partyAddress: string;
  partyPhone: string;
  partyEmail: string;
  validUpto: Date | string;
  version: number;
  quotationType: EQuotationType;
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
  roundOfAmount: number;
  grandTotal: number;
  originalQuotationId: number;
  quotationItemDetails: IQuotationItemDetails[];
  quotationAddItemDetails: IQuotationAdditionalItems[];
}

export interface IQuotationItemDetails {
  id: number;
  itemName: string;
  itemNameGUID: string;
  description: string;
  hsnSacCode: string;
  stockItemUnit: string;
  quantity: number;
  rate: number;
  discount: number;
  amount: number;
  GSTRate: number;
  GSTAmount: number;
  CGSTRate: number;
  CGSTAmount: number;
  SGSTRate: number;
  SGSTAmount: number;
  IGSTRate: number;
  IGSTAmount: number;
  subTotal: number;
}

export interface IQuotationAdditionalItems {
  id: number;
  taxableValue: boolean;
  additionalItemName: string;
  additionalItemNameGUID: string;
  amount: number;
  GSTRate: number;
  GSTAmount: number;
  CGSTRate: number;
  CGSTAmount: number;
  SGSTRate: number;
  SGSTAmount: number;
  IGSTRate: number;
  IGSTAmount: number;
  subTotal: number;
}

export interface IQuotationForm extends FormControlType<IQuotation> {}

export interface IQuotationItemDetailsForm extends FormControlType<IQuotationItemDetails> {}

export interface IQuotationAdditionalItemsForm extends FormControlType<IQuotationAdditionalItems> {}

export interface IQuotationNoSequenceResModel {
  nextQuotationNo: string;
  quotationNoDigit: number;
  isNewSequence: boolean;
  subSeriesName: string | null;
  prefix: string;
  suffix: string;
}

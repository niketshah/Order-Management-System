import { FormGroup } from '@angular/forms';
import { FormControlType, Nullable } from './common.model';
import { EInvoiceModuleType } from './invoice.model';

export interface IBulkInvoice {
  id: number;
  srNo: number;
  saleId: number;
  voucherType: string;
  voucherTypeGUID: string;
  voucherNumberSerial: string;
  voucherNumberSerialOriginal: string;
  date: string | Date;
  billNo: string;
  billNoOriginal: string;
  invoiceNo: string;
  invoiceNoOriginal: string;
  companyName: string;
  companyGstRegistration: string;
  companyGstRegistrationGUID: string;
  companyGSTIN: string;
  companyContactNo: string;
  companyEmail: string;
  companyPAN: string;
  companyStateId: number;
  companyAdd1: string;
  companyAdd2: string;
  companyCity: string;
  companyPin: string;
  partyName: string;
  partyGSTIN: string;
  partyContactNo: string;
  partyEmail: string;
  partyPAN: string;
  partyStateId: number;
  partyAdd1: string;
  partyAdd2: string;
  partyCity: string;
  partyPin: string;
  shipToName: string;
  shipToGSTIN: string;
  shipToContactNo: string;
  shipToEmail: string;
  shipToPAN: string;
  shipToStateId: number;
  shipToAdd1: string;
  shipToAdd2: string;
  shipToCity: string;
  shipToPin: string;
  remarks: string;
  errorMsg: string;
  baseTotal: number;
  subTotal: number;
  CGST: number;
  SGST: number;
  IGST: number;
  TCS: number;
  itemBaseTotal: number;
  itemSubTotal: number;
  itemCGST: number;
  itemSGST: number;
  itemIGST: number;
  addItemBaseTotal: number;
  addItemSubTotal: number;
  addItemCGST: number;
  addItemSGST: number;
  addItemIGST: number;
  gstSubTotal: number;
  roundOfAmount: number;
  grandTotal: number;
  invoiceItemDetails: IInvoiceItemDetails[];
  invoiceTcsDetails: IInvoiceTcsDetails;
  invoiceType: EInvoiceModuleType;
}

export interface IInvoiceItemDetails {
  id: number;
  itemName: string;
  itemNameGUID: string;
  description: string;
  hsnSacCode: string;
  stockItemUnit: string;
  amount: number;
  GSTRate: number;
  CGSTRate: number;
  CGSTAmount: number;
  SGSTRate: number;
  SGSTAmount: number;
  IGSTRate: number;
  IGSTAmount: number;
  subTotal: number;
  quantity: number;
  rate: number;
  discount: number;
}

export interface IInvoiceTcsDetails {
  id: number;
  ledger: string;
  ledgerGUID: string;
  assessableValue: number;
  rate: number;
  amount: number;
}

export interface IBulkInvoiceForm extends Omit<FormControlType<IBulkInvoice>, 'invoiceTcsDetails'> {
  invoiceTcsDetails: FormGroup<IBulkInvoiceTcsForm>;
}
export interface IBulkInvoiceItemForm extends FormControlType<IInvoiceItemDetails> {}
export interface IBulkInvoiceTcsForm extends FormControlType<IInvoiceTcsDetails> {}

export interface IBulkInvoiceUpdate extends Omit<IBulkInvoice, 'invoiceTcsDetails'> {
  invoiceTcsDetails: Nullable<IInvoiceTcsDetails>;
}

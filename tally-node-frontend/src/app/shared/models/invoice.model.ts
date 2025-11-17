import { FormControlType } from './common.model';

export enum EInvoiceModuleType {
  WITHOUT_JOURNAL_ITEM = 1,
  WITH_ITEM = 2
}
export enum EBulkInvoiceSampleType {
  WITHOUT_JOURNAL_ITEM = 'Without Item / Journal Invoice',
  WITH_ITEM = 'With Item Invoice'
}

export interface IInvoices {
  id: number;
  status: string;
  invoiceNo: string;
  date: string;
  partyName: string;
  baseTotal: number;
  subTotal: number;
  CGST: number;
  SGST: number;
  IGST: number;
  grandTotal: number;
  errorMsg: string;
  eWayBillId: number;
  eWayBillNo: string;
  eInvoiceId: number;
  ackNo: string;
  ackDate: string;
  irn: string;
  createdAt: Date;
  updatedAt: Date;
  saleId: number;
  createdByUser: {
    displayName: string;
  };
}

export interface IInvoice {
  id: number;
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
  isShipToEnabled: boolean;
  isShipToSameAsBillTo: boolean;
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
  poNo: string;
  poDate: string | Date;
  challanNo: string;
  challanDate: string | Date;
  vehicleNo: string;
  creditDays: number;
  transName: string;
  lrNo: string;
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
  eWayBillId: number;
  ewayBillNo: string;
  ewayBillDate: string;
  validUpto: string;
  eInvoiceId: number;
  ackNo: string;
  ackDate: string;
  irn: string;
  isEWayCreatedFromEInvoice: boolean;
  invoiceItemDetails: IInvoiceItemDetails[];
  invoiceAddItemDetails: IInvoiceAdditionalItems[];
  invoiceTcsDetails: IInvoiceTcsDetails[];
  isCreatedFromEInvoice: boolean;
  cancelDate: Date;
  isGenerateEWayBill: boolean;
  supplyType: string;
  subType: string;
  docType: string;
  transactionType: string;
  dispatchFrom: string;
  dispatchFromGUID: string;
  dispatchFromGSTIN: string;
  dispatchFromAdd1: string;
  dispatchFromAdd2: string;
  dispatchFromAdd3: string;
  dispatchFromAdd4: string;
  dispatchFromAdd5: string;
  dispatchFromPin: string;
  dispatchFromState: string;
  transporterId: string;
  distance: number;
  mode: string;
  vehicleType: string;
  transDocNo: string;
  transDocDate: Date | string;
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

export interface IInvoiceAdditionalItems {
  id: number;
  taxableValue: boolean;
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

export interface IInvoiceAdditionalItemsForm extends FormControlType<IInvoiceAdditionalItems> {}

export interface IInvoiceItemDetailsForm extends FormControlType<IInvoiceItemDetails> {}

export interface IInvoiceForm extends FormControlType<IInvoice> {}

export interface IInvoiceTcsDetails {
  id: number;
  ledger: string;
  ledgerGUID: string;
  assessableValue: number;
  rate: number;
  amount: number;
}

export interface IInvoiceTcsDetailForm extends FormControlType<IInvoiceTcsDetails> {}

export interface IDeleteInvoice {
  id: number[];
  companyId: number;
}

export enum EItemFieldName {
  STOCK_LEDGER = 'Stock Item Ledger',
  C_SGST_RATE = 'C and S GST',
  IGST_RATE = 'IGST',
  ADDITIONAL_LEDGER = 'Additional ledger'
}
export enum EInvoiceListType {
  INBOX = 'inbox'
}

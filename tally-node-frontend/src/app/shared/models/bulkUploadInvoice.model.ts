import { FormControl } from '@angular/forms';
import { EModuleType } from './bulkUpload.model';
import { FormControlType } from './common.model';
import { EInvoiceModuleType } from './invoice.model';

export interface IBulkUploadInvoice {
  file: File;
  invoiceType: EInvoiceModuleType;
  module: EModuleType;
  headers: string[];
}

export interface IBulkUploadInvoiceForm extends Omit<FormControlType<IBulkUploadInvoice>, 'headers'> {
  headers: FormControl<string[] | null>;
}
export interface IBulkUploadInvoiceColumnsForm extends FormControlType<IBulkUploadInvoiceColumns> {}

export interface IBulkUploadInvoiceColumns {
  id: string;

  srNo: string;
  invoiceDate: string;

  partyName: string;
  GSTIN: string;
  contact: string;
  email: string;
  pan: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  pinCode: string;

  consigneeName: string;
  consigneeGSTIN: string;
  consigneeContact: string;
  consigneeEmail: string;
  consigneePan: string;
  consigneeAddress1: string;
  consigneeAddress2: string;
  consigneeCity: string;
  consigneeState: string;
  consigneePinCode: string;

  // 🔹 Item Details
  itemName: string;
  itemDescription: string;
  hsnCode: string;
  unit: string;

  amount: string;
  GSTRate: string;
  CGSTRate: string;
  CGSTAmount: string;
  SGSTRate: string;
  SGSTAmount: string;
  IGSTRate: string;
  IGSTAmount: string;
  total: string;
  quantity: string;
  rate: string;
  discount: string;

  TCSRate: string;
  TCSAmount: string;

  // 🔹 Other Details
  remarks: string;
  grandTotal: string;
}

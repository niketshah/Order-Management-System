import { FormControl } from '@angular/forms';

export interface IDocumentGroupingListModel {
  label: string;
  value: IDocumentGroupingType;
}

export type IDocumentGroupingType = 'by-month' | 'by-party';

export interface IMyDocumentFormModel {
  type: FormControl<EMyDocumentType>;
  groupBy: FormControl<IDocumentGroupingType>;
}

export enum EMyDocumentType {
  EXPENSE = 1,
  SALES = 2,
  BANK = 3
}

export interface IDocumentGroupListModel {
  groupKey: string;
  count: number;
}

export interface IDocumentListModel {
  id: number;
  invoiceNo: string;
  invoiceDate: string;
  baseTotal: string;
  subTotal: string;
  grandTotal: string;
  CGST: string;
  SGST: string;
  IGST: string;
  createdAt: string;
  S3BucketFileLocation: string;
  originalFileName: string;
  fileType: string;
  fromDate?: string;
  toDate?: string;
  bankLedger?: string;
}

export interface IDocumentListFilterFormModel {
  type: EMyDocumentType;
  groupBy: IDocumentGroupingType;
  groupKey: string;
  page: number;
  limit: number;
  fromDate: string | null;
  toDate: string | null;
  originalFileName?: string | null;
  invoiceNo?: string | null;
  searchToBaseTotal?: number | null;
  searchFromBaseTotal?: number | null;
  searchFromSubTotal?: number | null;
  searchToSubTotal?: number | null;
  searchInvoiceToDate?: string | null;
  searchInvoiceFromDate?: string | null;
  searchFromGrandTotal?: number | null;
  searchToGrandTotal?: number | null;
  searchFromGST?: number | null;
  searchToGST?: number | null;
  bankLedger?: string | null;
}

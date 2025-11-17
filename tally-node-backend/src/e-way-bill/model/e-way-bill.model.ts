import { IGenerateEInvoiceModel } from 'src/e-invoice/model/e-invoice.model';

export interface IGenerateEWayBillModel {
  ewbNo?: number;
  ewayBillDate?: string;
  supplyType: string;
  subSupplyType: number;
  subSupplyDesc: string;
  docType: string;
  docNo: string;
  docDate: string; // DD/MM/YYY;
  fromGstin: string;
  fromTrdName: string;
  fromAddr1: string;
  fromAddr2: string;
  fromPlace: string;
  fromPincode: number;
  actFromStateCode: number;
  fromStateCode: number;
  toGstin: string;
  toTrdName: string;
  toAddr1: string;
  toAddr2: string;
  toPlace: string;
  toPincode: number;
  actToStateCode: number;
  toStateCode: number;
  totalValue: number;
  cgstValue: number;
  sgstValue: number;
  igstValue: number;
  cessValue: number;
  cessNonAdvolValue: number;
  totInvValue: number;
  transporterId: string;
  transporterName: string;
  transDocNo: string;
  transMode: number;
  transDistance: number;
  transDocDate: string;
  vehicleNo: string;
  vehicleType: string;
  otherValue: number;
  transactionType: number;
  itemList: IGenerateEWayBillItemListModel[];
  VehiclListDetails?: {
    updMode: string;
    vehicleNo: string;
    fromPlace: string;
    fromState: number;
    tripshtNo: number;
    userGSTINTransin: string;
    enteredDate: string;
    transMode: string;
    transDocNo: string;
    transDocDate: string;
    groupNo: number;
  }[];
}

export interface IGenerateEWayBillItemListModel {
  productName: string;
  productDesc: string;
  hsnCode: string;
  quantity: number;
  qtyUnit: string;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  taxableAmount: number;
  cessRate: number;
  cessNonadvol: number;
}

export interface InvoicePrintEWayBillDto extends IGenerateEWayBillModel {
  fromAddr: string;
  toAddr: string;
  fromGstStateName: string;
  toGstStateName: string;
  invoiceNo: string;
  invoiceDate: string;
  shipToTrdName: string;
  shipToGstin: string;
  shipToAddr: string;
  shipToGstStateName: string;
  itemList: InvoicePrintEWayBillItemDto[];
  transactionTypeNm: string;
  shipToCity: string;
  supplyTypeNm: string;
  documentTypeNm: string;
  subTypeNm: string;
  qrCode: string;
  barCode: string;
  transModeNm: string;
  irnNo: string;
}

export interface InvoicePrintEWayBillItemDto extends IGenerateEWayBillItemListModel {
  gst: number;
  gstAmt: number;
}

export interface InvoicePrintEInvoiceDto extends IGenerateEInvoiceModel {
  docTypeName: string;
  sellerStateNm: string;
  buyerStateNm: string;
  dispatchStateNm: string;
  printDate: string;
  qrCode: string;
  EwbNo: number;
  EwbDt: string;
  EwbValidTill: string;
  barCode: string;
  totalDiscount: number;
}

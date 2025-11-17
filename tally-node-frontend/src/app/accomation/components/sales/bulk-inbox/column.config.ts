import { ESaleType } from '../../../../shared/models/sales.model';

export enum IParentColumns {
  BASIC_DETAILS = 'basicDetails',
  ITEM_DETAILS = 'itemDetails',
  TDS_DETAILS = 'tdsDetails',
  TCS_DETAILS = 'tcsDetails',
  OTHER_DETAILS = 'otherDetails'
}

export interface IColumnConfig {
  header: string;
  field: string;
  order: number;
  parent: IParentColumns;
  isDefault: boolean;
  partialDefault?: boolean;
}
export interface IParentColumnConfig {
  header: string;
  field: IParentColumns;
  order: number;
  isActive?: boolean;
  children: number;
  defaultChildren: number;
  isDefault: boolean;
}

export const getColumns = (
  invoiceType?: ESaleType,
  moreThenOneRegistration: boolean = false,
  isMoreThenOneGodown: boolean = false,
  isSapOrganization: boolean = false
): IColumnConfig[] => {
  return [
    { header: 'Invoice Date', field: 'invoiceDate', parent: IParentColumns.BASIC_DETAILS, order: 1, isDefault: true },
    { header: 'Invoice No.', field: 'invoiceNo', parent: IParentColumns.BASIC_DETAILS, order: 2, isDefault: true },
    { header: 'Voucher Date', field: 'voucherDate', parent: IParentColumns.BASIC_DETAILS, order: 3, isDefault: false },
    { header: 'Voucher No.', field: 'voucherNumber', parent: IParentColumns.BASIC_DETAILS, order: 4, isDefault: false },
    { header: 'Voucher Type', field: 'voucherType', parent: IParentColumns.BASIC_DETAILS, order: 5, isDefault: false },
    ...(moreThenOneRegistration ? [{ header: 'Voucher Number Series', field: 'voucherNumberSerial', parent: IParentColumns.BASIC_DETAILS, order: 6, isDefault: false }] : []),
    ...(moreThenOneRegistration ? [{ header: 'GST Registration', field: 'gstRegistration', parent: IParentColumns.BASIC_DETAILS, order: 7, isDefault: false }] : []),
    ...(isMoreThenOneGodown && isSapOrganization ? [{ header: 'Godown', field: 'godown', parent: IParentColumns.BASIC_DETAILS, order: 8, isDefault: false }] : []),
    ...(isSapOrganization ? [{ header: 'Consignee', field: 'consignee', parent: IParentColumns.BASIC_DETAILS, order: 9, isDefault: false }] : []),
    { header: 'Party Name', field: 'partyName', parent: IParentColumns.BASIC_DETAILS, order: 10, isDefault: true },
    { header: 'Party GSTIN', field: 'partyGSTIN', parent: IParentColumns.BASIC_DETAILS, order: 11, isDefault: false },
    { header: 'Cost Center', field: 'costCenter', parent: IParentColumns.BASIC_DETAILS, order: 12, isDefault: false },
    ...(invoiceType === ESaleType.WITH_ITEM ? [{ header: 'Sales', field: 'saleLedger', parent: IParentColumns.BASIC_DETAILS, order: 13, isDefault: true }] : []),
    ...(invoiceType === ESaleType.WITH_ITEM && isSapOrganization
      ? [{ header: 'Freight Discount', field: 'freightDiscount', parent: IParentColumns.ITEM_DETAILS, order: 13.1, isDefault: false }]
      : []),
    ...(invoiceType === ESaleType.WITH_ITEM && isSapOrganization
      ? [{ header: 'Launch Discount', field: 'launchDiscount', parent: IParentColumns.ITEM_DETAILS, order: 13.2, isDefault: false }]
      : []),
    {
      header: invoiceType == ESaleType.WITH_ITEM ? 'Additional Items' : 'Sales',
      field: 'saleName',
      parent: IParentColumns.ITEM_DETAILS,
      order: 14,
      isDefault: true
    },
    ...(invoiceType === ESaleType.WITH_ITEM ? [{ header: 'Stock Item', field: 'stockItem', parent: IParentColumns.ITEM_DETAILS, order: 15, isDefault: true }] : []),
    { header: 'Description', field: 'description', parent: IParentColumns.ITEM_DETAILS, order: 16, isDefault: false },
    { header: 'HSN / SAC', field: 'hsnSacCode', parent: IParentColumns.ITEM_DETAILS, order: 17, isDefault: false },
    ...(invoiceType === ESaleType.WITH_ITEM ? [{ header: 'Rate', field: 'rate', parent: IParentColumns.ITEM_DETAILS, order: 18, isDefault: false }] : []),
    ...(invoiceType === ESaleType.WITH_ITEM ? [{ header: 'Quantity', field: 'quantity', parent: IParentColumns.ITEM_DETAILS, order: 19, isDefault: false }] : []),
    ...(invoiceType === ESaleType.WITH_ITEM ? [{ header: 'Discount', field: 'discount', parent: IParentColumns.ITEM_DETAILS, order: 20, isDefault: false }] : []),
    { header: 'Amount', field: 'amount', parent: IParentColumns.ITEM_DETAILS, order: 21, isDefault: false },
    { header: 'CGST', field: 'CGSTRate', parent: IParentColumns.ITEM_DETAILS, order: 22, isDefault: false },
    { header: 'SGST', field: 'SGSTRate', parent: IParentColumns.ITEM_DETAILS, order: 23, isDefault: false },
    { header: 'IGST', field: 'IGSTRate', parent: IParentColumns.ITEM_DETAILS, order: 24, isDefault: false },

    ...(invoiceType !== ESaleType.WITHOUT_ITEM ? [{ header: 'RCM', field: 'isRcmApplicable', parent: IParentColumns.ITEM_DETAILS, order: 27, isDefault: false }] : []),
    ...(invoiceType !== ESaleType.WITHOUT_ITEM ? [{ header: 'Taxability Type', field: 'taxabilityType', parent: IParentColumns.ITEM_DETAILS, order: 28, isDefault: false }] : []),

    { header: 'Sub Total', field: 'subTotal', parent: IParentColumns.ITEM_DETAILS, order: 29, isDefault: true },

    { header: 'TDS Ledger', field: 'ledgerName', parent: IParentColumns.TDS_DETAILS, order: 30, isDefault: false },
    { header: 'Assessable Value', field: 'assessableValue', parent: IParentColumns.TDS_DETAILS, order: 31, isDefault: false },
    { header: 'Rate', field: 'tdsRate', parent: IParentColumns.TDS_DETAILS, order: 32, isDefault: false },
    { header: 'TDS Amount', field: 'TDS', parent: IParentColumns.TDS_DETAILS, order: 33, isDefault: false, partialDefault: true },

    { header: 'TCS Ledger ', field: 'ledgerName', parent: IParentColumns.TCS_DETAILS, order: 34, isDefault: false },
    { header: 'Assessable Value', field: 'assessableValue', parent: IParentColumns.TCS_DETAILS, order: 35, isDefault: false },
    { header: 'Rate', field: 'tcsRate', parent: IParentColumns.TCS_DETAILS, order: 36, isDefault: false },
    { header: 'TCS Amount', field: 'TCS', parent: IParentColumns.TCS_DETAILS, order: 37, isDefault: false, partialDefault: true },

    ...(isSapOrganization ? [{ header: 'Total Freight Discount', field: 'freightDiscount', parent: IParentColumns.OTHER_DETAILS, order: 37.1, isDefault: true }] : []),
    ...(isSapOrganization ? [{ header: 'Total Launch Discount', field: 'launchDiscount', parent: IParentColumns.OTHER_DETAILS, order: 37.2, isDefault: true }] : []),
    { header: 'Narration', field: 'narration', parent: IParentColumns.OTHER_DETAILS, order: 38, isDefault: true },
    { header: 'Round Off', field: 'roundOfAmount', parent: IParentColumns.OTHER_DETAILS, order: 39, isDefault: true },
    { header: 'Total', field: 'grandTotal', parent: IParentColumns.OTHER_DETAILS, order: 40, isDefault: true },
    { header: 'Status', field: 'processStatus', parent: IParentColumns.OTHER_DETAILS, order: 41, isDefault: true }
  ];
};

export const parentColumns: IParentColumnConfig[] = [
  { header: 'Basic Details', field: IParentColumns.BASIC_DETAILS, order: 1, children: 0, defaultChildren: 0, isDefault: true, isActive: false },
  { header: 'Item Details', field: IParentColumns.ITEM_DETAILS, order: 2, children: 0, defaultChildren: 0, isDefault: true, isActive: false },
  { header: 'TDS Details', field: IParentColumns.TDS_DETAILS, order: 3, children: 0, defaultChildren: 0, isDefault: false, isActive: false },
  { header: 'TCS Details', field: IParentColumns.TCS_DETAILS, order: 4, children: 0, defaultChildren: 0, isDefault: false, isActive: false },
  { header: 'Other Details', field: IParentColumns.OTHER_DETAILS, order: 5, children: 0, defaultChildren: 0, isDefault: true, isActive: false }
];

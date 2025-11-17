export enum IParentColumns {
  BASIC_DETAILS = 'basicDetails',
  SELLER_DETAILS = 'sellerDetails',
  BUYER_DETAILS = 'buyerDetails',
  CONSIGNEE_DETAILS = 'consigneeDetails',
  ITEM_DETAILS = 'itemDetails',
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

export const getColumns = (): IColumnConfig[] => {
  return [
    { header: 'Sr No.', field: 'srNo', parent: IParentColumns.BASIC_DETAILS, order: 1, isDefault: true },
    { header: 'Voucher Type', field: 'voucherType', parent: IParentColumns.BASIC_DETAILS, order: 2, isDefault: true },
    { header: 'Voucher Number Series', field: 'voucherNumberSerial', parent: IParentColumns.BASIC_DETAILS, order: 3, isDefault: true },
    { header: 'Invoice Date', field: 'date', parent: IParentColumns.BASIC_DETAILS, order: 4, isDefault: true },
    { header: 'Invoice No.', field: 'invoiceNo', parent: IParentColumns.BASIC_DETAILS, order: 5, isDefault: true },

    { header: 'GST Registration', field: 'companyGstRegistration', parent: IParentColumns.SELLER_DETAILS, order: 6, isDefault: false },
    { header: 'Seller Name', field: 'companyName', parent: IParentColumns.SELLER_DETAILS, order: 7, isDefault: true },
    { header: 'Seller GSTIN', field: 'companyGSTIN', parent: IParentColumns.SELLER_DETAILS, order: 8, isDefault: false },
    { header: 'Seller Contact No', field: 'companyContactNo', parent: IParentColumns.SELLER_DETAILS, order: 9, isDefault: false },
    { header: 'Seller Email', field: 'companyEmail', parent: IParentColumns.SELLER_DETAILS, order: 10, isDefault: false },
    { header: 'Seller PAN', field: 'companyPAN', parent: IParentColumns.SELLER_DETAILS, order: 11, isDefault: false },
    { header: 'Seller Address 1', field: 'companyAdd1', parent: IParentColumns.SELLER_DETAILS, order: 12, isDefault: false },
    { header: 'Seller Address 2', field: 'companyAdd2', parent: IParentColumns.SELLER_DETAILS, order: 13, isDefault: false },
    { header: 'Seller City', field: 'companyCity', parent: IParentColumns.SELLER_DETAILS, order: 14, isDefault: false },
    { header: 'Seller State', field: 'companyState', parent: IParentColumns.SELLER_DETAILS, order: 15, isDefault: false },
    { header: 'Seller PinCode', field: 'companyPin', parent: IParentColumns.SELLER_DETAILS, order: 16, isDefault: false },

    { header: 'Buyer Name', field: 'partyName', parent: IParentColumns.BUYER_DETAILS, order: 17, isDefault: true },
    { header: 'Buyer GSTIN', field: 'partyGSTIN', parent: IParentColumns.BUYER_DETAILS, order: 18, isDefault: false },
    { header: 'Buyer Contact No', field: 'partyContactNo', parent: IParentColumns.BUYER_DETAILS, order: 19, isDefault: false },
    { header: 'Buyer Email', field: 'partyEmail', parent: IParentColumns.BUYER_DETAILS, order: 20, isDefault: false },
    { header: 'Buyer PAN', field: 'partyPAN', parent: IParentColumns.BUYER_DETAILS, order: 21, isDefault: false },
    { header: 'Buyer Address 1', field: 'partyAdd1', parent: IParentColumns.BUYER_DETAILS, order: 22, isDefault: false },
    { header: 'Buyer Address 2', field: 'partyAdd2', parent: IParentColumns.BUYER_DETAILS, order: 23, isDefault: false },
    { header: 'Buyer City', field: 'partyCity', parent: IParentColumns.BUYER_DETAILS, order: 24, isDefault: false },
    { header: 'Buyer State', field: 'partyState', parent: IParentColumns.BUYER_DETAILS, order: 25, isDefault: false },
    { header: 'Buyer PinCode', field: 'partyPin', parent: IParentColumns.BUYER_DETAILS, order: 26, isDefault: false },

    { header: 'Consignee Name', field: 'shipToName', parent: IParentColumns.CONSIGNEE_DETAILS, order: 27, isDefault: true },
    { header: 'Consignee GSTIN', field: 'shipToGSTIN', parent: IParentColumns.CONSIGNEE_DETAILS, order: 28, isDefault: false },
    { header: 'Consignee Contact No', field: 'shipToContactNo', parent: IParentColumns.CONSIGNEE_DETAILS, order: 29, isDefault: false },
    { header: 'Consignee Email', field: 'shipToEmail', parent: IParentColumns.CONSIGNEE_DETAILS, order: 30, isDefault: false },
    { header: 'Consignee PAN', field: 'shipToPAN', parent: IParentColumns.CONSIGNEE_DETAILS, order: 31, isDefault: false },
    { header: 'Consignee Address 1', field: 'shipToAdd1', parent: IParentColumns.CONSIGNEE_DETAILS, order: 32, isDefault: false },
    { header: 'Consignee Address 2', field: 'shipToAdd2', parent: IParentColumns.CONSIGNEE_DETAILS, order: 33, isDefault: false },
    { header: 'Consignee City', field: 'shipToCity', parent: IParentColumns.CONSIGNEE_DETAILS, order: 34, isDefault: false },
    { header: 'Consignee State', field: 'shipToState', parent: IParentColumns.CONSIGNEE_DETAILS, order: 35, isDefault: false },
    { header: 'Consignee PinCode', field: 'shipToPin', parent: IParentColumns.CONSIGNEE_DETAILS, order: 36, isDefault: false },

    {
      header: 'Product Name',
      field: 'itemName',
      parent: IParentColumns.ITEM_DETAILS,
      order: 37,
      isDefault: true
    },
    { header: 'Additional Item Name', field: 'additionalItemName', parent: IParentColumns.ITEM_DETAILS, order: 38, isDefault: true },
    { header: 'Description', field: 'description', parent: IParentColumns.ITEM_DETAILS, order: 39, isDefault: false },
    { header: 'HSN / SAC', field: 'hsnSacCode', parent: IParentColumns.ITEM_DETAILS, order: 40, isDefault: false },
    { header: 'Unit', field: 'stockItemUnit', parent: IParentColumns.ITEM_DETAILS, order: 41, isDefault: false },
    { header: 'Quantity', field: 'quantity', parent: IParentColumns.ITEM_DETAILS, order: 42, isDefault: false },
    { header: 'Rate', field: 'rate', parent: IParentColumns.ITEM_DETAILS, order: 43, isDefault: false },
    { header: 'Discount', field: 'discount', parent: IParentColumns.ITEM_DETAILS, order: 44, isDefault: false },
    { header: 'Amount', field: 'amount', parent: IParentColumns.ITEM_DETAILS, order: 45, isDefault: false },
    { header: 'CGST', field: 'CGSTRate', parent: IParentColumns.ITEM_DETAILS, order: 46, isDefault: false },
    { header: 'SGST', field: 'SGSTRate', parent: IParentColumns.ITEM_DETAILS, order: 47, isDefault: false },
    { header: 'IGST', field: 'IGSTRate', parent: IParentColumns.ITEM_DETAILS, order: 48, isDefault: false },
    { header: 'Total', field: 'subTotal', parent: IParentColumns.ITEM_DETAILS, order: 49, isDefault: true },

    { header: 'Assessable Value', field: 'assessableValue', parent: IParentColumns.TCS_DETAILS, order: 51, isDefault: false },
    { header: 'TCS Amount', field: 'amount', parent: IParentColumns.TCS_DETAILS, order: 53, isDefault: false, partialDefault: true },

    { header: 'Round Off', field: 'roundOfAmount', parent: IParentColumns.OTHER_DETAILS, order: 54, isDefault: true },
    { header: 'Remarks', field: 'remarks', parent: IParentColumns.OTHER_DETAILS, order: 55, isDefault: true },
    { header: 'Total', field: 'grandTotal', parent: IParentColumns.OTHER_DETAILS, order: 56, isDefault: true }
  ];
};

export const parentColumns: IParentColumnConfig[] = [
  { header: 'Basic Details', field: IParentColumns.BASIC_DETAILS, order: 1, children: 0, defaultChildren: 0, isDefault: true, isActive: false },
  { header: 'Seller Details', field: IParentColumns.SELLER_DETAILS, order: 2, children: 0, defaultChildren: 0, isDefault: true, isActive: false },
  { header: 'Buyer Details', field: IParentColumns.BUYER_DETAILS, order: 3, children: 0, defaultChildren: 0, isDefault: false, isActive: false },
  { header: 'Consignee Details', field: IParentColumns.CONSIGNEE_DETAILS, order: 4, children: 0, defaultChildren: 0, isDefault: false, isActive: false },
  { header: 'Item Details', field: IParentColumns.ITEM_DETAILS, order: 5, children: 0, defaultChildren: 0, isDefault: true, isActive: false },
  { header: 'TCS Details', field: IParentColumns.TCS_DETAILS, order: 6, children: 0, defaultChildren: 0, isDefault: false, isActive: false },
  { header: 'Other Details', field: IParentColumns.OTHER_DETAILS, order: 7, children: 0, defaultChildren: 0, isDefault: true, isActive: false }
];

import { EInvoiceStatus, FormControlType, Nullable } from './common.model';

export interface IMultipleExcelUpdate {
  voucherType: string;
  voucherTypeGUID: string;
  purchaseExpenseLedger: string;
  purchaseExpenseLedgerGUID: string;
  saleLedger: string;
  saleLedgerGUID: string;
  stockLedger: string;
  stockLedgerGUID: string;
  stockItemUnit: string;
  additionalItemLedger: string;
  additionalItemLedgerGUID: string;
  gstRegistration: string;
  gstRegistrationNumber: string;
  gstRegistrationPOS: string;
  gstRegistrationState: string;
  gstRegistrationGUID: string;
  companyGstRegistrationType: string;
  voucherNumberSerial: string;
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
  partyGSTIN: string;
  partyLedger: string;
  partyLedgerGUID: string;
  costCenter: string;
  costCenterGUID: string;
  GSTRate: number;
  CGSTLedger: string;
  CGSTLedgerGUID: string;
  SGSTLedger: string;
  SGSTLedgerGUID: string;
  IGSTLedger: string;
  IGSTLedgerGUID: string;
  TDSRate: number;
  TDSLedger: string;
  TDSLedgerGUID: string;
  TCSRate: number;
  TCSLedger: string;
  TCSLedgerGUID: string;
  roundOfLedger: string;
  roundOfLedgerGUID: string;
  narration: string;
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
}

export interface IExcelMultipleUpdateForm extends FormControlType<IMultipleExcelUpdate> {}

export interface IExcelMultipleUpdatePayload {
  id: number[];
  valueToUpdate: Partial<Nullable<IMultipleExcelUpdate>>;
  companyId: number;
}

export interface DefaultItemValue {
  id?: number;
  saleLedger?: string;
  saleLedgerGUID?: string;
  purchaseExpenseLedger?: string;
  purchaseExpenseLedgerGUID?: string;
  stockItemLedger?: string;
  stockItemLedgerGUID?: string;
  stockItemUnit?: string;
}

export interface DefaultInvoiceValue {
  id: number;
  voucherType?: string;
  voucherTypeGUID?: string;
  gstRegistration?: string;
  gstRegistrationNumber?: string;
  gstRegistrationPOS?: string;
  gstRegistrationState?: string;
  gstRegistrationGUID?: string;
  companyGstRegistrationType?: string;
  voucherNumberSerial?: string;
  processStatus?: EInvoiceStatus;
  partyLedger?: string;
  partyLedgerGUID?: string;
  partyMailingAddress?: string;
  partyAddressLine1?: string;
  partyAddressLine2?: string;
  partyAddressLine3?: string;
  partyAddressLine4?: string;
  partyAddressLine5?: string;
  state?: string;
  partyPinCode?: string;
  partyCountry?: string;
  partyGstRegistrationType?: string;
  partyGSTIN?: string;
  consigneeLedger?: string;
  consigneeLedgerGUID?: string;
  consigneeMailingAddress?: string;
  consigneeAddressLine1?: string;
  consigneeAddressLine2?: string;
  consigneeAddressLine3?: string;
  consigneeAddressLine4?: string;
  consigneeAddressLine5?: string;
  consigneeState?: string;
  consigneeCountry?: string;
  consigneeGSTIN?: string;
  defaultItemValue?: DefaultItemValue[];
}

export interface SetDefaultAndMapManyExpSales {
  companyId: number;
  defaultInvoiceValue: DefaultInvoiceValue[];
}

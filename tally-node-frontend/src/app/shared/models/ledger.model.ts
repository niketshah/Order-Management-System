export enum ELedgerType {
  SALES_LEDGER = 'Sales Ledger',
  PURCHASE_LEDGER = 'Purchase Ledger',
  PARTY_LEDGER = 'Party Ledger',
  CONTRA_PARTY_LEDGER = 'Contra Party Ledger',
  ADD_LEDGER_EXPENSE = 'Add Ledger Expense',
  ADD_LEDGER_SALES = 'Add Ledger Sales',
  GST_LEDGER_EXPENSE = 'GST Details Expense',
  GST_LEDGER_SALES = 'GST Details Sales',
  ROUND_OFF_LEDGER = 'Rounding Off Ledger',
  BANK_LEDGER = 'Bank Ledger',
  ROUND_OFF_LEDGER_SALES = 'Rounding Off Ledger Sales',
  ROUND_OFF_LEDGER_EXPENSE = 'Rounding Off Ledger Expense',
  INVOICE_PARTY_LEDGER = 'Invoice Party Ledger',
  QUOTATION_LEDGER = 'Quotation Ledger',
  INVOICE_LEDGER = 'Invoice Ledger'
}

export interface ILedger {
  ledger: string;
  guid: string;
  topLevelReservedGroup: string;
  subGroup: string;
  masterId: string;
  alterId: string;
  mailingName: string;
  state: string;
  country: string;
  gstin: string;
  placeOfSupply: string;
  gstRegistrationType: string;
  addressLine1: string;
  addressLine2: string;
  addressLine3: string;
  addressLine4: string;
  addressLine5: string;
  pinCode: string;
  isUnSynced?: boolean;
  id?: number;
}

export interface IMasterLedgerItemData {
  gstIn: string;
  ledgerName: string;
}
export interface IMultiSelectLedger {
  ledger: string;
  guid: string;
}

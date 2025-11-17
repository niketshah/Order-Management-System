export interface IStockItemLedgerDataModel {
  stockItem: string;
  guid: string;
  alterId: string;
  stockUnit: string;
  openingBalance: string;
  closingBalance: string;
  closingRate: string;
  closingValue: string;
}

export interface ILedger {
  ledger: string;
  guid: string;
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
  area: string[];
  topLevelReservedGroup: string;
}

export interface ITallyCompanyInfo {
  companyName: string;
  companyGUID: string;
  companyStartDate: string;
  companyNumber: string;
}

export interface ILedgerGroupWise {
  [key: string]: ILedger[];
}

export class LedgerGroupName {
  static readonly BRANCH_DIVISION = 'branch / divisions';
  static readonly CAPITAL_ACCOUNT = 'capital account';
  static readonly CURRENT_ASSETS = 'current assets';
  static readonly CURRENT_LIABILITIES = 'current liabilities';
  static readonly FIXED_ASSETS = 'fixed assets';
  static readonly INVESTMENTS = 'investments';
  static readonly LOANS_LIABILITY = 'loans (liability)';
  static readonly MISC_EXPENSE_ASSETS = 'misc. expenses (asset)';
  static readonly SUSPENSE_AC = 'suspense a/c';
  static readonly DIRECT_EXPENSES = 'direct expenses';
  static readonly DIRECT_INCOMES = 'direct incomes';
  static readonly INDIRECT_EXPENSES = 'indirect expenses';
  static readonly INDIRECT_INCOMES = 'indirect incomes';
  static readonly PURCHASE_ACCOUNTS = 'purchase accounts';
  static readonly SALES_ACCOUNTS = 'sales accounts';
  static readonly PROFIT_LOSS_AC = 'profit & loss a/c';
  static readonly RETAINED_EARNINGS = 'retained earnings';
  static readonly RESERVES_SURPLUS = 'reserves & surplus';
  static readonly BANK_ACCOUNTS = 'bank accounts';
  static readonly CASH_IN_HAND = 'cash-in-hand';
  static readonly DEPOSITS_ASSET = 'deposits (asset)';
  static readonly LOANS_ADVANCES = 'loans & advances (asset)';
  static readonly STOCK_IN_HAND = 'stock-in-hand';
  static readonly SUNDRY_DEBTORS = 'sundry debtors';
  static readonly DUTIES_TAXES = 'duties & taxes';
  static readonly PROVISIONS = 'provisions';
  static readonly SUNDRY_CREDITORS = 'sundry creditors';
  static readonly BANK_OD_AC = 'bank od a/c';
  static readonly SECURED_LOANS = 'secured loans';
  static readonly UNSECURED_LOANS = 'unsecured loans';
}

export interface IAgainstRefModel {
  billCL: string;
  billDate: string;
  billDue: string;
  billOverdue: string;
  billParty: string;
  billRef: string;
}

export interface ITrialBalanceSheet {
  name: string;
  debitAmount: string;
  creditAmount: string;
  closingAmount: string;
}

export interface IInventoryVoucherByLedger {
  guid: string;
  date: string;
  voucherNumber: string;
  voucherType: string;
  partyLedger: string;
  inventoryList: {
    stockItemName: string;
    amount: string;
    qty: string;
    discount: string;
    rate: string;
  }[];
  otherLedgers: {
    amount: string;
    ledgerName: string;
    isPartyLedger: boolean;
  }[];
}

export interface IVoucherTypeModel {
  purchaseVoucherType: string;
  guid: string;
  parent: string;
  voucherNumberSeries: IVoucherNumberSerialModel[];
}
export interface IVoucherNumberSerialModel {
  name: string;
  beginningNumber: string;
  prefixList: {
    date: string;
    name: string;
  }[];
  suffixList: {
    date: string;
    name: string;
  }[];
}

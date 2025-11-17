export enum EMasterDataType {
  COMPANY_LIST = 'companyList',
  CURRENT_COMPANY = 'currentCompany',
  STOCK_ITEMS = 'stockItems',
  STOCK_UNITS = 'stockUnits',
  STOCK_GROUPS = 'stockGroups',
  LEDGER_GROUPS = 'ledgerGroups',
  LEDGERS = 'ledgers',
  COST_CENTERS = 'costCenters',
  COMPANY_GST_DETAILS = 'companyGstDetails',
  VOUCHER_TYPE = 'voucherType',
  AGAINST_REFERENCE_PAYABLE = 'against_reference_payable',
  AGAINST_REFERENCE_RECEIVABLE = 'against_reference_receivable',
  LAST_SYNC_TIME = 'lastSyncTime',
  TRIAL_BALANCE_SHEET = 'trialBalanceSheet',
  GST_CLASSIFICATION = 'gstClassification',
  GODOWNS = 'godowns'
}

export interface IMasterDataStore {
  [key: string]: any;
}

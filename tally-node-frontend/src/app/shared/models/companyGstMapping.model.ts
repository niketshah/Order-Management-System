export enum ECompanyGstLedgerMappingModuleType {
  EXPENSE = 'expense',
  SALES = 'sales'
}

export interface ICompanyGstLedgerMappingModel {
  id: number;
  companyId: number;
  moduleType: ECompanyGstLedgerMappingModuleType;
  CGSTLedger: string;
  CGSTLedgerGUID: string;
  SGSTLedger: string;
  SGSTLedgerGUID: string;
  IGSTLedger: string;
  IGSTLedgerGUID: string;
  gstRate: number;
}

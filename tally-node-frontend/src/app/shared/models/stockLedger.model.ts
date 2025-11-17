import { FormControlType, Nullable } from './common.model';

export interface ICreateStockLedger {
  stockGroup: string;
  unit: string;
  stockName: string;
  gstApplicable: string;
  hsnSource: string;
  hsnClassification: string;
  hsnCode: string;
  gstSource: string;
  gstClassification: string;
  taxabilityType: string;
  gstRate: number;
  rcmApplicable: boolean;
  itcIneligible: boolean;
  typeOfSupply: string;
  companyId?: number;
}

export interface IUnSyncStockLedgers extends ICreateStockLedger {
  tempGuid: string;
  id?: number;
}
export interface IItemStockData extends Partial<Nullable<ICreateStockLedger>> {}

export interface IStockLedgerForm extends FormControlType<ICreateStockLedger> {}

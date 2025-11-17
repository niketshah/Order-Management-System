import { FormControl } from '@angular/forms';
import { FormControlType } from './common.model';

export enum ESapMasterDataType {
  BRANCH = 'branch'
}

export interface ISapMasterData {
  id: number;
  companyId?: number;
  type: ESapMasterDataType;
  branchName: string;
  invoicePrefix: string;
  gstRegistration: string;
  gstRegistrationGUID: string;
  saleVoucherType: string;
  saleVoucherTypeGUID: string;
  internalSaleLedger: string;
  internalSaleLedgerGUID: string;
  externalSaleLedger: string;
  externalSaleLedgerGUID: string;
  CGSTLedger: string;
  CGSTLedgerGUID: string;
  SGSTLedger: string;
  SGSTLedgerGUID: string;
  IGSTLedger: string;
  IGSTLedgerGUID: string;
  godown: string;
  godownGUID: string;
  freightDiscountLedger: string;
  freightDiscountLedgerGUID: string;
  launchDiscountLedger: string;
  launchDiscountLedgerGUID: string;
  roundOfLedger: string;
  roundOfLedgerGUID: string;
}

export interface IEditSapMasterData {
  id: number[];
  type: string;
  branchName: string;
  invoicePrefix: string;
  gstRegistration: string;
  gstRegistrationGUID: string;
  saleVoucherType: string;
  saleVoucherTypeGUID: string;
  internalSaleLedger: string;
  internalSaleLedgerGUID: string;
  externalSaleLedger: string;
  externalSaleLedgerGUID: string;
  CGSTLedger: string;
  CGSTLedgerGUID: string;
  SGSTLedger: string;
  SGSTLedgerGUID: string;
  IGSTLedger: string;
  IGSTLedgerGUID: string;
  godown: string;
  godownGUID: string;
  freightDiscountLedger: string;
  freightDiscountLedgerGUID: string;
  launchDiscountLedger: string;
  launchDiscountLedgerGUID: string;
  roundOfLedger: string;
  roundOfLedgerGUID: string;
}

export interface IEditSapMasterDataForm extends Omit<FormControlType<IEditSapMasterData>, 'id'> {
  id: FormControl<number | null>;
}

export interface IDeleteSapMasterData {
  id: number[];
  companyId: number;
  type: ESapMasterDataType;
}

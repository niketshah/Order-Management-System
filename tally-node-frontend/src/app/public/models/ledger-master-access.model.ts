import { FormControlType } from '../../shared/models/common.model';

export interface IGiveLedgerMasterAccess {
  guid: string;
  mobileNo: string;
}

export interface ILedgerMasterAccessLogin {
  mobileNo: string;
  password: string;
}

export interface ILedgerMasterAccessLoginForm extends FormControlType<ILedgerMasterAccessLogin> {}
export interface IGiveLedgerMasterAccessForm extends FormControlType<IGiveLedgerMasterAccess> {}

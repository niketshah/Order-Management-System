import { ILedger } from './ledger.model';

export interface ILedgerDataModel extends ILedger {}

export interface IStockUnitModel {
  name: string;
  guid: string;
}

export interface IStockGroupModel {
  name: string;
  guid: string;
}

export interface IStockItemLedgerDataModel {
  stockItem: string;
  guid: string;
  alterId: string;
  stockUnit: string;
  closingBalance?: string | null;
  closingRate?: string | null;
  closingValue?: string | null;
  openingBalance?: string | null;
  isUnSynced: boolean;
  id?: number;
}

export interface ILedgerGroupDataModel {
  groupName: string;
  parentGroupName: string | null;
  guid: string;
  masterId: string;
  alterId: string;
  reservedName: string;
  children: ILedgerGroupDataModel[];
}

export interface ICostCenterDataModel {
  name: string;
  parent_group: string;
  guid: string;
}

export interface IGstRegistrationModel {
  name: string;
  guid: string;
  gstNumber: string;
  fromDate: string;
  state: string;
  placeOfSupply: string;
  gstr1Periodicity: string;
  registrationType: string;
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
  numberingMethod: string;
  numberingSubMethod: string;
  preventDuplicates: string;
  prefillZero: string;
  isDefault: string;
  useDeletedVchNum: string;
  widthOfNumber: string;
  prevMasterId: string;
  prefixList: {
    date: string;
    name: string;
  }[];
  suffixList: {
    date: string;
    name: string;
  }[];
}

export interface IGstClassification {
  gstClassificationName: string;
  gstDetails: IGstDetails;
  stateWiseDetails: IStateWiseDetail[];
  hsnDetails: IHsnDetails;
}

export interface IGstDetails {
  applicableFrom: string;
  taxability: string;
  reverseChargeRate: string;
  rcmApplicable: string;
  itcIneligible: string;
}

export interface IStateWiseDetail {
  stateName: string;
  rateDetails: IRateDetail[];
}

export interface IRateDetail {
  dutyHead: string;
  rate: string;
  ratePerUnit: string;
  evaluationType: string;
}

export interface IHsnDetails {
  hsnCode: string;
  hsnDescription: string;
  applicableFrom: string;
  classificationName: any;
  hsnSacDetails: string;
}

export interface IGodownModel {
  name: string;
  parent: string;
  guid: string;
}

import { FormControl } from '@angular/forms';
import { FormControlType } from './common.model';

export interface AddCompanyModel {
  gstNumber: string;
  panNumber: string;
  businessName: string;
  address: string;
  locality: string;
  cityId: number;
  industryId: number;
  userId: number;
}

export interface IEditCompanyInfo {
  isEdit: boolean;
  editInfo: number | null;
}
export interface CityModel {
  id: number;
  name: string;
}

export interface StateModel {
  id: number;
  stateCode: string;
  name: string;
  gstCode: string;
}
export interface CountryModel {
  id: number;
  name: string;
}

export interface IndustryModel {
  id: number;
  name: string;
  description: string;
}

export interface State {
  id: number;
  name: string;
  stateCode: string;
}

export interface City {
  id: number;
  name: string;
  state: State;
}

export interface User {
  displayName: string;
  userTypeId: {
    name: string;
  };
}

export interface Accountant {
  id: number;
  userId: User;
}

export interface BusinessOwners {
  id: number;
  userId: User;
}

export interface CompanyListModel {
  id: number;
  gstNumber: string;
  status: string;
  businessName: string;
  creditsAvailable: number;
  cityId: City;
  buisnessOwners: BusinessOwners[];
  accountants: Accountant[];
  state: State;
  S3BucketFileLocation?: string;
  companyLogo?: string | null;
  tallyCompany?: ITallyCompanyModel;
  companyApiKey?: ICompanyApiKey;
  expenseExcelMode: boolean;
  salesExcelMode: boolean;
  invoiceExcelMode: boolean;
}

export interface ITallyCompanyModel {
  tallyGuid: string;
  tallyCompanyName: string;
}

export interface ISubscribeCompanyModel {
  company: object;
  tallyCompanyName: object;
}
export interface IAddCompanyNarrationConfigModel {
  companyId: number;
  narrationText: string;
  type: string;
}

export interface IAddTallyCompanyModel extends ITallyCompanyModel {
  companyId: number;
}

// ---------------
export interface ICompanyNarrationConfigResponse {
  id: number;
  companyId: number;
  narrationText: string;
  type: number;
}

export interface IConfigNarrationFormType {
  type: FormControl<number | null>;
  narrationText: FormControl<null | string>;
}

export interface ICompanyConfigModel {
  eInvoiceFileFormat: string;
  letterHead: boolean;
  companyId: number;
  acHolderName: string;
  bankName: string;
  accountNo: string;
  branchName: string;
  branchIfsc: string;
  setOffType?: string;
}
export interface ICompanyConfigForm extends FormControlType<ICompanyConfigModel> {}

export interface IGstCredentialModel {
  eWayUserName: string;
  eWayPassword: string;
  eWayAppId: string;
  eWayAppIdSecret: string;
  eInvUserName: string;
  eInvPassword: string;
  eInvAppId: string;
  eInvAppIdSecret: string;
  companyId: number;
}
export interface IGstCredentialModelForm extends FormControlType<IGstCredentialModel> {}

//  gst responce

export interface IGstResponse {
  success: boolean;
  message: string;
  result: IGstResponseResult;
  status: number;
  errorCode: string;
}

export interface IGstResponseResult {
  stjCd: string;
  lgnm: string;
  stj: string;
  dty: string;
  adadr: any[];
  cxdt: string;
  gstin: string;
  nba: string[];
  lstupdt: string;
  rgdt: string;
  ctb: string;
  pradr: IGstResponseResultPradr;
  tradeNam: string;
  sts: string;
  ctjCd: string;
  ctj: string;
  einvoiceStatus: string;
}

export interface IGstResponseResultPradr {
  addr: IGstResponseResultPradrAddr;
  ntr: string;
}

export interface IGstResponseResultPradrAddr {
  bnm: string;
  st: string;
  loc: string;
  bno: string;
  dst: string;
  lt: string;
  locality: string;
  pncd: string;
  landMark: string;
  stcd: string;
  geocodelvl: string;
  flno: string;
  lg: string;
}

// Company API Key

export interface ICompanyApiKey {
  id: number;
  key: string;
  value: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  companyId: number;
  createdByIp: string | null;
  updatedByIp: string | null;
}

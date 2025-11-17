import { FormControlType } from './common.model';

export interface IQuotationSetup {
  template: string;
  series: IQuotationSetupSeries[];
}

export interface IQuotationSetupSeries {
  seriesName: string;
  gstRegistration: string;
  gstRegistrationGUID: string;
  prefix: string;
  srNo: number;
  suffix: string;
  companyGSTIN: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  pinCode: number;
  phoneNo: string;
  email: string;
  resetSeries: string;
  termsAndCondition: string;
  rawTermsAndCondition: string;
}

export interface IQuotationSetupForm extends FormControlType<IQuotationSetup> {}

export interface IQuotationSetupSeriesForm extends FormControlType<IQuotationSetupSeries> {}

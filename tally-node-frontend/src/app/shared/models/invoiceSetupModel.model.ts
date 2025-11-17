import { FormControlType } from './common.model';

export interface IInvoiceSetup {
  series: IInvoiceSetupSeries[];
}

export interface IInvoiceSetupSeries {
  voucherType: string;
  voucherTypeGUID: string;
  voucherSeries: string;
  gstRegistration: string;
  gstRegistrationGUID: string;
  companyGSTIN: string;
  address1: string;
  address2: string;
  city: string;
  companyStateId: number;
  pinCode: number;
  phoneNo: string;
  email: string;
  termsAndCondition: string;
  rawTermsAndCondition: string;
}

export interface IInvoiceSetupForm extends FormControlType<IInvoiceSetup> {}

export interface IInvoiceSetupSeriesForm extends FormControlType<IInvoiceSetupSeries> {}

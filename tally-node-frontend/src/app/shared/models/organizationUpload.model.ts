import { FormControlType } from './common.model';

export interface IOrganizationUpload {
  id: number;
  fileName: string;
  originalFileName: string;
  fileType: string;
  createdAt: string;
  processStatus: string;
  accomationOcrJob: IAccomationOcrJob;
  createdBy: ICreatedBy;
  S3BucketFileLocation: string;
  jobId: string;
  jobStatus: string;
  module: EInvoiceUploadModule;
}

export interface IAccomationOcrJob {
  jobId: string;
  jobStatus: string;
  expenseFileUploadId?: number;
  saleFileUploadId?: number;
  company?: ICompany;
}

export interface ICompany {
  id: number;
  businessName: string;
}

export interface ICreatedBy {
  displayName: string;
}

export enum EInvoiceUploadModule {
  SALES = 'sale',
  EXPENSE = 'expense'
}

export interface IUpdateOrganizationUpload {
  id: number;
  companyId: number;
  module: EInvoiceUploadModule;
}

export interface IUpdateOrganizationUploadForm extends FormControlType<IUpdateOrganizationUpload> {}

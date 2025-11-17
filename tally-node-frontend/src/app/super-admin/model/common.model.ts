import { FormControl } from '@angular/forms';
import { FormControlType } from '../../shared/models/common.model';

//  Manage XML
export interface IUploadXmlForm {
  file: FormControl<null | File>;
  xmlType: FormControl<null | string>;
}

export interface IXmlUploadHistory {
  id: number;
  xmlType: string;
  filePath: string;
  signedUrl: string;
  isArchive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface LeadConversion {
  id: number;
  email: string;
  mobileNumber: string;
  organizationName: string | null;
  status: 'yes' | 'no';
  noOfAcc: string;
  currAccSoftware: string | null;
  industry: string | null;
}
export interface IDateFilter {
  range: Date;
}
export interface IDateFilterForm extends FormControlType<IDateFilter> {}

import { FormGroup, FormBuilder } from '@angular/forms';
import { IFlatPayload } from './configure.model';

interface FilterPage {
  page: number;
  limit: number;
  search: string;
  totalRecords: number;
  fields: any[];
  filterSearch: string;
  exportData: boolean;
  exportFileType: string;
  sortBy: string;
  sortOrder: string;
  tree: IFlatPayload;
}

export class AppConfig {
  rowsPerPageOptions: number[];
  filterPage: FilterPage;
  filterForm: FormGroup;
  configureForm: FormGroup;
  permissionAddOrUpload: boolean;
  permissionEdit: boolean;
  permissionEnable: boolean;
  permissionDelete: boolean;
  permissionToListFiles: boolean;
  permissionDownload: boolean;
  permissionDownloadSample: boolean;
  permissionAssignCredits: boolean;
  permissionPushToReview: boolean;
  permissionPushBackToInbox: boolean;
  permissionApprove: boolean;
  permissionGenerateEWayBill: boolean;
  permissionGenerateEInvoice: boolean;
  permissionViewInvoiceResponse: boolean;

  constructor(
    fb: FormBuilder,
    rowsPerPageOptions: number[] = [10, 20, 30],
    filterPage: FilterPage = {
      page: 1,
      limit: 10,
      search: '',
      totalRecords: 100,
      fields: [],
      filterSearch: '',
      exportData: false,
      exportFileType: 'pdf',
      sortBy: '',
      sortOrder: '',
      tree: {}
    },
    filterForm: FormGroup = fb.group({}),
    configureForm: FormGroup = fb.group({}),
    permissionAddOrUpload: boolean = true,
    permissionEdit: boolean = false,
    permissionEnable: boolean = false,
    permissionToListFiles: boolean = false,
    permissionDelete: boolean = false,
    permissionDownload: boolean = false,
    permissionDownloadSample: boolean = false,
    permissionAssignCredits: boolean = false,
    permissionPushToReview: boolean = false,
    permissionPushBackToInbox: boolean = false,
    permissionApprove: boolean = false,
    permissionGenerateEWayBill: boolean = false,
    permissionGenerateEInvoice: boolean = false,
    permissionViewInvoiceResponse: boolean = false
  ) {
    this.rowsPerPageOptions = rowsPerPageOptions;
    this.filterPage = filterPage;
    this.filterForm = filterForm;
    this.configureForm = configureForm;
    this.permissionAddOrUpload = permissionAddOrUpload;
    this.permissionEdit = permissionEdit;
    this.permissionEnable = permissionEnable;
    this.permissionToListFiles = permissionToListFiles;
    this.permissionDelete = permissionDelete;
    this.permissionDownload = permissionDownload;
    this.permissionDownloadSample = permissionDownloadSample;
    this.permissionGenerateEWayBill = permissionGenerateEWayBill;
    this.permissionGenerateEInvoice = permissionGenerateEInvoice;
    this.permissionAssignCredits = permissionAssignCredits;
    this.permissionPushToReview = permissionPushToReview;
    this.permissionPushBackToInbox = permissionPushBackToInbox;
    this.permissionApprove = permissionApprove;
    this.permissionViewInvoiceResponse = permissionViewInvoiceResponse;
  }
}

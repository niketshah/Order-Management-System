import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { EButtonType } from './button.model';
import { SortMeta } from 'primeng/api';
import { TablePageEvent } from 'primeng/table';

export enum EPageType {
  SINGLE_PAGE = 'singlePage',
  MULTI_PAGE = 'multiplePage'
}

export interface IRateTypeModel {
  name: string;
}
export enum EStatus {
  ACTIVE = 'active',
  DEACTIVE = 'deactive'
}
export interface IMasterDataModel {
  id: number;
  recordId: number;
  displayOrder: number;
  displayName: string;
  displayValue: string;
  actualValue: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  createdByIp: string;
  updatedByIp: string;
}
export interface IBillGroupModel {
  billgrpcode: number;
  billSeries: string;
  billsuffix: string;
  billdesc: string;
  tibosflag: string;
  billbook: string;
}

export interface IBillNoModel {
  nextBillNo: number;
  lastBillDate: string;
}

export interface IStateModel {
  id: number;
  name: string;
  stateCode: string;
}

export enum EFileUploadModule {
  COMPANY = 'company'
}

export enum EPlanType {
  BASE_PLAN = 'base_plan',
  AD_ON_PLAN = 'add_on_plan'
}

export interface PlanModel {
  id: number;
  name: string;
  description: string;
  type: string;
  isPrivate: boolean;
  noOfUser: number;
  noOfCredit: number;
  noOfDays: number;
  noOfBuisness: number;
  startDate: Date;
  endDate: Date;
  amount: number;
  features: string | string[];
  order: number;
  status: string;
  planType: string;
}

export enum userTypes {
  BUISNESS_OWNER = 'Buisness Owner',
  ACCOUNTING_FIRM = 'Accounting Firm',
  ACCOUNTANT = 'Accountant',
  BUISNESS_USER = 'Buisness User',
  SUPER_ADMIN = 'Super Admin',
  AGENT = 'Agent',
  API_KEY = 'API key'
}

export type IMode = 'view' | 'edit' | 'add';

export interface ModalData<T> {
  showModal: boolean;
  mode: IMode;
  editInfo: T | undefined;
  modalHeader?: string;
}

export type FormControlType<T> = {
  [K in keyof T]: T[K] extends Array<infer U>
    ? FormArray<FormGroup<FormControlType<U>>> // Handle Arrays with Null Support
    : FormControl<T[K] | null>; // Allow Null in FormControl
};

export type Override<T, R> = Omit<T, keyof R> & R;

export type Nullable<T> = {
  [K in keyof T]: T[K] extends (infer U)[] ? (U extends object ? Nullable<U>[] : T[K] | null) : T[K] | null;
};
export interface ISelectItem {
  name: string;
  [key: string]: any;
}

export interface ILedgerItem {
  name: string;
  guid: string;
  id: number;
}

export interface ILedgerItems extends Array<ILedgerItem> {}

export type ISelectItems = ISelectItem[];

export type IInputType =
  | 'text'
  | 'password'
  | 'checkbox'
  | 'number'
  | 'otp'
  | 'date'
  | 'range'
  | 'textarea'
  | 'text_with_length'
  | 'tel'
  | 'agentCode'
  | 'percentage'
  | 'hsnCode'
  | 'currency';

export type ITableInputType =
  | 'text'
  | 'textarea'
  | 'checkbox'
  | 'number'
  | 'date'
  | 'select'
  | 'percentage'
  | 'currency'
  | 'currencywithminus'
  | 'quantity'
  | 'tel'
  | 'text_with_length'
  | 'hsnCode';

export type IStandAloneInputType = 'checkbox';

export enum EInvoiceStatus {
  PROCESSING = 'processing',
  UPLOADED = 'uploaded',
  ERROR = 'error',
  SAVED = 'saved',
  COMPLETED = 'completed',
  UNDER_REVIEW = 'underReview',
  APPROVED = 'approved',
  DUPLICATE = 'duplicate',
  CONVERTED_FROM_INVOICE = 'converted_from_invoice',
  ERROR_FROM_TALLY = 'error_from_tally',
  ARCHIVED = 'archived'
}

export enum EExpenseApprovalProcessStatus {
  PROCESSING = 'processing',
  UPLOADED = 'uploaded',
  SAVED = 'saved',
  ERROR = 'error',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  DUPLICATE = 'duplicate'
}

export enum EQuotationStatus {
  SAVED = 'saved',
  DOWNLOADED = 'downloaded',
  SHARED = 'shared',
  INVOICE_GENERATED = 'invoice_generated'
}

export enum EBankStatus {
  PROCESSING = 'processing',
  ERROR = 'error',
  UNDER_REVIEW = 'underReview',
  APPROVED = 'approved',
  NEW = 'new',
  UPLOADED = 'uploaded',
  SAVED = 'saved',
  COMPLETED = 'completed',
  DUPLICATE = 'duplicate',
  ERROR_FROM_TALLY = 'error_from_tally',
  ARCHIVED = 'archived'
}

export interface IAddLedgerModelForm {
  ledgerGroup: string;
  ledgerName: string;
}

export enum EExpenseType {
  WITHOUT_ITEM = 1,
  WITH_ITEM = 2,
  JOURNAL = 3
}

export enum ESyncBtnType {
  SYNC = 1,
  SYNC_AGAINST_REFERENCE = 2,
  SYNC_APPROVED_DATA = 3
}

export enum ENarrationConfigBtnType {
  EXPENSE = 1,
  SALES = 2,
  BANK = 3
}
export interface ISyncConfigFormType {
  type: FormControl<number | null>;
}

export interface IResponsePayload<T> {
  data: T;
  statusCode: number;
  message: string;
  totalCount: number;
  moduleNames: string[];
  lastSyncTime: Date;
}

export interface ICompany {
  id: number;
  gstNumber: string;
  status: string;
  panNumber: string;
  businessName: string;
  address: string;
  locality: string;
  creditsAvailable: number | null;
  companyLogoId: number;
  createdBy: number;
  updatedBy: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdByIp: string;
  updatedByIp: string;
}
export interface IExpenseSalesStaticValues {
  baseTotal: number | null;
  subTotal: number | null;
  CGST: number | null;
  SGST: number | null;
  IGST: number | null;
  itemSubTotal: number | null;
  itemBaseTotal: number | null;
  itemCGST: number | null;
  itemSGST: number | null;
  itemIGST: number | null;
  addItemSubTotal: number | null;
  addItemBaseTotal: number | null;
  addItemCGST: number | null;
  addItemSGST: number | null;
  addItemIGST: number | null;
  gstSubTotal: number | null;
  TCS: number | null;
  TDS: number | null;
  roundOfAmount: number | null;
  grandTotal: number | null;
}
export interface IInvoiceStaticValues {
  baseTotal: number | null;
  subTotal: number | null;
  CGST: number | null;
  SGST: number | null;
  IGST: number | null;
  itemSubTotal: number | null;
  itemBaseTotal: number | null;
  itemCGST: number | null;
  itemSGST: number | null;
  itemIGST: number | null;
  addItemSubTotal: number | null;
  addItemBaseTotal: number | null;
  addItemCGST: number | null;
  addItemSGST: number | null;
  addItemIGST: number | null;
  gstSubTotal: number | null;
  TCS: number | null;
  roundOfAmount: number | null;
  grandTotal: number | null;
}

export interface IQuotationStaticValues {
  baseTotal: number | null;
  subTotal: number | null;
  CGST: number | null;
  SGST: number | null;
  IGST: number | null;
  itemSubTotal: number | null;
  itemBaseTotal: number | null;
  itemCGST: number | null;
  itemSGST: number | null;
  itemIGST: number | null;
  addItemSubTotal: number | null;
  addItemBaseTotal: number | null;
  addItemCGST: number | null;
  addItemSGST: number | null;
  addItemIGST: number | null;
  gstSubTotal: number | null;
  roundOfAmount: number | null;
  grandTotal: number | null;
}

export interface IOrderApprovalStaticValues {
  baseTotal: number | null;
  itemBaseTotal: number | null;
  roundOfAmount: number | null;
  grandTotal: number | null;
}

export enum ECommentType {
  EXPENSE = 'expense',
  EXPENSE_APPROVAL = 'expense_approval',
  SALE = 'sale',
  BANK = 'bank',
  INVOICE = 'invoice',
  QUOTATION = 'quotation'
}

export interface ICommonSelectModel {
  displayName: string;
  value: string;
}

export interface IButtonTypeModel {
  value: number;
  label: string;
}

export interface IAgainstRefModel {
  billCL: string;
  billDate: string;
  billDue: string;
  billOverdue: string;
  billParty: string;
  billRef: string;
  type: EAgainstRefModelType;
}

export enum EAgainstRefModelType {
  RECEIVABLE = 'receivable',
  PAYABLE = 'payable'
}
export interface IOrganizationCompany {
  id: number;
  businessName: string;
  status: string;
  tallyCompanyName: string | null;
  organizationId: number;
}

export interface IPageChange extends TablePageEvent {}

export interface IPageSort extends SortMeta {}

export interface ITallyCompanyModel {
  tallyGuid: string;
  tallyCompanyName: string;
}

export enum EGstType {
  S_CGST = 'S+CGST',
  IGST = 'IGST'
}
export interface IFilterPage {
  page: number;
  limit: number;
  totalRecords: number;
  sortOrder: string;
  sortBy: string;
}
export interface IEmptyLedger {
  guid: string;
  ledger: string;
}

export interface IEditData<T> {
  isEdit: boolean;
  editInfo: T | null;
}
export interface IReceivedData<T> {
  isEdit: boolean;
  editInfo: T | null;
}

export enum EInvoiceSource {
  OCR = 'ocr',
  MANUAL = 'manual',
  Bulk = 'bulk'
}

export enum EInvoiceSampleType {
  WITHOUT_ITEM = 'Without Item Invoice',
  WITH_ITEM = 'With Item Invoice',
  JOURNAL = 'Journal Invoice'
}
export enum ETableFieldType {
  TEXT = 'text',
  NUMBER = 'number',
  DATE = 'date',
  DATETIME = 'datetime',
  ACTION = 'action',
  STATUS = 'status'
}

export interface ITableColumn {
  field: string;
  placeholderField?: string;
  header: string;
  type: ETableFieldType;
  filterable?: boolean;
  sortable?: boolean;
  tooltipText?: string;
  hasTooltip?: boolean;
  editable?: boolean;
  dropdownOptions?: any[];
  dropdownLabelField?: string;
  dropdownValueField?: string;

  actionButtons?: {
    buttonType: EButtonType;
    tooltipText?: string;
    condition?: (data: any) => boolean;
    onClick: (data: any) => void;
    disabled?: (data: any) => boolean;
  }[];

  children?: ITableColumn[];
}

export enum ESectionType {
  BASIC_DETAILS = 'basic details',
  ITEM_DETAILS = 'item details',
  TCS_DETAILS = 'tcs details',
  TDS_DETAILS = 'tds details',
  OTHER_DETAILS = 'other details'
}

export enum EAdminPermission {
  DASHBOARD = 'dashboard',
  OPERATIONS = 'operations',
  MODULES = 'modules',
  PLAN = 'plan',
  ROLE = 'role',
  TALLY_COMPANY_DATA = 'tally_company_data',
  TALLY_COMPANY_FILES = 'tally_company_files',
  ADMIN_USERS = 'admin_users',
  ADMIN_ROLES = 'admin_roles',
  AGENT_CODE = 'agent_code',
  ORGANIZATION = 'organization',
  MANAGE_XML = 'manage_xml',
  REPORTS = 'reports',
  LEADS = 'leads',
  USER_DETAILS = 'user_details'
}

export enum ERoleModules {
  UPGRADE_PLAN = 'Upgrade Plan',
  DOWNLOAD_EXE = 'Download Exe',
  DASHBOARD = 'Dashboard',
  DASHBOARD_INVOICE_UPLOAD = 'Dashboard Invoice Upload',
  BUSINESS_DATA = 'Business data',
  ACCOUNTANT_RELATED_DATA = 'Accountant related data',
  USER_DATA_CA = 'User data/CA',
  BUSINESS = 'Business',
  MANAGE_BUSINESS = 'Manage Business',
  MANAGE_COMPANY = 'Manage Company',
  ALLOCATIONS = 'Allocations',
  ALLOCATE_ACCOUNTANT = 'Allocate Accountant',
  MANAGE_USER = 'Manage User',
  SALES = 'Sales',
  SALES_INBOX = 'Sales Inbox',
  SALES_REVIEW = 'Sales Review',
  SALES_ARCHIVE = 'Sales Archive',
  EXPENSE = 'Expense',
  EXPENSE_INBOX = 'Expense Inbox',
  EXPENSE_REVIEW = 'Expense Review',
  EXPENSE_ARCHIVE = 'Expense Archive',
  EXPENSE_BULK_UPLOAD = 'Expense Bulk Upload',
  SALES_BULK_UPLOAD = 'Sales Bulk Upload',
  BANK = 'Bank',
  MANAGE_BANK = 'Manage Bank',
  MANAGE_RULE = 'Manage Rule',
  BANK_INBOX = 'Bank Inbox',
  BANK_REVIEW = 'Bank Review',
  BANK_ARCHIVE = 'Bank Archive',
  INVOICE = 'Invoice',
  INVOICE_INBOX = 'Invoice Inbox',
  QUOTATION = 'Quotation',
  QUOTATION_INBOX = 'Quotation Inbox',
  ROLE_MANAGEMENT = 'Role Management',
  MANAGE_ROLES = 'Manage Roles',
  MANAGE_USER_PERMISSION = 'Manage User Permission',
  MY_DOCUMENTS = 'My Documents',
  MASTER_DATA = 'Master Data',
  EXPENSE_APPROVAL = 'Expense Approval',
  EXPENSE_APPROVAL_INBOX = 'Expense Approval Inbox',
  EXPENSE_APPROVAL_MANAGE_CATEGORY = 'Expense Approval Manage Category',
  EXPENSE_APPROVAL_MANAGE_RULE = 'Expense Approval Manage Rule',
  EXPENSE_APPROVAL_DASHBOARD = 'Expense Approval Dashboard',
  ORDER_APPROVAL = 'Order Approval',
  ORDER_APPROVAL_INBOX = 'Order Approval Inbox'
}

export enum ERoleOperations {
  ENABLE = 'Enable',
  ADD = 'Add',
  EDIT = 'Edit',
  DELETE = 'Delete',
  ASSIGN_CREDITS = 'Assign Credits',
  DOWNLOAD = 'Download',
  SHARE = 'Share',
  UPLOAD = 'Upload',
  PUSH_TO_REVIEW = 'Push to Review',
  APPROVE = 'Approve',
  PUSH_BACK_TO_INBOX = 'Push Back to Inbox',
  DELETE_STATEMENT = 'Delete Statement',
  DOWNLOAD_SAMPLE_FILE = 'Download Sample File',
  GENERATE_E_WAY_BILL = 'Generate E-Way Bill',
  GENERATE_E_INVOICE = 'Generate E-invoice',
  VIEW_INVOICE_RESPONSE = 'View Invoice Response'
}

export enum EUserModuleName {
  MASTER_MAPPING = 'Master Mapping'
}

export enum EEventRefName {
  EXPENSE = 'expenses',
  SALE = 'sale',
  INVOICE = 'invoices',
  QUOTATION = 'quotation',
  EXPENSE_APPROVAL = 'expense_approval'
}

export enum EApproverUserRole {
  APPROVER = 'Approver',
  CATEGORIZER = 'Categorizer',
  UPLOADER = 'Uploader'
}

export enum EOrderApprovalProcessStatus {
  PENDING = 'pending',
  APPROVED = 'approved'
}

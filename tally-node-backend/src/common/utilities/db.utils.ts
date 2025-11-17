export enum EStatus {
  ACTIVE = 'active',
  DEACTIVE = 'deactive',
}

export enum EPlanType {
  BASE_PLAN = 'base_plan',
  AD_ON_PLAN = 'add_on_plan',
}

export enum saleMasterAddSource {
  OCR = 'ocr',
  MANUAL = 'manual',
}

export enum gspApiLogType {
  E_WAY = 'e_way',
  E_INVOICE = 'e_invoice',
}

export enum ERazorPayOrderStatus {
  CREATED = 'created',
  ATTEMPTED = 'attempted',
  PAID = 'paid',
  FAILED = 'failed',
}

export enum EUserTypes {
  BUSINESS_OWNER = 'Business Owner',
  ACCOUNTING_FIRM = 'Accounting Firm',
  ACCOUNTANT = 'Accountant',
  BUSINESS_USER = 'Business User',
  USER = 'User',
  SUPER_ADMIN = 'Super Admin',
  AGENT = 'Agent',
  SYSTEM = 'System',
  API_KEY = 'API Key',
}

export enum ETransactionType {
  CREDIT = 'credit',
  DEBIT = 'debit',
  EXPIRED = 'expired',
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
  VIEW_INVOICE_RESPONSE = 'View Invoice Response',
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
  INVOICE_BULK_UPLOAD = 'Invoice Bulk Upload',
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
  EXPENSE_APPROVAL_DASHBOARD = 'Expense Approval Dashboard',
  EXPENSE_APPROVAL_MANAGE_CATEGORY = 'Expense Approval Manage Category',
  EXPENSE_APPROVAL_MANAGE_RULE = 'Expense Approval Manage Rule',
  ORDER_APPROVAL = 'Order Approval',
  ORDER_APPROVAL_INBOX = 'Order Approval Inbox',
}

export enum EVerificationType {
  FORGOTPASSWORD = 'forgotPassword',
}

export enum EAuditType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export enum ECompanyFields {
  GSTNUMBER = 'gstNumber',
  NAME = 'businessName',
  ACCOUNTANT = 'Accountant',
  BUISNESS_OWNER = 'Buisness Owner',
  CREDITS_AVAILABLE = 'creditsAvailable',
  STATE = 'state',
  COMPANY_LOG = 'companyLogo',
}

export enum EUserFields {
  EMAIL = 'email',
  NAME = 'displayName',
  COMPANY = 'businessName',
}

export const EDefaultOrganization = {
  ACCOMATION: 1,
};

export enum EFileUploadModule {
  COMPANY = 'company',
}

export enum EAppName {
  TALLY_BACKEND = 'tally_backend',
  TALLY_SOCKET = 'tally_socket',
}

export enum EMasterDataType {
  COMPANY_LIST = 'companyList',
  CURRENT_COMPANY = 'currentCompany',
  STOCK_ITEMS = 'stockItems',
  STOCK_UNITS = 'stockUnits',
  STOCK_GROUPS = 'stockGroups',
  LEDGER_GROUPS = 'ledgerGroups',
  LEDGERS = 'ledgers',
  COST_CENTERS = 'costCenters',
  COMPANY_GST_DETAILS = 'companyGstDetails',
  VOUCHER_TYPE = 'voucherType',
  SALES_VOUCHER_NUMBER_SERIES = 'salesVoucherNumberSeries',
  PURCHASE_VOUCHER_NUMBER_SERIES = 'purchaseVoucherNumberSeries',
  AGAINST_REFERENCE_RECEIVABLE = 'against_reference_receivable',
  AGAINST_REFERENCE_PAYABLE = 'against_reference_payable',
  AGAINST_REFERENCE_BY_LEDGER = 'against_reference_by_ledger',
  TRIAL_BALANCE_SHEET = 'trialBalanceSheet',
  LEDGER_VOUCHERS = 'ledgerVouchers',
  GST_CLASSIFICATION = 'gstClassification',
  TALLY_COMPANY_INFO = 'tallyCompanyInfo',
  GODOWNS = 'godowns',
}

export enum EExpenseType {
  WITHOUT_ITEM = 1,
  WITH_ITEM = 2,
  JOURNAL = 3,
}

export enum ESaleType {
  WITHOUT_ITEM = 1,
  WITH_ITEM = 2,
  JOURNAL = 3,
}

export enum EQuotationType {
  WITHOUT_JOURNAL_ITEM = 1,
  WITH_ITEM = 2,
}

export enum EInvoiceModuleType {
  WITHOUT_JOURNAL_ITEM = 1,
  WITH_ITEM = 2,
}

export enum EBulkUploadInvoiceType {
  WITHOUT_ITEM = 1,
  WITH_ITEM = 2,
  JOURNAL = 3,
}

export enum EFileType {
  IMAGE = 'image',
  PDF = 'pdf',
}

export enum EPageType {
  SINGLE_PAGE = 'singlePage',
  MULTI_PAGE = 'multiplePage',
}

export enum EInvoiceType {
  SINGLE_INVOICE = 'singleInvoice',
  MULTIPLE_INVOICE = 'multipleInvoice',
}

export enum EAccomationOcrJobStatus {
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  ERROR = 'error',
}

export enum EAccomationOcrFileUploadModule {
  EXPENSE = 'expense',
  EXPENSE_APPROVAL = 'expense_approval',
  SALE = 'sale',
  BANK = 'bank',
  ORGANIZATION = 'organization',
}

export enum EExpenseProcessStatus {
  PROCESSING = 'processing',
  UPLOADED = 'uploaded',
  ERROR = 'error',
  SAVED = 'saved',
  COMPLETED = 'completed',
  UNDER_REVIEW = 'underReview',
  APPROVED = 'approved',
  DUPLICATE = 'duplicate',
  ERROR_FROM_TALLY = 'error_from_tally',
  ARCHIVED = 'archived',
}

export enum EExpenseApprovalProcessStatus {
  PROCESSING = 'processing',
  UPLOADED = 'uploaded',
  SAVED = 'saved',
  ERROR = 'error',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  DUPLICATE = 'duplicate',
}

export enum ESaleProcessStatus {
  PROCESSING = 'processing',
  UPLOADED = 'uploaded',
  ERROR = 'error',
  SAVED = 'saved',
  COMPLETED = 'completed',
  UNDER_REVIEW = 'underReview',
  APPROVED = 'approved',
  DUPLICATE = 'duplicate',
  ERROR_FROM_TALLY = 'error_from_tally',
  ARCHIVED = 'archived',
  CONVERTED_FROM_INVOICE = 'converted_from_invoice',
}

export enum EBankFileStatus {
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
  ARCHIVED = 'archived',
}

export enum EQuotationProcessStatus {
  SAVED = 'saved',
  DOWNLOADED = 'downloaded',
  SHARED = 'shared',
  INVOICE_GENERATED = 'invoice_generated',
}

export enum EInvoiceSource {
  OCR = 'ocr',
  MANUAL = 'manual',
  BULK = 'bulk',
}

export enum ECommentType {
  EXPENSE = 'expense',
  EXPENSE_APPROVAL = 'expense_approval',
  SALE = 'sale',
  BANK = 'bank',
  INVOICE = 'invoice',
  QUOTATION = 'quotation',
}

export enum EUploadBankFile {
  IN_PROGRESS = 'inProgress',
  COMPLETED = 'completed',
  ERROR = 'error',
}
export enum EBankFileType {
  PDF = 'pdf',
  XLS = 'xls',
}

export enum EBankSetOffType {
  AGAINST_REFERENCE = 'Agst Ref',
  ON_ACCOUNT = 'On Account',
  NEW_REFERENCE = 'New Ref',
  ADVANCE = 'Advance',
}

export enum EAgainstRefModelType {
  RECEIVABLE = 'receivable',
  PAYABLE = 'payable',
}

export enum EEmailHTMLTemplate {
  OTP_VERIFICATION = 'otp-verification',
  SIGNUP_CONFIRMATION = 'signup-confirmation',
}

export enum ECompanyLedgerMappingModuleType {
  EXPENSE = 'expense',
  SALES = 'sales',
}

export enum ECompanyGstLedgerMappingModuleType {
  EXPENSE = 'expense',
  SALES = 'sales',
}

export enum EAdminModules {
  DASHBOARD = 'dashboard',
  OPERATIONS = 'operations',
  MODULES = 'modules',
  PLANS = 'plan',
  ROLES = 'role',
  USERS = 'users',
  ORGANIZATION = 'organization',
  ADMIN_ROLES = 'admin_roles',
  ADMIN_USERS = 'admin_users',
  AGENT_CODE = 'agent_code',
  MANAGE_XML = 'manage_xml',
  REPORTS = 'reports',
  LEADS = 'leads',
}

export enum EAdminOperations {
  ENABLE = 'enable',
  ADD = 'add',
  EDIT = 'edit',
  DELETE = 'delete',
  UPLOAD = 'upload',
  DOWNLOAD = 'download',
}

export enum EDocumentModuleName {
  EXPENSE = '1',
  SALES = '2',
  BANK = '3',
}

export enum EBulkUploadModule {
  EXPENSE = 1,
  SALES = 2,
  INVOICE = 3,
}

export enum EBulkUploadStatus {
  UPLOADED = 'uploaded',
  PROCESSING = 'processing',
  PROCESSED = 'processed',
  ERROR = 'error',
}

export enum EItemGSTMapType {
  C_S_GST = 'c_s_gst',
  I_GST = 'i_gst',
}

export enum EGstType {
  S_CGST = 'S+CGST',
  IGST = 'IGST',
}

export enum EReportSequencePrefixType {
  COMPANY = 'company',
  INSTALLATION = 'installation',
  USER_INFO = 'user info',
  SUBSCRIPTION = 'subscription',
}

export enum EReportSeries {
  COMPANY = 'CMP',
  INSTALLATION = 'INT',
  USER_INFO = 'USR',
  SUBSCRIPTION = 'SUB',
}

export enum EReportPadStart {
  monthCount = 3,
  totalCount = 4,
}

export enum EOrganizationProcessStatus {
  PROCESSING = 'processing',
  UPLOADED = 'uploaded',
  ERROR = 'error',
  SAVED = 'saved',
  COMPLETED = 'completed',
}

export enum EInvoiceUploadModule {
  SALES = 'sale',
  EXPENSE = 'expense',
}

export enum ELedgerGroupType {
  CR_DR = 'cr_dr',
  INC_EXP = 'inc_exp',
}

export enum ESrNoSequenceType {
  EXPENSE = 'expense',
  EXPENSE_APPROVAL = 'expense_approval',
  SALES = 'sales',
}

export enum ESapMasterDataType {
  BRANCH = 'branch',
}

export enum EExpenseApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum EEventType {
  UPLOADED = 'UPLOADED',
  ADDED = 'ADDED',
  UPDATED = 'UPDATED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  DELETED = 'DELETED',
  PUSHED_TO_TALLY = 'PUSHED_TO_TALLY',
  CONVERTED = 'CONVERTED',
  CLONE = 'CLONE',
}

export enum EOrderApprovalProcessStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
}

export interface IInstallationReport {
  installationDt: string;
  installationId: string;
  organizationName: string;
  actualName: string;
  actualEmail: string;
  actualPhone: string;
  crmLeadName: string;
  crmLeadEmail: string;
  crmLeadPhone: string;
  planName: string;
  planPendingDay: number;
  companies: number;
  businessUsers: number;
  accountants: number;
}

export interface ICompanyInfoReport {
  createdDt: string;
  installationId: string;
  companyId: string;
  tallyCompanyName?: string;
  businessName: string;
  gstNumber: string;
  industry: string;
  leadEmail: string;
  leadPhone: string;
  crmLeadName: string;
  crmLeadEmail: string;
  crmLeadNumber: string;
  organizationName: string;
  planName: string;
  isActive: boolean;
  bank: IBankCount;
  expense: IExpenseCount;
  sale: ISaleCount;
}

export interface ISubscriptionReport {
  createdAt: string;
  installationId: string;
  subscriptionId: string;
  organizationName: string;
  organizationCreatedAt: string;
  leadEmail: string;
  leadPhone: string;
  planName: string;
  planType: string;
  noOfBusiness: number;
  noOfBusinessUsed: number;
  noOfUser: number;
  noOfUserUsed: number;
  noOfCredit: number;
  planPendingDay: number;
}

export interface IUserInfoReport {
  installationId: string;
  userId: string;
  displayName: string;
  number?: string;
  email: string;
  lastLoginAt?: string;
  totalWebLogin: number;
  totalExeLogin: number;
  designation?: string;
}

export interface IUsageInfoReport {
  installationId: string;
  userId: string;
  displayName: string;
  isActive: boolean;
  number: string;
  email: string;
  totalWebLogin: number;
  totalExeLogin: number;
  lastLoginAt?: string;
  lastActivityAt?: string;
  totalSaleUploadExcel: number;
  totalSaleUploadPdf: number;
  totalSalesFromExcel: number;
  totalSalesFromOCR: number;
  totalExpenseUploadExcel: number;
  totalExpenseUploadPdf: number;
  totalExpensesFromExcel: number;
  totalExpensesFromOCR: number;
  bankPdfUploads: number;
  bankXlsUploads: number;
  totalTransactionsFromOCR: number;
  totalTransactionsFromExcel: number;
  activityCountInRange: number;
}

export interface IBankCount {
  inbox: number;
  review: number;
  archive: number;
  deleted: number;
  total: number;
}

export interface IExpenseCount {
  inbox: number;
  review: number;
  archive: number;
  deleted: number;
  total: number;
}

export interface ISaleCount {
  inbox: number;
  review: number;
  archive: number;
  deleted: number;
  total: number;
}

export type IReportType = 'installations' | 'company-info' | 'user-info' | 'subscriptions';

export interface IInstallationReportBody {
  page: number;
  limit: number;
  search: string;
  exportData: boolean;
  exportFileType: string;
  filterPlan: string | null;
  actualName: string | null;
  actualEmail: string | null;
  actualPhone: string | null;
  organizationName: string | null;
}

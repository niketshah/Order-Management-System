import { FormControlType } from './common.model';

export interface IDashboard {
  id: number;
  gstNumber: string;
  status: string;
  panNumber: string;
  businessName: string;
  address: string;
  locality: string;
  creditsAvailable?: number;
  companyLogoId: any;
  createdBy: number;
  updatedBy?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdByIp: string;
  updatedByIp?: string;
  organization: Organization;
  bank: IBankCount;
  expense: IExpenseCount;
  sale: ISaleCount;
}

export interface Organization {
  id: number;
  name: string;
  description: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  leadId: number;
  createdBy: number;
  updatedBy: number | null;
  createdByIp: string;
  updatedByIp: string | null;
  organizationPlanHistory: IOrganizationPlanHistory[];
}

export interface IOrganizationPlanHistory {
  id: number;
  planId: number;
  organizationId: number;
  razorPayOrderHistoryId: number;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdByIp: string;
  updatedByIp: string | null;
  createdBy: number;
  updatedBy: number | null;
  plan: IPlan;
}

export interface IPlan {
  id: number;
  userTypeId: number;
  name: string;
  description: string;
  isPrivate: boolean;
  noOfUser: number;
  noOfCredit: number;
  noOfDays: number;
  noOfBusiness: number;
  startDate: string;
  endDate: string;
  amount: number;
  features: string;
  order: number;
  status: string;
  planType: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdByIp: string;
  updatedByIp: string | null;
  createdBy: number;
  updatedBy: number | null;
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

export interface IDashboardCount {
  sales: IChartCount;
  expense: IChartCount;
  bank: IChartCount;
  users: {
    activeUsers: number;
    users: number;
  };
  organization: {
    activeOrganization: number;
    organization: number;
  };
  company: {
    activeCompany: number;
    company: number;
  };
}

export interface ITopOrganizationGrid {
  organizationGrid: IOrganization[];
}

export interface ITopCompanyGrid {
  companyGrid: ITopCompanies[];
}

export interface ITopUserGrid {
  userGrid: ITopUsers[];
}

export interface IDashboardData extends IDashboardCount, ITopOrganizationGrid, ITopCompanyGrid, ITopUserGrid {}
export interface IChartCount {
  deleted: string;
  inbox: string;
  review: string;
  archive: string;
}

export interface IDashboardFilter {
  range: Date;
}

export interface IOrganization {
  id: number;
  organization: string;
  createdAt: Date;
  createdByName: string;
  createdByEmail: string;
}

export interface ITopCompanies {
  companyId: number;
  companyName: string;
  organizationName: string;
  transactions: string;
}

export interface ITopUsers {
  userId: number;
  organizationName: string;
  userName: string;
  transactions: string;
}

export interface IDashboardFilterForm extends FormControlType<IDashboardFilter> {}

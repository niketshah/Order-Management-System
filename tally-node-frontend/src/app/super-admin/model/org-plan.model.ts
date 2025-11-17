export interface IOrgPlan {
  id: number;
  name: string;
  status: string;
  organizationPlanBalance: IOrganizationPlanBalance[];
  organizationPlanHistory: IOrganizationPlanHistory[];
  createdByUser: {
    email: string;
  };
  crmLeadName: string;
  crmLeadEmail: string;
  crmLeadNumber: string;
  crmLink: string;
  gst: string;
}

export interface IOrganizationPlanBalance {
  creditBalance: number;
}

export interface IOrganizationPlanHistory {
  id: number;
  planId: number;
  razorPayOrderHistoryId?: number;
  endDate: string;
  plan: IPlan;
  daysRemaining: number | string;
}

export interface IPlan {
  id: number;
  name: string;
  noOfCredit: number;
  amount: number;
  status: string;
  planType: string;
}

//  Manage Org Credit

export interface IManageOrgCredit {
  orgId: number;
  isAssign: boolean;
  creditBalance: number;
}

// Credit History

export interface IOrgCreditHistory {
  id: number;
  creditValue: number;
  closingCredit: number;
  transactionType: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdByIp: string;
  updatedByIp: string | null;
  createdBy: number;
  updatedBy: number | null;
  createdByUser: CreatedByUser;
}

export interface CreatedByUser {
  displayName: string;
}

export interface IExtendPlanDate {
  id: number;
  planId: number;
  oldDate: string;
  newDate: string;
}
export interface IManageOrgBusiness {
  orgId: number;
  noOfUser: number;
  noOfBusiness: number;
}

export interface IOrganizationPlanBalanceResponse {
  organizationPlanBalance: IOrganizationPlanBalance;
}

export interface IOrganizationPlanBalance extends IManageOrgBusiness {
  id: number;
}

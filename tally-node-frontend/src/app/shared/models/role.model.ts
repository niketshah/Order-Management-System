export interface IRoleModel {
  id: number;
  name: string;
  defaultRole: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdByIp: string;
  updatedByIp: string;
  createdBy: number | null;
  updatedBy: number | null;
  userTypeId: number | null;
  organizationId: number | null;
  createdByUser: IUserModel | null;
  updatedByUser: IUserModel | null;
}

export interface IUserModel {
  id: number;
  displayName: string;
  email: string;
  number: string;
  password: string;
  status: string;
  leadId: number;
  isMigrated: boolean;
  tokenVersion: string;
  userReportPrefix: string;
  adminRoleId: any;
}

export interface IRoleAllocationModel {
  displayName: string;
  email: string;
  businessName: string;
  companyId: number;
  roleName: string;
  userType: string;
  userId: number;
  nonDefaultIds: INonDefaultId[];
  roles: string[];
}

export interface INonDefaultId {
  id: number;
  name: string;
}

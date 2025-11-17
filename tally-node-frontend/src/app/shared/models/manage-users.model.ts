import { FormControlType } from './common.model';

export interface IAddManageUser {
  name: string;
  number: string;
  email: string;
  companyId: unknown;
  roleId: number;
}

export interface IManageUserForm extends FormControlType<IAddManageUser> {}

export interface IManageUsers {
  id: number;
  displayName: string;
  email: string;
  number: string;
  status: string;
  userCompany: IUserCompany[];
  userRoles: IUserRole[];
}

export interface IUserCompany {
  id: number;
  companyId: ICompanyId;
}

export interface ICompanyId {
  id: number;
  businessName: string;
}

export interface IUserRole {
  id: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdBy: number;
  updatedBy: string | null;
  createdByIp: string;
  updatedByIp: string | null;
  roleId: IRoleId;
}

export interface IRoleId {
  id: number;
  name: string;
  defaultRole: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdBy: number;
  updatedBy: number | null;
  createdByIp: string;
  updatedByIp: string | null;
}

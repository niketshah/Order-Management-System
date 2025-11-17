export interface AddAccountantModel {
  name: string;
  number: string;
  email: string;
  companyId: number[];
  organizationId: number;
}
export interface UpdateAccountModel {
  name: string;
  number: string;
  email: string;
  addCompany: number[];
  removeCompany: number[];
}

export interface ListAccountDataModel {
  id: number;
  displayName: string;
  email: string;
  number: string;
  status: string;
  userCompany: UserCompanyModel[];
  userRoles?: IUserRole[];
}
export interface UserCompanyModel {
  id: number;
  companyId: CompanyModel;
}
export interface CompanyModel {
  id: number;
  businessName: string;
}
export interface IUserRole {
  id: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: any;
  createdBy: number;
  updatedBy: any;
  createdByIp: string;
  updatedByIp: any;
  roleId: IRoleId;
}
export interface IRoleId {
  id: number;
  name: string;
  defaultRole: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: any;
  createdBy: number;
  updatedBy?: number;
  createdByIp: string;
  updatedByIp?: string;
}

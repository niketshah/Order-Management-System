import { UserCompanyModel } from './accountant.model';
import { IUserCompany, IUserRole } from './manage-users.model';

export interface BusinessUserModel {
  id: number;
  displayName: string;
  email: string;
  number: string;
  status: string;
  userCompany: UserCompanyModel[];
}

export interface AddBusinessUserModel {
  name: string;
  number: string;
  email: string;
  companyId: number[];
}

export interface UpdateBusinessUserModel {
  name: string;
  number: string;
  email: string;
  addCompany: number[];
  removeCompany: number[];
}

export interface EditInfo {
  id: number;
  displayName: string;
  number: string;
  email: string;
  userCompany: number[];
  removeCompany: number[];
}

export interface IManageUsersEditInfo {
  id: number;
  displayName: string;
  number: string;
  email: string;
  userCompany: IUserCompany[];
  removeCompany: number[];
  userRoles: IUserRole[];
}
export interface ReceivedData<T> {
  isEdit: boolean;
  editInfo: T | null;
}

export interface IEditBusinessUserInfo {
  id: number;
  displayName: string;
  number: string;
  email: string;
  userCompany: number[];
  removeCompany: number[];
}

export interface IReceivedBusinessUseData {
  isEdit: boolean;
  editInfo: IEditBusinessUserInfo | null;
}

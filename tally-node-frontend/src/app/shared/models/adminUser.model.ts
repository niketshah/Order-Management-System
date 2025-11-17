import { FormControlType } from './common.model';

export interface IUserTypes {
  id: number;
  name: string;
}

export interface IAdminUserCreate {
  id: number;
  name: string;
  email: string;
  number: string;
  userType: string;
  role: string;
}

export interface IAdminUserCreateForm extends FormControlType<IAdminUserCreate> {}

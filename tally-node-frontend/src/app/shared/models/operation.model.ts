import { FormControlType } from './common.model';

export interface IOperations {
  id: number;
  name: string;
  status: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  deletedAt: Date | null;
  createdBy: number;
  updatedBy: number | null;
  createdByUser: {
    displayName: string;
  } | null;
  createdByIp: string;
  updateByUser: {
    displayName: string;
  } | null;
  updatedByIp: string;
}

export interface IOperationList {
  id: number;
  name: string;
}

export interface IOperationCreate {
  id: number;
  operationName: string;
}

export interface IOperationForm extends FormControlType<IOperationCreate> {}

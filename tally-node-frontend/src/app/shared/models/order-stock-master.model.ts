import { FormControlType } from './common.model';

export interface IOrderStockMasters {
  id: number;
  companyId: number;
  name: string;
  guid: string;
  unit: string;
  rate: number;
  qty: number;
  assets: string[];
  assetsUrls: string[];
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

export interface IOrderStockMasterCreate {
  id: number;
  name: string;
  guid: string;
  unit: string;
  rate: number;
  qty: number;
  assets: unknown; // string[];
  companyId?: number;
}

export interface IOrderStockMasterCreateForm extends FormControlType<IOrderStockMasterCreate> {}

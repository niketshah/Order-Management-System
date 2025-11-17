import { FormControl } from '@angular/forms';
import { FormControlType } from './common.model';

export interface IAgentCodes {
  id: number;
  name: string;
  description: string;
  agentCode: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: number;
  updatedBy: any;
  isActive: boolean;
  validFrom: Date;
  validTo: Date;
  createdByUser: { displayName: string } | null;
  updatedByUser: { displayName: string } | null;
  organizationCount: number;
  usersCount: number;
  attachedUsers: { id: number; displayName: string }[];
}

export type IAgentCodeList = {
  id: number;
  agentCode: string;
}[];

export interface IAgentCode {
  id: number;
  name: string;
  description: string;
  validFrom: Date;
  validTo: Date;
}

export interface IAgentCodeForm extends FormControlType<IAgentCode> {}

export interface IAssignUser {
  userIds: number[];
  agentCodeId: number;
}

export interface IAssignUserForm {
  userIds: FormControl<number[] | null>;
  agentCodeId: FormControl<number | null>;
}

// ADD - EDIT PLAN FORM AND MODEL

import { FormControl } from '@angular/forms';

export interface IPlanForm {
  order: FormControl<number | null>;
  name: FormControl<string | null>;
  description: FormControl<string | null>;
  userTypeId: FormControl<number | null>;
  isPrivate: FormControl<boolean | null>;
  noOfUser: FormControl<number | null>;
  noOfCredit: FormControl<number | null>;
  noOfDays: FormControl<number | null>;
  noOfBusiness: FormControl<number | null>;
  startDate: FormControl<Date | null>;
  features: FormControl<string | null>;
  endDate: FormControl<Date | null>;
  amount: FormControl<number | null>;
  planType: FormControl<string | null>;
  planModuleIds: FormControl<number[] | null>;
}

export interface IAddEditPlan {
  order: number;
  name: string;
  description: string;
  userTypeId: number;
  isPrivate: boolean;
  noOfUser: number;
  noOfCredit: number;
  noOfDays: number;
  noOfBusiness: number;
  startDate: Date;
  endDate: Date;
  amount: number;
  features: string;
  planType: string;
  planModuleIds: number[];
}

export interface ICommonDataModel<T> {
  actualName: string;
  actualValue: T;
}

export interface IPlanModules {
  id: number;
  name: string;
  parentModuleId: number;
  parentModule: string;
}

export interface ILookUpUserType {
  id: number;
  name: string;
  description: string;
}

export interface IPlanList {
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

import { FormControl } from '@angular/forms';
import { IOperationList } from './operation.model';

export interface IModules {
  id: number;
  name: string;
  description: string;
  status: string;
  icon: string;
  path: string;
  menuName: string;
  createdAt: string;
  updatedAt: string;
  parentModuleId: number;
  createdByUser: {
    displayName: string;
  } | null;
  updatedByUser: {
    displayName: string;
  } | null;
  parentModule: { name: string; id: number };
  operation: IOperationList[];
  operationNames: string;
}

export interface IModulesCreate {
  id: number;
  moduleName: string;
  description: string;
  parentModule: number;
  operations: number[];
}

export interface IModulesForm {
  id: FormControl<number | null>;
  moduleName: FormControl<string | null>;
  description: FormControl<string | null>;
  parentModule: FormControl<number | null>;
  operations: FormControl<number[] | null>;
}

export interface IParentModules {
  id: number;
  name: string;
}

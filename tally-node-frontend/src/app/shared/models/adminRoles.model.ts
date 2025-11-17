import { FormArray, FormControl, FormGroup } from '@angular/forms';

export interface IAdminPermissionsList extends Array<IAdminModulePermission> {}

export interface IAdminModulePermission {
  module: string;
  operations: string[];
}

export interface IAdminModulePermissionFormGroup {
  module: FormControl<string | null>;
  operations: FormArray<FormGroup<IAdminOperationForm>>;
}

export interface IAdminOperationForm {
  name: FormControl<string | null>;
  isSelected: FormControl<boolean | null>;
}

export interface IAdminPermissionsFormGroup {
  modules: FormArray<FormGroup<IAdminModulePermissionFormGroup>>;
  roleName: FormControl<string | null>;
}

export interface IAdminCreateRolePayload {
  roleName: string;
  permissions: IAdminModulePermission[] | [];
}

export interface IAdminRoles {
  id: number;
  name: string;
  defaultRole: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: number;
  createdByIp: string;
  permissions: IAdminModulePermission[];
  createdByUser: {
    displayName: string;
  };
  updatedByUser: {
    displayName: string;
  };
}

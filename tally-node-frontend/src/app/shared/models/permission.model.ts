interface IRolePermission {
  moduleId: number;
  module: { name: string };
  operation: IOperations[];
}

interface IOperations {
  operationId: number;
  operation: { name: string };
}

export interface IPermissionResponse {
  id: number;
  rolePermissions: IRolePermission[];
}

export interface IPermission {
  formName: string;
  operationName: string[];
}

export interface IPermissionStore {
  modules: string[];
  permissions: IPermission[];
}

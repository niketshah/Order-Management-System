import { SetMetadata } from '@nestjs/common';
import { ERoleModules, ERoleOperations } from '../utilities/db.utils';

/**
 * A decorator to define RolePermission for a route or controller.
 * @param module - The name of the module.
 * @param operation - The name of the operation (e.g., Enable, Add, Edit, Delete).
 */
export const RolePermission = (permissionList: { module: ERoleModules; operation: ERoleOperations }[]) => SetMetadata('rolePermission', permissionList);

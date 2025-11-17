import { SetMetadata } from '@nestjs/common';
import { EAdminModules, EAdminOperations } from '../utilities/db.utils';

export const AdminRolePermission = (permissionList: { module: EAdminModules; operation: EAdminOperations }[]) => SetMetadata('adminRolePermission', permissionList);

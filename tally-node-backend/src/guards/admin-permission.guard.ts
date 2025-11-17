import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { EAdminModules, EAdminOperations, EUserTypes } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { PermissionService } from 'src/permission/permission.service';

@Injectable()
export class AdminPermissionGuard implements CanActivate {
  @Inject(Reflector)
  reflector: Reflector;

  @Inject(PermissionService)
  permissionService: PermissionService;

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissionList = this.reflector.get<{ module: EAdminModules; operation: EAdminOperations }[]>('adminRolePermission', context.getHandler());

    if (!requiredPermissionList?.length) {
      throw new ForbiddenException('Permission metadata is missing');
    }

    const request = context.switchToHttp().getRequest();
    const { userDetails } = request; // Assuming user is already set in the request

    if (!userDetails) {
      throw new ForbiddenException(responseMessage.accessDenied());
    }

    if (![EUserTypes.AGENT, EUserTypes.SUPER_ADMIN].includes(userDetails.userType)) {
      throw new ForbiddenException(responseMessage.accessDenied());
    }

    const hasPermission = await this.permissionService.checkAdminPermission(requiredPermissionList, userDetails.userId);

    if (!hasPermission) {
      throw new ForbiddenException(responseMessage.accessDenied());
    }

    return true;
  }
}

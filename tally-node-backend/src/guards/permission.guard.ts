import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { PermissionService } from 'src/permission/permission.service';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permissionService: PermissionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissionList = this.reflector.get<{ module: ERoleModules; operation: ERoleOperations }[]>('rolePermission', context.getHandler());

    if (!requiredPermissionList?.length) {
      throw new ForbiddenException('Permission metadata is missing');
    }

    const request: ExtendedRequest = context.switchToHttp().getRequest();
    const { userDetails } = request;

    if (!userDetails) {
      throw new ForbiddenException(responseMessage.accessDenied());
    }

    const hasPermission = await this.permissionService.checkPermission(
      userDetails.organizationId,
      userDetails.userId,
      requiredPermissionList,
      userDetails.companyName ? userDetails.companyId?.[0] : null,
    );

    if (!hasPermission) {
      throw new ForbiddenException(responseMessage.accessDenied());
    }

    return true;
  }
}

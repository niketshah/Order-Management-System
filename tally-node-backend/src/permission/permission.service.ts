import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import moment from 'moment';
import { EAdminModules, EAdminOperations, EPlanType, ERoleModules, ERoleOperations, EUserTypes } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { PlanModule } from 'src/entities/planModule.entity';
import { RolePermission } from 'src/entities/rolePermission.entity';
import { RolePermissionOperation } from 'src/entities/rolePermissionOperation.entity';
import { User } from 'src/entities/user.entity';
import { UserRole } from 'src/entities/userRole.entity';
import { In, IsNull, MoreThanOrEqual, Repository } from 'typeorm';

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(RolePermissionOperation)
    private readonly rolePermissionOperationRepository: Repository<RolePermissionOperation>,

    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,

    @InjectRepository(OrganizationPlanHistory)
    private readonly organizationPlanHistoryRepository: Repository<OrganizationPlanHistory>,

    @InjectRepository(PlanModule)
    private readonly planModuleRepository: Repository<PlanModule>,
  ) {}

  async checkPermission(
    organizationId: number,
    userId: number,
    requiredPermissionList: { module: ERoleModules; operation: ERoleOperations }[],
    companyId: number,
  ): Promise<boolean> {
    /** Fetch active plan of organization */
    const activePlan = await this.organizationPlanHistoryRepository.findOne({
      where: {
        organizationId,
        endDate: MoreThanOrEqual(moment().format('YYYY-MM-DD')),
        plan: {
          planType: EPlanType.BASE_PLAN,
        },
      },
    });

    /** Throw an error if active plan not found */
    if (!activePlan) {
      throw new ForbiddenException(responseMessage.notFoundMessage('Active Plan'));
    }

    /** Check this module is enabled in active plan */
    const isPlanModuleEnabled = await this.planModuleRepository.findOne({
      where: {
        planId: activePlan.planId,
        module: {
          name: In(requiredPermissionList.map(e => e.module)),
        },
      },
    });

    /** return false to throw an error of access denied if user active plan does not have module enabled  */
    if (!isPlanModuleEnabled) {
      throw new ForbiddenException(responseMessage.permissionDenied('access this module'));
    }

    let userRole: UserRole;

    /** First find role company wise */
    if (companyId) {
      userRole = await this.userRoleRepository.findOne({ where: { userId: { id: userId }, companyId: { id: companyId } }, relations: { roleId: true } });
    }

    /** if user's company wise role is not assigned then fine default user role */
    if (!userRole) {
      userRole = await this.userRoleRepository.findOne({ where: { userId: { id: userId }, companyId: { id: IsNull() } }, relations: { roleId: true } });
    }

    /** If user role not found then throw an error */
    if (!userRole) {
      throw new ForbiddenException(responseMessage.notFoundMessage('Role'));
    }

    const rolePermissionInfo = await this.rolePermissionRepository.find({
      where: {
        roleId: { id: userRole.roleId.id },
        module: { name: In(requiredPermissionList.map(e => e.module)) },
      },
      relations: { module: true },
    });

    /** If user role does not have given module permission then return false */
    if (!rolePermissionInfo.length) {
      return false;
    }

    const rolePermissionOperationInfo = await this.rolePermissionOperationRepository.find({
      where: { rolePermissionId: { id: In(rolePermissionInfo.map(e => e.id)) } },
      relations: { operation: true, rolePermissionId: true },
    });

    /** If user role does not have given operation permission in given module then return false */
    if (!rolePermissionOperationInfo.length) {
      return false;
    }

    for (const requiredPermission of requiredPermissionList) {
      const rolePermission = rolePermissionInfo.find(e => e.module.name === requiredPermission.module);
      if (rolePermission) {
        const rolePermissionOperation = rolePermissionOperationInfo.find(e => e.rolePermissionId.id === rolePermission.id && e.operation.name === requiredPermission.operation);
        if (rolePermissionOperation) {
          return true;
        }
      }
    }

    return false;
  }

  async getUserPermission(companyId: number | null, req: any) {
    const userId: number = req.userDetails.userId;
    const organizationId: number = req.userDetails.organizationId;
    if (!userId) throw new ConflictException(responseMessage.notFoundMessage('User'));

    /** Fetch active plan of organization */
    const activePlan = await this.organizationPlanHistoryRepository.findOne({
      where: {
        organizationId,
        endDate: MoreThanOrEqual(moment().format('YYYY-MM-DD')),
        plan: {
          planType: EPlanType.BASE_PLAN,
        },
      },
    });

    /** Throw an error if active plan not found */
    if (!activePlan) {
      throw new ForbiddenException(responseMessage.notFoundMessage('Active Plan'));
    }

    /** find all enabled modules of active plan */
    const planModules = await this.planModuleRepository.find({
      where: {
        planId: activePlan.planId,
      },
      select: {
        moduleId: true,
      },
    });

    const planModuleIds = planModules.map(e => e.moduleId);

    const relations = {
      relations: {
        roleId: { rolePermissions: { module: true, operation: { operation: true } } },
      },
      select: {
        roleId: {
          id: true,
          rolePermissions: {
            id: true,
            moduleId: true,
            module: {
              name: true,
            },
            operation: {
              id: true,
              operationId: true,
              operation: {
                name: true,
              },
            },
          },
        },
      },
    };

    let userRole = await this.userRoleRepository.findOne({
      where: {
        userId: { id: userId },
        companyId: { id: companyId ?? IsNull() },
        roleId: { rolePermissions: { moduleId: In(planModuleIds) } },
      },
      ...relations,
    });

    if (!userRole && companyId) {
      userRole = await this.userRoleRepository.findOne({
        where: {
          userId: { id: userId },
          companyId: IsNull(),
          roleId: { rolePermissions: { moduleId: In(planModuleIds) } },
        },
        ...relations,
      });
    }

    if (!userRole) throw new ConflictException(responseMessage.notFoundMessage('User Role'));
    const moduleNames = [];
    if (userRole && userRole.roleId && userRole.roleId.rolePermissions) {
      userRole.roleId.rolePermissions.forEach(item => {
        if (item.module && item.operation.length && item.module.name) {
          moduleNames.push(item.module.name);
        }
      });
    }

    return {
      data: userRole.roleId,
      moduleNames: moduleNames,
    };
  }

  async getAdminUserPermissions(req: any) {
    const { userId, userType } = req.userDetails;
    try {
      if ([EUserTypes.SUPER_ADMIN, EUserTypes.AGENT].includes(userType)) {
        const user = await this.userRepository.findOne({ where: { id: userId }, relations: { adminRole: true } });

        if (!user.adminRole.permissions) {
          throw new ForbiddenException(responseMessage.notFoundMessage('Permission Not'));
        }

        const permissions = user.adminRole.permissions.map(item => {
          return { formName: item.module, operationName: item.operations };
        });

        const modules = permissions.filter(x => x.operationName.length).map(x => x.formName);
        return { data: { permissions, modules } };
      } else {
        return [];
      }
    } catch (error) {
      throw error;
    }
  }

  async checkAdminPermission(
    permission: {
      module: EAdminModules;
      operation: EAdminOperations;
    }[],
    userId: number,
  ) {
    try {
      const user = await this.userRepository.findOne({
        where: { id: userId },
        relations: { adminRole: true },
      });

      const userPermissions = user?.adminRole?.permissions;
      if (!userPermissions) {
        return false;
      }

      const hasPermission = permission.some(reqPermission => {
        return userPermissions.some(userPermission => {
          return userPermission.module === reqPermission.module && userPermission.operations.some(operation => operation.includes(reqPermission.operation));
        });
      });

      return hasPermission;
    } catch (error) {
      throw error;
    }
  }
}

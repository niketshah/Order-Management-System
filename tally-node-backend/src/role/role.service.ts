import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { UserRole } from 'src/entities/userRole.entity';
import { DataSource, FindOptionsWhere, ILike, In, IsNull, Not, Repository } from 'typeorm';
import { AssignRoleDto } from './dto/assign-role.dto';
import { AuditLog } from 'src/entities/auditLog.entity';
import { EAuditType, EDefaultOrganization, EUserTypes } from 'src/common/utilities/db.utils';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { User } from 'src/entities/user.entity';
import { Role } from 'src/entities/role.entity';
import { Company } from 'src/entities/company.entity';
import { ListRoleDto } from './dto/list-role.dto';
import { ListUserPermissionDto } from './dto/list-user-permission.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { UserType } from 'src/entities/user-type.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { RolePermission } from 'src/entities/rolePermission.entity';
import { RolePermissionOperation } from 'src/entities/rolePermissionOperation.entity';

@Injectable()
export class RoleService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly auditLogService: AuditLogService,

    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,

    @InjectRepository(UserType)
    private readonly userTypeRepository: Repository<UserType>,

    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
  ) {}

  async getRoleList(listRoleDto: ListRoleDto, req: any) {
    const { page, limit, search, sortBy, sortOrder } = listRoleDto;

    const { userType, organizationId } = req.userDetails;

    const condition: any = {
      where: {},
      relations: { createdByUser: true, updatedByUser: true, userTypeId: true },
      select: { createdByUser: { displayName: true }, updatedByUser: { displayName: true }, userTypeId: { name: true } },
    };

    /** Pagination */
    if (page && limit) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }

    /** Sorting */
    if (sortBy && sortOrder) {
      const sortableColumns = ['name', 'createdAt'];
      if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
      condition.order = { [sortBy]: sortOrder };
    }

    const searchCondition: FindOptionsWhere<Role> = {};
    if (search) {
      searchCondition.name = ILike(`%${search}%`);
    }

    /** SuperAdmin Access */
    if (EUserTypes.SUPER_ADMIN === userType) {
      condition.where = { ...searchCondition, defaultRole: true };
    } else {
      if (listRoleDto.showDefaultUserRoles) {
        condition.where = [
          {
            ...searchCondition,
            defaultRole: true,
            userTypeId: { name: EUserTypes.USER },
          },
          {
            ...searchCondition,
            organizationId: { id: organizationId },
          },
        ];
      } else {
        condition.where = { ...searchCondition, organizationId: { id: organizationId } };
      }
    }

    /** Fetch Data */
    const [data, totalCount] = await this.roleRepository.findAndCount(condition);

    return { data, totalCount };
  }

  async createRole(createRoleDto: CreateRoleDto, req: any) {
    const { name, rolePermission, userType } = createRoleDto;
    const { userId, organizationId, userType: logInUserType } = req.userDetails;
    const createdByIp = CommonUtils.getIpFromReq(req);

    /** Check duplicate Name Validation */
    const roleNameExists = await this.roleRepository.findOne({
      where: { name, organizationId: In([organizationId, EDefaultOrganization.ACCOMATION]) },
    });

    if (roleNameExists) throw new ForbiddenException(responseMessage.alreadyExists('Role'));

    /** Check Default Role */
    let defaultRole = false;
    if (EUserTypes.SUPER_ADMIN === logInUserType) defaultRole = true;

    /** Validate UserType Name */
    let userTypeInfo: UserType | undefined;
    if (userType) {
      userTypeInfo = await this.userTypeRepository.findOne({ where: { name: userType } });
      if (!userTypeInfo) throw new ConflictException(responseMessage.notFoundMessage('User Type'));
    }

    /** Create Role Info Payload */
    const roleInfo = new Role();
    roleInfo.name = name;
    roleInfo.createdBy = userId;
    roleInfo.defaultRole = defaultRole;
    roleInfo.organizationId = organizationId;
    roleInfo.userTypeId = userTypeInfo;
    roleInfo.createdByIp = createdByIp;

    const rolePermissions: RolePermission[] = [];
    const rolePermissionOperations: RolePermissionOperation[] = [];

    /** Create new Query Runner */
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      /** Start Transaction */
      await queryRunner.startTransaction();

      /** Save role in transaction */
      const savedRole = await queryRunner.manager.save(Role, roleInfo);

      /** Create Role Permission Array with created Role Id */
      rolePermission.map(item => {
        const rolePermissionInfo = new RolePermission();
        rolePermissionInfo.roleId = savedRole;
        rolePermissionInfo.moduleId = item.moduleId;
        rolePermissionInfo.createdBy = userId;
        rolePermissionInfo.createdByIp = createdByIp;
        rolePermissions.push(rolePermissionInfo);
      });

      /** Save Role Permissions in Transaction */
      const savedRolePermissions = await queryRunner.manager.save(RolePermission, rolePermissions);

      /** Create Role Permission operation Array with created RolePermission Id */
      savedRolePermissions.map((item, index) => {
        rolePermission[index].operation.map(operationId => {
          const rolePermissionOperationInfo = new RolePermissionOperation();
          rolePermissionOperationInfo.rolePermissionId = item;
          rolePermissionOperationInfo.operationId = operationId;
          rolePermissionOperationInfo.createdBy = userId;
          rolePermissionOperationInfo.createdByIp = createdByIp;
          rolePermissionOperations.push(rolePermissionOperationInfo);
        });
      });

      /** Save Role Permission Operation in Transaction */
      await queryRunner.manager.save(RolePermissionOperation, rolePermissionOperations);

      /** Commit Transaction */
      await queryRunner.commitTransaction();
    } catch (error) {
      /** Role Back transaction if any error found */
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      /** Release Transaction */
      await queryRunner.release();
    }
  }

  async updateRole(id: number, updateRoleDto: UpdateRoleDto, req: any) {
    const { name, rolePermission, userType } = updateRoleDto;
    const { userId, organizationId, userType: logInUserType } = req.userDetails;
    const userIpAdd = CommonUtils.getIpFromReq(req);

    /** Check Role Found By Id */
    const roleInfo = await this.roleRepository.findOne({ where: { id } });
    if (!roleInfo) throw new ConflictException(responseMessage.notFoundMessage('Role'));

    /** Check duplicate Name Validation */
    const roleNameExists = await this.roleRepository.findOne({
      where: { id: Not(id), name, organizationId: In([organizationId, EDefaultOrganization.ACCOMATION]) },
    });

    if (roleNameExists) throw new ForbiddenException(responseMessage.alreadyExists('Role'));

    /** Check Default Role */
    let defaultRole = false;
    if (EUserTypes.SUPER_ADMIN === logInUserType && roleInfo.defaultRole) defaultRole = true;

    /** Validate UserType Name */
    let userTypeInfo: UserType | undefined;
    if (userType) {
      userTypeInfo = await this.userTypeRepository.findOne({ where: { name: userType } });
      if (!userTypeInfo) throw new ConflictException(responseMessage.notFoundMessage('User Type'));
    }

    roleInfo.name = name;
    roleInfo.updatedBy = userId;
    roleInfo.updatedByIp = userIpAdd;
    roleInfo.defaultRole = defaultRole;
    roleInfo.userTypeId = userTypeInfo;
    roleInfo.organizationId = organizationId;

    const allRolePermission = await this.rolePermissionRepository.find({
      where: { roleId: { id } },
      select: { id: true },
    });

    const rolePermissions: RolePermission[] = [];
    const rolePermissionOperations: RolePermissionOperation[] = [];

    /** Create new Query Runner */
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      /** Start Transaction */
      await queryRunner.startTransaction();

      /** Delete Existing Role Permission Operations */
      await queryRunner.manager.softDelete(RolePermissionOperation, { rolePermissionId: In(allRolePermission.map(e => e.id)) });

      /** Delete Existing Role Permission */
      await queryRunner.manager.softDelete(RolePermission, { roleId: id });

      /** Update Role Info */
      const savedRole = await queryRunner.manager.save(Role, roleInfo);

      /** Create Role Permission Array with created Role Id */
      rolePermission.map(item => {
        const rolePermissionInfo = new RolePermission();
        rolePermissionInfo.roleId = savedRole;
        rolePermissionInfo.moduleId = item.moduleId;
        rolePermissionInfo.createdBy = userId;
        rolePermissionInfo.createdByIp = userIpAdd;
        rolePermissions.push(rolePermissionInfo);
      });

      /** Save Role Permissions in Transaction */
      const savedRolePermissions = await queryRunner.manager.save(RolePermission, rolePermissions);

      /** Create Role Permission operation Array with created RolePermission Id */
      savedRolePermissions.map((item, index) => {
        rolePermission[index].operation.map(operationId => {
          const rolePermissionOperationInfo = new RolePermissionOperation();
          rolePermissionOperationInfo.rolePermissionId = item;
          rolePermissionOperationInfo.operationId = operationId;
          rolePermissionOperationInfo.createdBy = userId;
          rolePermissionOperationInfo.createdByIp = userIpAdd;
          rolePermissionOperations.push(rolePermissionOperationInfo);
        });
      });

      /** Save Role Permission Operation in Transaction */
      await queryRunner.manager.save(RolePermissionOperation, rolePermissionOperations);

      /** Commit Transaction */
      await queryRunner.commitTransaction();
    } catch (error) {
      /** Role Back transaction if any error found */
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      /** Release Transaction */
      await queryRunner.release();
    }
  }

  async getRoleInfo(id: number) {
    /** Check Role Found By Id */
    const roleInfo = await this.roleRepository.findOne({ where: { id } });
    if (!roleInfo) throw new ConflictException(responseMessage.notFoundMessage('Role'));

    const rolePermissions = await this.rolePermissionRepository.find({
      where: {
        roleId: { id },
        module: {
          parentModuleId: IsNull(),
        },
      },
      relations: ['module', 'operation'], // Define relationships
      select: {
        id: true,
        moduleId: true,
        module: { id: false },
        operation: {
          operationId: true,
        },
      },
    });

    // Attach child permissions to each parent permission
    for (const item of rolePermissions) {
      const childPermissions = await this.rolePermissionRepository.find({
        where: {
          roleId: { id },
          module: {
            parentModuleId: item.moduleId, // Fetch children based on parent module ID
          },
        },
        relations: ['module', 'operation'], // Define relationships
        select: {
          id: true,
          moduleId: true,
          module: { id: false },
          operation: {
            operationId: true,
          },
        },
      });

      // Add child permissions as a property on the parent item
      (item as any).childPermission = childPermissions;
    }

    return {
      roleInfo,
      permissionData: rolePermissions,
    };
  }

  async assignRole(assignRoleDto: AssignRoleDto, req: any) {
    try {
      const { userId, companyId, removeRole, addRole } = assignRoleDto;

      if (removeRole.length) {
        const allRemovedRole = await this.userRoleRepository.find({
          cache: false,
          where: {
            userId: { id: userId },
            companyId: { id: companyId },
            roleId: { id: In(removeRole) },
          },
          relations: {
            companyId: true,
            userId: true,
            roleId: true,
          },
        });

        await this.userRoleRepository.softDelete({
          userId: { id: userId },
          companyId: { id: companyId },
          roleId: { id: In(removeRole) },
        });

        for (const item of allRemovedRole) {
          const newAuditLog = new AuditLog();
          newAuditLog.action = EAuditType.DELETE;
          newAuditLog.createdBy = req.userDetails.userId;
          newAuditLog.entityName = this.userRoleRepository.metadata.tableName;
          newAuditLog.p_key = item.id;
          newAuditLog.newData = JSON.stringify(item);
          newAuditLog.organizationId = req.userDetails.organizationId;
          this.auditLogService.createAuditLog(newAuditLog);
        }
      }

      if (addRole.length) {
        const findCompany = await this.companyRepository.findOne({ where: { id: companyId } });
        if (!findCompany) throw new ConflictException(responseMessage.notFoundMessage('Company'));

        const findUser = await this.userRepository.findOne({ where: { id: userId } });
        if (!findUser) throw new ConflictException(responseMessage.notFoundMessage('User'));

        for (const item of addRole) {
          const findRole = await this.roleRepository.findOne({ where: { id: item } });
          if (!findRole) throw new ConflictException(responseMessage.notFoundMessage('Role'));

          const userRole = new UserRole();
          userRole.companyId = findCompany;
          userRole.userId = findUser;
          userRole.roleId = findRole;
          userRole.createdAt = new Date();
          userRole.updatedAt = new Date();
          if (req.userDetails.userIpAddress) userRole.createdByIp = req.userDetails.userIpAddress;
          if (req.userDetails.userId) userRole.createdBy = req.userDetails.userId;

          const createdUserRole = await this.userRoleRepository.save(userRole);

          const newAuditLog = new AuditLog();
          newAuditLog.action = EAuditType.CREATE;
          newAuditLog.createdBy = req.userDetails.userId;
          newAuditLog.entityName = this.userRoleRepository.metadata.tableName;
          newAuditLog.p_key = createdUserRole.id;
          newAuditLog.newData = JSON.stringify(createdUserRole);
          newAuditLog.organizationId = req.userDetails.organizationId;
          this.auditLogService.createAuditLog(newAuditLog);
        }
      }

      return;
    } catch (error) {
      throw error;
    }
  }

  async getUserPermissionList(listUserPermissionDto: ListUserPermissionDto, req: any) {
    const { page, limit, search, companyId, sortBy, sortOrder } = listUserPermissionDto;
    try {
      let totalCount: number;
      const organizationId = req.userDetails.organizationId;
      if (!organizationId) throw new ConflictException(responseMessage.notFoundMessage('Organization'));

      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();

      let query = `SELECT u.displayName,u.email,c.businessName,c.id as "companyId",r.name as "roleName",ut.name as "userType",u.id as "userId" from user_company as uc LEFT join user_role as ur on ur.userId=uc.userId inner join users as u on uc.userId=u.id  inner join companies as c on uc.companyId=c.id inner join roles as r on r.id=ur.roleId inner join user_types as ut on ut.id=u.userTypeId where u.organizationId=${organizationId} and ur.companyId is NULL and u.deletedAt is NULL`;

      if (companyId) query += ` and uc.companyId=${companyId}`;
      if (search) query += ` and (u.displayName LIKE '%${search}%' or u.email LIKE '%${search}%' or c.businessName LIKE '%${search}%')`;

      if (sortBy && sortOrder) {
        const sortableColumns = ['displayName', 'email', 'businessName', 'roleName', 'userType'];
        if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
        query += ` order by `;
        if (sortBy == 'displayName') query += `u.displayName`;
        if (sortBy == 'email') query += `u.email`;
        if (sortBy == 'businessName') query += `c.businessName`;
        if (sortBy == 'roleName') query += `r.name`;
        if (sortBy == 'userType') query += `ut.name`;

        if (sortOrder == 'DESC') query += ` DESC`;
      }
      if (page && limit) {
        let countQuery = `SELECT COUNT(*) as "count" from user_company as uc LEFT join user_role as ur on ur.userId=uc.userId inner join users as u on uc.userId=u.id  inner join companies as c on uc.companyId=c.id inner join roles as r on r.id=ur.roleId inner join user_types as ut on ut.id=u.userTypeId where u.organizationId=${organizationId} and ur.companyId is NULL and u.deletedAt is NULL`;
        if (companyId) countQuery += ` and uc.companyId=${companyId}`;
        if (search) countQuery += ` and (u.displayName LIKE '%${search}%' or u.email LIKE '%${search}%' or c.businessName LIKE '%${search}%')`;
        const countQueryData = await queryRunner.query(countQuery);
        totalCount = +countQueryData[0].count;

        const offset = (+page - 1) * +limit;
        query += ` limit ${limit} OFFSET ${offset}`;
      }

      // const entityManager = getManager();
      const queryData = await queryRunner.query(query);

      if (!page || !limit) totalCount = +queryData.length;

      const userId = queryData.map(item => item.userId);

      const nonDefaultRoles = await this.userRoleRepository.find({
        cache: false,
        where: {
          userId: userId,
          companyId: Not(IsNull()),
        },
        relations: { roleId: true, userId: true, companyId: true },
      });

      for (const item of queryData) {
        item.nonDefaultIds = [];
        item.roles = [item.roleName];

        const filteredRecords = nonDefaultRoles.filter(userRole => userRole?.userId?.id == item.userId && userRole?.companyId?.id == item.companyId);
        if (filteredRecords.length) {
          for (const item1 of filteredRecords) {
            item.nonDefaultIds.push({ id: item1?.roleId?.id, name: item1?.roleId?.name });
            item.roles.push(item1.roleId.name);
          }
        }
      }

      return { data: queryData, totalCount };
    } catch (error) {
      throw error;
    }
  }
}

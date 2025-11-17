import { BadRequestException, ConflictException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateAdminRoleDto } from './dto/create-admin-role.dto';
import { UpdateAdminRoleDto } from './dto/update-admin-role.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { AdminRole } from 'src/entities/adminRoles.entity';
import { DataSource, FindManyOptions, ILike, In, Repository } from 'typeorm';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ListAdminRoleDto } from './dto/list-admin-role.dto';
import { User } from 'src/entities/user.entity';
import { allAdminPermissions } from 'src/seed/seeder';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { EUserTypes } from 'src/common/utilities/db.utils';

@Injectable()
export class AdminRolesService {
  @InjectRepository(AdminRole)
  adminRoleRepository: Repository<AdminRole>;
  @InjectRepository(User)
  userRepository: Repository<User>;
  @Inject(DataSource) dataSource: DataSource;

  async create(createAdminRoleDto: CreateAdminRoleDto, req: ExtendedRequest) {
    const { roleName, permissions } = createAdminRoleDto;
    const { userId: createdBy, userIpAddress: createdByIp } = req.userDetails;
    if (!roleName) throw new BadRequestException(responseMessage.requiredField('Admin Role'));

    const existingRole = await this.adminRoleRepository.findOne({ where: { name: roleName } });
    if (existingRole) throw new ConflictException(responseMessage.alreadyExists('Admin Role'));
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const role = this.adminRoleRepository.create({
        createdBy,
        createdByIp,
        permissions,
        name: roleName,
      });

      await queryRunner.manager.save(AdminRole, role);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('Failed to create Admin Role', error.message);
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(listAdminRoleDto: ListAdminRoleDto, req: ExtendedRequest) {
    const { page, limit, search, sortBy, sortOrder } = listAdminRoleDto;
    const { userId, userType } = req.userDetails;

    const condition: FindManyOptions<AdminRole> = {
      where: {},
      relations: { createdByUser: true, updatedByUser: true },
      select: { createdByUser: { displayName: true }, updatedByUser: { displayName: true } },
    };
    const [userIds]: [{ id: number }[]] = await this.dataSource.query('CALL GetUsers(?)', [userId]);
    const userIdList = userIds.map(user => user.id);

    condition.where = {
      createdBy: In(userIdList),
    };
    if (userType === EUserTypes.AGENT) {
      condition.where = { ...condition.where, defaultRole: false };
    }

    /** Sorting */
    if (sortBy && sortOrder) {
      const sortableColumns = ['name', 'createdAt'];
      if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
      condition.order = { [sortBy]: sortOrder };
    }

    /** Searching */
    if (search) {
      condition.where = { ...condition.where, name: ILike(`%${search}%`) };
    }

    /** Pagination */
    if (page && limit) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }
    /** Fetch Data */
    const [data, totalCount] = await this.adminRoleRepository.findAndCount(condition);
    return { data, totalCount };
  }

  async getRolesForCreateAdminUser(req: ExtendedRequest) {
    const { userId, userType } = req.userDetails;
    const [userIds]: [{ id: number }[]] = await this.dataSource.query('CALL GetUsers(?)', [userId]);
    const userIdList = userIds.map(user => user.id);

    const condition: FindManyOptions<AdminRole> = {
      where: { defaultRole: userType === EUserTypes.AGENT ? false : undefined, createdBy: In(userIdList) },
      relations: { createdByUser: true, updatedByUser: true },
      select: { name: true, id: true },
    };

    const data = await this.adminRoleRepository.find(condition);
    return { data };
  }

  async findAllPermission(req: ExtendedRequest) {
    const { userId } = req.userDetails;

    const user = await this.userRepository.findOne({ where: { id: userId }, relations: { adminRole: true } });

    if (!user.adminRole) {
      throw new NotFoundException(responseMessage.notFoundMessage('User'));
    }

    const permission = user.adminRole.permissions;

    return { data: permission };
  }

  async findOne(id: number) {
    const module = await this.adminRoleRepository.findOne({
      where: { id },
      relations: {},
      select: {},
    });

    if (!module) throw new NotFoundException(responseMessage.notFoundMessage('Admin Role'));
    return { data: module };
  }

  async update(id: number, updateAdminRoleDto: UpdateAdminRoleDto, req: ExtendedRequest) {
    const { roleName, permissions } = updateAdminRoleDto;
    if (!roleName) throw new BadRequestException(responseMessage.requiredField('Admin Role'));

    const { userId: updatedBy, userIpAddress: updatedByIp } = req.userDetails;

    const existingRole = await this.adminRoleRepository.findOne({ where: { id } });
    if (!existingRole) throw new NotFoundException(responseMessage.notFoundMessage('Admin Role'));

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await this.adminRoleRepository.update(id, {
        name: roleName,
        permissions,
        updatedBy,
        updatedByIp,
      });

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('Failed to updating Admin Role', error.message);
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: number) {
    const role = await this.adminRoleRepository.findOne({ where: { id } });
    if (!role) throw new NotFoundException(responseMessage.notFoundMessage('Admin Role'));

    if (role.defaultRole) {
      throw new ConflictException(responseMessage.alreadyUsed('Admin Role', 'Agent'));
    }
    const usersAttached = await this.userRepository.find({ where: { adminRoleId: id } });

    if (usersAttached) {
      throw new ConflictException(responseMessage.alreadyUsed('Admin Role', 'Users'));
    }

    return this.adminRoleRepository.softDelete({ id });
  }
}

import { BadRequestException, ConflictException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateAgentCodeDto } from './dto/create-agent-code.dto';
import { UpdateAgentCodeDto } from './dto/update-agent-code.dto';
import { ListAgentCodeDto } from './dto/list-agent-code.dto';
import { DataSource, FindManyOptions, ILike, In, Not, Repository } from 'typeorm';
import { AgentCode } from 'src/entities/agentCode.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { data as userData } from '../seed/seeder';
import { EUserTypes } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { Organization } from 'src/entities/organization.entity';
import { UserAssignedAgentCode } from 'src/entities/userAssignedAgentCode.entity';
import { AssignAgentCodeToUsersDto } from './dto/assign-code-users.dto';
import { AssignAgentCodeToOrganizationDto } from './dto/assign-code-organization.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';

@Injectable()
export class AgentCodeService {
  @InjectRepository(AgentCode)
  agentCodeRepository: Repository<AgentCode>;

  @InjectRepository(UserAssignedAgentCode)
  userAssignedAgentCodeRepository: Repository<UserAssignedAgentCode>;

  @InjectRepository(Organization)
  organizationRepository: Repository<Organization>;

  @Inject(DataSource)
  dataSource: DataSource;

  async create(createAgentCodeDto: CreateAgentCodeDto, req: ExtendedRequest) {
    const { name, description, validFrom, validTo } = createAgentCodeDto;
    if (!name) throw new BadRequestException(responseMessage.requiredField('Name'));

    const { userId: createdBy, userIpAddress: createdByIp } = req.userDetails;

    // Check if module already exists
    const existingModule = await this.agentCodeRepository.findOne({ where: { name: name } });
    if (existingModule) throw new ConflictException(responseMessage.alreadyExists('Agent Code'));
    const code = await this.generateCode(name, 8);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const newAgentCode = this.agentCodeRepository.create({
        name,
        description,
        validFrom,
        validTo,
        createdBy,
        createdByIp,
        agentCode: code,
      });

      const insertedCode = await queryRunner.manager.save(AgentCode, newAgentCode);

      const userAssignCode = this.userAssignedAgentCodeRepository.create({
        agentCode: insertedCode,
        agentCodeId: insertedCode.id,
        userId: createdBy,
        createdBy,
        createdByIp,
      });

      await queryRunner.manager.save(UserAssignedAgentCode, userAssignCode);

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('Failed to create Agent Code', error.message);
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(listAgentCodeDto: ListAgentCodeDto, req: ExtendedRequest) {
    const { page, limit, search, sortBy, sortOrder } = listAgentCodeDto;
    const { userType, userId } = req.userDetails;

    const condition: FindManyOptions<AgentCode> = {
      where: {},
      relations: { createdByUser: true, updatedByUser: true, organization: true, userAssignedAgentCode: { user: true } },
      select: {
        createdByUser: { displayName: true },
        updatedByUser: { displayName: true },
        organization: { id: true },
        userAssignedAgentCode: { id: true, user: { displayName: true, id: true, email: true } },
      },
    };

    const [userIds]: [{ id: number }[]] = await this.dataSource.query('CALL GetUsers(?)', [userId]);
    const userIdList = userIds.map(user => user.id);

    condition.where = {
      createdBy: In(userIdList),
    };

    if (userType !== EUserTypes.SUPER_ADMIN) {
      condition.where = { ...condition.where, isDefault: false };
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
    const [data, totalCount] = await this.agentCodeRepository.findAndCount(condition);
    data.forEach(item => {
      item['organizationCount'] = item.organization.length;
      item['usersCount'] = item.userAssignedAgentCode.length;
      item['attachedUsers'] = item.userAssignedAgentCode
        .filter(x => x.user.email != userData.user.email)
        .map(user => {
          return {
            id: user.user.id,
            displayName: user.user.displayName,
          };
        });
      delete item.organization;
      delete item.userAssignedAgentCode;
    });
    return { data, totalCount };
  }

  async findOne(id: number) {
    const code = await this.agentCodeRepository.findOne({
      where: { id },
    });

    if (!code) throw new NotFoundException(responseMessage.notFoundMessage('Agent Code'));
    return { data: code };
  }

  async update(id: number, updateAgentCodeDto: UpdateAgentCodeDto, req: ExtendedRequest) {
    const { description, name, validFrom, validTo } = updateAgentCodeDto;
    if (!name) throw new BadRequestException(responseMessage.requiredField('Name'));

    const { userId: updatedBy, userIpAddress: updatedByIp } = req.userDetails;

    const code = await this.agentCodeRepository.findOne({ where: { id } });
    if (!code) throw new NotFoundException(responseMessage.notFoundMessage('Agent Code'));

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await this.agentCodeRepository.update(id, {
        name,
        description,
        validFrom,
        validTo,
        updatedBy,
        updatedByIp,
      });

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('Failed to Update Agent Code', error.message);
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: number) {
    const code = await this.agentCodeRepository.findOne({
      where: { id },
      relations: {
        userAssignedAgentCode: true,
        organization: true,
      },
    });
    if (!code) throw new NotFoundException(responseMessage.notFoundMessage('Agent Code'));

    if (code.userAssignedAgentCode.length) {
      throw new ConflictException(responseMessage.alreadyUsed('Agent Code', 'User'));
    }

    if (code.organization.length) {
      throw new ConflictException(responseMessage.alreadyUsed('Agent Code', 'Organization'));
    }
    return this.agentCodeRepository.softDelete({ id });
  }

  async generateCode(name: string, length: number): Promise<string> {
    const namePart = name.toUpperCase().slice(0, 4).trim();
    const digitCount = length - namePart.length;
    const randomDigits = Array.from({ length: digitCount }, () => Math.floor(Math.random() * 10)).join('');
    const code = namePart + randomDigits;
    const duplicateKey = await this.findCode(code);
    if (duplicateKey) return this.generateCode(name, length);

    return code;
  }

  async findCode(agentCode: string): Promise<AgentCode> {
    try {
      const code = await this.agentCodeRepository.findOne({
        where: { agentCode },
      });
      return code;
    } catch (error) {
      throw error;
    }
  }

  async validate(code: string) {
    const agentCode = await this.agentCodeRepository.findOne({
      where: { agentCode: code },
    });

    if (!agentCode || !code) {
      return { data: { isValid: false } };
    }
    return { data: { isValid: true } };
  }

  async getAll(req: ExtendedRequest) {
    const { userType, userId } = req.userDetails;

    const condition: FindManyOptions<AgentCode> = {
      where: {},
      relations: { createdByUser: true, updatedByUser: true, organization: true },
      select: {
        id: true,
        agentCode: true,
      },
    };

    if (userType !== EUserTypes.SUPER_ADMIN) {
      const [userIds]: [{ id: number }[]] = await this.dataSource.query('CALL GetUsers(?)', [userId]);
      const userIdList = userIds.map(user => user.id);
      condition.where = { ...condition.where, isDefault: false, createdBy: In(userIdList) };
    }

    const data = await this.agentCodeRepository.find(condition);

    return { data };
  }

  async assignCodeToOrganization(body: AssignAgentCodeToOrganizationDto, req: ExtendedRequest) {
    const { id, code } = body;
    const { userId: updatedBy, userIpAddress: updatedByIp } = req.userDetails;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const agentCode = await this.agentCodeRepository.findOne({ where: { agentCode: code } });
      if (!agentCode) throw new NotFoundException(responseMessage.notFoundMessage('Agent Code'));

      const organization = await this.organizationRepository.findOne({ where: { id } });
      if (!organization) throw new NotFoundException(responseMessage.notFoundMessage('Organization'));

      await this.organizationRepository.update(organization.id, {
        agentCode: agentCode,
        updatedBy,
        updatedByIp,
        agentCodeId: agentCode.id,
      });

      await queryRunner.commitTransaction();
    } catch (error) {
      console.log('Error in assignCodeToOrganization:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async assignCodeToUsers(body: AssignAgentCodeToUsersDto, req: ExtendedRequest) {
    const { agentCodeId, userIds } = body;
    const { userId: updatedBy, userIpAddress: updatedByIp } = req.userDetails;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const agentCode = await queryRunner.manager.findOne(this.agentCodeRepository.target, {
        where: { id: agentCodeId },
      });

      if (!agentCode) {
        throw new Error('Agent code not found');
      }

      if (agentCode.isDefault) {
        const recordsToDelete = await queryRunner.manager
          .createQueryBuilder(this.userAssignedAgentCodeRepository.target, 'uaac')
          .leftJoin('uaac.user', 'user')
          .where('uaac.agentCodeId = :agentCodeId', { agentCodeId })
          .andWhere('user.email != :email', { email: userData.user.email })
          .getMany();

        const idsToDelete = recordsToDelete.map(record => record.id);
        if (idsToDelete.length) {
          await queryRunner.manager.delete(this.userAssignedAgentCodeRepository.target, idsToDelete);
        }
      } else {
        await queryRunner.manager.delete(this.userAssignedAgentCodeRepository.target, { agentCodeId });
      }

      if (Array.isArray(userIds) && userIds.length > 0) {
        const assignUsers = userIds.map(userId =>
          this.userAssignedAgentCodeRepository.create({
            userId,
            agentCodeId,
            createdBy: updatedBy,
            createdByIp: updatedByIp,
          }),
        );

        await queryRunner.manager.save(this.userAssignedAgentCodeRepository.target, assignUsers);
      }

      await queryRunner.commitTransaction();
    } catch (error) {
      console.error('Error in assignCodeToUsers:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

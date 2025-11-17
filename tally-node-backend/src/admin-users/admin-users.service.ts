import { BadRequestException, ConflictException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto';
import { ListAdminUserDto } from './dto/list-admin-user.dto';
import { User } from 'src/entities/user.entity';
import { FindManyOptions, ILike, In, Not, Repository } from 'typeorm';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { InjectRepository } from '@nestjs/typeorm';
import { EDefaultOrganization, EEmailHTMLTemplate, EUserTypes } from 'src/common/utilities/db.utils';
import { data as userData } from '../seed/seeder';
import { CommonUtils } from 'src/common/utilities/common.utils';
import * as bcrypt from 'bcrypt';
import * as generatePassword from 'generate-password';
import { DataSource } from 'typeorm';
import { UserType } from 'src/entities/user-type.entity';
import { MailerService } from 'src/common/service/mailer.service';
import { CommonConstants } from 'src/common/constants/common.constant';
import { Organization } from 'src/entities/organization.entity';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { UserAssignedAgentCode } from 'src/entities/userAssignedAgentCode.entity';

@Injectable()
export class AdminUsersService {
  @InjectRepository(User)
  userRepository: Repository<User>;

  @InjectRepository(UserType)
  userTypeRepository: Repository<UserType>;

  @InjectRepository(UserAssignedAgentCode)
  userAssignedAgentCodeRepository: Repository<UserAssignedAgentCode>;

  @InjectRepository(Organization)
  organizationRepository: Repository<Organization>;

  @Inject(DataSource)
  dataSource: DataSource;

  @Inject(MailerService)
  mailerService: MailerService;

  async findAllUserTypes(req: any) {
    const { userType } = req.userDetails;

    const userTypeList: UserType[] = [];

    if (userType === EUserTypes.SUPER_ADMIN) {
      const userTypeSuperAdmin = await this.userTypeRepository.find({ where: [{ name: EUserTypes.SUPER_ADMIN }, { name: EUserTypes.AGENT }], select: { id: true, name: true } });
      userTypeList.push(...userTypeSuperAdmin);
    }
    if (userType === EUserTypes.AGENT) {
      const userTypeAdmin = await this.userTypeRepository.find({ where: { name: EUserTypes.AGENT }, select: { id: true, name: true } });
      userTypeList.push(...userTypeAdmin);
    }

    return { data: userTypeList };
  }

  async addAdminUser(addUserDto: CreateAdminUserDto, req: any): Promise<User> {
    const userIpAddress = CommonUtils.getIpFromReq(req);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { userId } = req.userDetails;
      const { role, userType, email } = addUserDto;

      const generatedPassword = generatePassword.generate({
        length: 8,
        numbers: true,
        uppercase: true,
        lowercase: true,
      });

      const hashedPassword = await bcrypt.hash(generatedPassword, 10);

      const findUser = await this.userRepository.findOne({ where: { email: email } });
      if (findUser) throw new ConflictException(responseMessage.alreadyExists('Email'));

      const findUserType = await this.userTypeRepository.findOne({ where: { name: userType } });
      if (!findUserType) throw new ConflictException(responseMessage.notFoundMessage('User Type'));

      const defaultOrganization = await this.organizationRepository.findOne({ where: { id: EDefaultOrganization.ACCOMATION } });

      const newUser = new User();
      Object.assign(newUser, addUserDto);
      newUser.password = hashedPassword;
      newUser.userTypeId = findUserType;
      newUser.displayName = addUserDto.name;
      newUser.createdBy = userId;
      newUser.createdByIp = userIpAddress;
      newUser.adminRoleId = role;
      newUser.organizationId = defaultOrganization;

      try {
        await queryRunner.startTransaction();

        await queryRunner.manager.save(User, newUser);

        await queryRunner.commitTransaction();

        const html = this.mailerService.getHtmlTextForMail(EEmailHTMLTemplate.SIGNUP_CONFIRMATION, {
          email: newUser.email,
          password: generatedPassword,
          userType: findUserType.name,
        });
        await this.mailerService.sendMail(newUser.email, CommonConstants.MailSubject.SIGNUP_CONFIRMATION, '', html);
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      }

      return;
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(listAdminUserDto: ListAdminUserDto, req: ExtendedRequest) {
    const { page, limit, search, sortBy, sortOrder } = listAdminUserDto;
    const { userId } = req.userDetails;

    const [userIds]: [{ id: number }[]] = await this.dataSource.query('CALL GetUsers(?)', [userId]);
    const userIdList = userIds.map(user => user.id);

    const condition: FindManyOptions<User> = {
      where: {
        organizationId: { id: EDefaultOrganization.ACCOMATION },
        userTypeId: { name: In([EUserTypes.SUPER_ADMIN, EUserTypes.AGENT]) },
        email: Not(userData.user.email),
        createdBy: In(userIdList),
      },
      relations: { userTypeId: true, organizationId: true, createdByUser: true },
      select: { id: true, displayName: true, email: true, createdAt: true, createdByUser: { displayName: true } },
    };

    /** Sorting */
    if (sortBy && sortOrder) {
      const sortableColumns = ['displayName', 'createdAt'];
      if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
      condition.order = { [sortBy]: sortOrder };
    }

    /** Searching */
    if (search) {
      condition.where = { ...condition.where, displayName: ILike(`%${search}%`) };
    }

    /** Pagination */
    if (page && limit) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }
    /** Fetch Data */
    const [data, totalCount] = await this.userRepository.findAndCount(condition);
    return { data, totalCount };
  }

  async findOne(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: { userTypeId: true, adminRole: true },
      select: { id: true, displayName: true, number: true, email: true, adminRole: { id: true }, userTypeId: { name: true } },
    });
    if (!user) throw new NotFoundException(responseMessage.notFoundMessage('Admin User'));
    const responseObj = { ...user, userType: user.userTypeId.name, role: user.adminRole.id };
    delete responseObj.adminRole;
    delete responseObj.userTypeId;
    return { data: responseObj };
  }

  async update(id: number, updateAdminUserDto: UpdateAdminUserDto, req: ExtendedRequest) {
    const { email, name, number, role, userType } = updateAdminUserDto;

    const { userId: updatedBy, userIpAddress: updatedByIp } = req.userDetails;

    const existingUser = await this.userRepository.findOne({ where: { id } });
    if (!existingUser) throw new NotFoundException(responseMessage.notFoundMessage('Admin Role'));

    const findUserType = await this.userTypeRepository.findOne({ where: { name: userType } });
    if (!findUserType) throw new ConflictException(responseMessage.notFoundMessage('User Type'));

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await this.userRepository.update(id, {
        displayName: name,
        email,
        number,
        userTypeId: findUserType,
        adminRoleId: role,
        updatedBy,
        updatedByIp,
      });

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('Failed to Updating Admin User', error.message);
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: number) {
    try {
      const user = await this.userRepository.findOne({
        where: { id },
        relations: { userTypeId: true, adminRole: true },
        select: {},
      });
      if (!user) throw new NotFoundException(responseMessage.notFoundMessage('Admin User'));
      const agentCodeAssigned = await this.userAssignedAgentCodeRepository.find({ where: { userId: user.id } });
      if (agentCodeAssigned.length) {
        throw new NotFoundException(responseMessage.alreadyUsed('Admin User', 'Agent Code'));
      }

      await this.userRepository.softDelete(id);
    } catch (error) {
      throw error;
    }
  }

  async getList(req: ExtendedRequest) {
    const { userId } = req.userDetails;

    const condition: FindManyOptions<User> = {
      where: { organizationId: { id: EDefaultOrganization.ACCOMATION }, userTypeId: { name: In([EUserTypes.SUPER_ADMIN, EUserTypes.AGENT]) }, email: Not(userData.user.email) },
      relations: { userTypeId: true, organizationId: true },
      select: { id: true, displayName: true },
    };

    const [userIds]: [{ id: number }[]] = await this.dataSource.query('CALL GetUsers(?)', [userId]);
    const userIdList = userIds.map(user => user.id);
    condition.where = { ...condition.where, id: In(userIdList) };

    const data = await this.userRepository.find(condition);
    return { data };
  }
}

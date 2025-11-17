import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { AddUserDto } from './dto/add-user.dto';
import { User } from 'src/entities/user.entity';
import { DataSource, ILike, In, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import moment from 'moment';
import {
  EAuditType,
  EEmailHTMLTemplate,
  EPlanType,
  EReportPadStart,
  EReportSequencePrefixType,
  EReportSeries,
  ERoleModules,
  ERoleOperations,
  EStatus,
  EUserTypes,
} from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import * as bcrypt from 'bcrypt';
import * as generatePassword from 'generate-password';
import { UserType } from 'src/entities/user-type.entity';
import { Role } from 'src/entities/role.entity';
import { UserRole } from 'src/entities/userRole.entity';
import { UserCompany } from 'src/entities/userCompany.entity';
import { Company } from 'src/entities/company.entity';
import { MailerService } from 'src/common/service/mailer.service';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { ListUserDto } from './dto/list-user.dto';
import { ExcelUtils } from 'src/common/utilities/excel.utils';
import { Response } from 'express';
import { ListUserCompanyDto } from './dto/list-user-company';
import { AuditLog } from 'src/entities/auditLog.entity';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { CommonConstants } from 'src/common/constants/common.constant';
import { ReportSequencePrefixesService } from 'src/report-sequence-prefixes/report-sequence-prefixes.service';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { LedgerMasterAccess } from 'src/entities/ledger-master-access.entity';

@Injectable()
export class UsersService {
  constructor(
    private dataSource: DataSource,
    private readonly mailerService: MailerService,
    private readonly auditLogService: AuditLogService,
    private readonly reportSequencePrefixService: ReportSequencePrefixesService,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(OrganizationPlanBalance)
    private readonly organizationPlanBalanceRepository: Repository<OrganizationPlanBalance>,

    @InjectRepository(OrganizationPlanHistory)
    private readonly organizationPlanHistoryRepository: Repository<OrganizationPlanHistory>,

    @InjectRepository(UserType)
    private readonly userTypeRepository: Repository<UserType>,

    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,

    @InjectRepository(UserCompany)
    private readonly userCompanyRepository: Repository<UserCompany>,

    @InjectRepository(LedgerMasterAccess)
    private readonly ledgerMasterAccessRepository: Repository<LedgerMasterAccess>,
  ) {}

  async checkUserAvailability(organizationId: number) {
    try {
      const [organizationPlanHistory, organizationPlanBalance] = await Promise.all([
        this.organizationPlanHistoryRepository.findOne({
          where: { organizationId, endDate: MoreThanOrEqual(moment().format('YYYY-MM-DD')), plan: { planType: EPlanType.BASE_PLAN } },
          relations: { plan: true },
        }),
        this.organizationPlanBalanceRepository.findOne({ where: { organization: { id: organizationId } } }),
      ]);

      if (!organizationPlanHistory) {
        throw new ConflictException(responseMessage.expiredMessage('Plan'));
      }

      const userCount = await this.userRepository.count({ where: { organizationId: { id: organizationId } } });

      if (!organizationPlanBalance) throw new ConflictException(responseMessage.notFoundMessage('Plan'));

      if (organizationPlanBalance.noOfUser <= userCount) throw new ConflictException(responseMessage.limitExceeds('User'));

      return;
    } catch (error) {
      throw error;
    }
  }

  async addUser(addUserDto: AddUserDto, req: any): Promise<User> {
    if (addUserDto.userType === EUserTypes.USER && !addUserDto.roleId) {
      throw new BadRequestException(responseMessage.requiredField('roleId'));
    }

    const userIpAddress = CommonUtils.getIpFromReq(req);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const organizationId = req.userDetails.organizationId;
      await this.checkUserAvailability(organizationId);
      const findUser = await this.userRepository.findOne({ where: { email: addUserDto.email } });
      if (findUser) throw new ConflictException(`Email is already registered!`);

      const findAllCompany = await this.companyRepository.find({ where: { id: In(addUserDto.companyId) }, select: { id: true } });

      if (findAllCompany.length !== addUserDto.companyId.length) {
        throw new ConflictException(responseMessage.notFoundMessage(`Some of company`));
      }

      const generatedPassword = generatePassword.generate({
        length: 8,
        numbers: true,
        uppercase: true,
        lowercase: true,
      });

      const hashedPassword = await bcrypt.hash(generatedPassword, 10);

      const findUserType = await this.userTypeRepository.findOne({ where: { name: addUserDto.userType } });
      if (!findUserType) throw new ConflictException(responseMessage.notFoundMessage('User Type'));

      try {
        await queryRunner.startTransaction();
        const yearMonth = moment(new Date()).format('YYYYMM');

        const currentMonthCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.USER_INFO, yearMonth, queryRunner.manager);

        const totalCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.USER_INFO, 'Total', queryRunner.manager);

        const prefix = `${EReportSeries.USER_INFO}-${yearMonth}-${String(currentMonthCount).padStart(EReportPadStart.monthCount, '0')}-${String(totalCount).padStart(EReportPadStart.totalCount, '0')}`;

        const newUser = new User();
        Object.assign(newUser, addUserDto);
        newUser.password = hashedPassword;
        newUser.userTypeId = findUserType;
        newUser.displayName = addUserDto.name;
        newUser.createdBy = req.userDetails.userId;
        newUser.createdByIp = userIpAddress;
        newUser.organizationId = organizationId;
        newUser.userReportPrefix = prefix;

        const createdUser = await queryRunner.manager.save(User, newUser);

        const findRole = await this.roleRepository.findOne({
          where: { ...(addUserDto.roleId ? { id: addUserDto.roleId } : { userTypeId: { name: addUserDto.userType }, defaultRole: true }) },
        });

        if (!findRole) {
          throw new ConflictException(responseMessage.notFoundMessage('Role'));
        }

        const newUserRole = new UserRole();
        newUserRole.roleId = findRole;
        newUserRole.userId = createdUser;
        newUserRole.createdBy = req.userDetails.userId;
        newUserRole.createdByIp = userIpAddress;
        await queryRunner.manager.save(UserRole, newUserRole);

        const createdCompanies: UserCompany[] = [];

        for (const item of addUserDto.companyId) {
          const findCompany = findAllCompany.find(e => e.id === item);
          const newUserCompany = new UserCompany();
          newUserCompany.userId = createdUser;
          newUserCompany.companyId = findCompany;
          newUserCompany.createdBy = req.userDetails.userId;
          newUserCompany.createdByIp = userIpAddress;
          createdCompanies.push(newUserCompany);
        }
        await queryRunner.manager.save(UserCompany, createdCompanies);
        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      }

      const html = this.mailerService.getHtmlTextForMail(EEmailHTMLTemplate.SIGNUP_CONFIRMATION, {
        email: addUserDto.email,
        password: generatedPassword,
        userType: findUserType.name,
      });
      await this.mailerService.sendMail(addUserDto.email, CommonConstants.MailSubject.SIGNUP_CONFIRMATION, '', html);

      return;
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findById(userId: number, userType: string = null): Promise<User> {
    try {
      if (!userId) {
        throw new BadRequestException(responseMessage.requiredField('userId'));
      }
      const condition: any = { id: userId };
      if (userType) {
        condition.userTypeId = {};
        condition.userTypeId.name = userType;
      }

      const user = await this.userRepository.findOne({
        where: condition,
        relations: {
          organizationId: { createdByUser: true },
          userCompany: {
            companyId: true,
          },
          userTypeId: true,
          userRoles: {
            roleId: true,
          },
        },
        select: {
          id: true,
          displayName: true,
          email: true,
          status: true,
          number: true,
          tokenVersion: true,
          userCompany: {
            id: true,
            companyId: {
              id: true,
              businessName: true,
            },
          },
          organizationId: {
            id: true,
            name: true,
            createdByUser: {
              displayName: true,
            },
            isSapOrganization: true,
          },
          userTypeId: {
            name: true,
          },
          userRoles: {
            id: true,
            status: true,
            roleId: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (user && user.userRoles) {
        user.userRoles = user.userRoles.filter(e => e.status === 'active');
      }

      return user;
    } catch (error) {
      throw error;
    }
  }

  async findUnauthorized(userId: number[], organizationId: number): Promise<User> {
    try {
      return await this.userRepository.findOne({ where: { id: In(userId), organizationId: { id: Not(organizationId) } } });
    } catch (error) {
      throw error;
    }
  }

  async findAllUser(listUserDTO: ListUserDto, req: any, res: Response) {
    try {
      const { page, limit, search, searchName, searchBuisness, userType, exportData, exportFileType, sortBy, sortOrder } = listUserDTO;
      const organizationId = req.userDetails.organizationId;

      const findUserType = await this.userTypeRepository.findOne({ where: { name: userType } });

      if (!findUserType) throw new ConflictException(responseMessage.notFoundMessage('UserType'));

      if (!organizationId) throw new ConflictException(responseMessage.notFoundMessage('Organization'));

      const condition: any = {
        cache: false,
        where: {
          userTypeId: { id: findUserType.id },
          organizationId: { id: organizationId },
        },
        relations: { userCompany: { companyId: true }, userRoles: { roleId: true } },
        select: { id: true, status: true, number: true, displayName: true, email: true, userCompany: { id: true, companyId: { id: true, businessName: true } } },
      };

      if (sortBy && sortOrder) {
        const sortableColumns = ['displayName', 'email', 'number', 'createdAt', 'status'];
        if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
        condition.order = { [sortBy]: sortOrder };
      }

      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }

      if (search) condition.where.displayName = ILike(`%${search}%`);
      if (searchName) condition.where.displayName = ILike(`%${searchName}%`);
      if (searchBuisness) condition.where.userCompany = { companyId: { businessName: ILike(`%${searchBuisness}%`) } };

      const [data, totalCount] = await this.userRepository.findAndCount(condition);

      if (exportData) {
        const finalData = [];

        for (const item of data) {
          const tempItem = {};

          if (item.displayName) tempItem['User Name'] = item.displayName;
          if (item.email) tempItem['Email'] = item.email;
          if (item.status) tempItem['Status'] = item.status;
          if (item.userCompany) {
            const buisnesses = item.userCompany?.map(company => company.companyId.businessName).join(',') || '';
            tempItem['Buisness Allocated'] = buisnesses;
          }

          finalData.push(tempItem);
        }
        await ExcelUtils.generateExcel(finalData, 'User', exportFileType || 'xlsx', res);
      } else {
        return { data, totalCount };
      }
    } catch (error) {
      throw error;
    }
  }

  async findAllUserWithoutUserType(companyId: number, req: ExtendedRequest) {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
      const { organizationId, userType } = req.userDetails;

      if (!organizationId) throw new ConflictException(responseMessage.notFoundMessage('Organization'));

      const [data, totalCount] = await this.userRepository.findAndCount({
        cache: false,
        where: [
          {
            userTypeId: { name: In([EUserTypes.ACCOUNTANT, EUserTypes.BUSINESS_OWNER, EUserTypes.USER]) },
            userCompany: { companyId: { id: companyId } },
            organizationId: { id: organizationId },
          },
          {
            userTypeId: { name: Not(In([EUserTypes.ACCOUNTANT, EUserTypes.BUSINESS_OWNER, EUserTypes.USER])) },
            organizationId: { id: organizationId },
          },
        ],
        relations: { userCompany: { companyId: true }, userRoles: { roleId: true }, userTypeId: true },
        select: {
          id: true,
          status: true,
          number: true,
          displayName: true,
          email: true,
          userCompany: { id: true, companyId: { id: true, businessName: true } },
          userTypeId: { name: true },
        },
      });

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async getAllUserCompany(listUserCompanyDto: ListUserCompanyDto) {
    try {
      const { userId, page, limit, sortBy, sortOrder } = listUserCompanyDto;

      const condition: any = {
        cache: false,
        where: {
          userId: { id: userId },
        },
        relations: {
          companyId: true,
        },
      };
      if (sortBy && sortOrder) {
        const sortableColumns = ['businessName', 'gstNumber', 'locality', 'address'];
        if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
        condition.order = { companyId: { [sortBy]: sortOrder } };
      }

      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }
      const [finalData, totalCount] = await this.userCompanyRepository.findAndCount(condition);

      const data = finalData.map(item => item.companyId);

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async delete(id: number, req: any): Promise<void> {
    try {
      const user = await this.userRepository.findOne({ where: { id } });

      if (!user) {
        throw new ConflictException(responseMessage.notFoundMessage('User'));
      }

      await this.userRepository.softDelete({ id });

      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.DELETE;
      newAuditLog.createdBy = req.userDetails.userId;
      newAuditLog.entityName = this.userRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(user);
      newAuditLog.organizationId = req.userDetails.organizationId;
      this.auditLogService.createAuditLog(newAuditLog);
    } catch (error) {
      throw error;
    }
  }

  async activeInactive(id: number, status: EStatus, req: any): Promise<void> {
    try {
      const user = await this.userRepository.findOne({ where: { id: id } });
      const oldUserData = Object.assign({}, user);

      user.updatedByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
      user.updatedBy = req.userDetails.userId;
      user.status = status;

      await this.userRepository.save(user);

      const newAuditLog = new AuditLog();
      newAuditLog.action = EStatus.ACTIVE === status ? EAuditType.ACTIVE : EAuditType.INACTIVE;
      newAuditLog.createdBy = req.userDetails.userId;
      newAuditLog.entityName = this.userRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(user);
      newAuditLog.oldData = JSON.stringify(oldUserData);
      newAuditLog.organizationId = req.userDetails.organizationId;
      this.auditLogService.createAuditLog(newAuditLog);

      return;
    } catch (error) {
      throw error;
    }
  }

  async update(userId: number, updateUserDto: UpdateUserDto, req: any): Promise<User> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { email, number, name, addCompany, removeCompany } = updateUserDto;

      const user = await this.userRepository.findOne({ where: { id: userId }, relations: { userCompany: true } });

      if (!user) throw new ConflictException(responseMessage.notFoundMessage('User'));

      user.email = email;
      user.number = number;
      user.displayName = name;

      if (req.userDetails.userId) user.updatedBy = req.userDetails.userId;
      if (req.userDetails.userIpAddress) user.updatedByIp = req.userDetails.userIpAddress;

      try {
        await queryRunner.startTransaction();
        if (removeCompany.length) {
          await queryRunner.manager.softDelete(UserCompany, {
            userId: { id: userId },
            companyId: { id: In(removeCompany) },
          });
          await queryRunner.manager.softDelete(UserRole, {
            userId: { id: userId },
            companyId: { id: In(removeCompany) },
          });
        }
        const saveUser = await queryRunner.manager.save(User, user);

        if (addCompany.length) {
          for (const item of addCompany) {
            const userCompany = new UserCompany();
            const company = await this.companyRepository.findOne({ where: { id: item } });

            userCompany.companyId = company;
            userCompany.userId = saveUser;

            if (req.userDetails.userIpAddress) userCompany.createdByIp = req.userDetails.userIpAddress;
            if (req.userDetails.userId) userCompany.createdBy = req.userDetails.userId;

            await queryRunner.manager.save(UserCompany, userCompany);
          }
        }

        await queryRunner.commitTransaction();
        return saveUser;
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      }
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async fetchExpenseApprovalUsersByCompanyId(companyId: number, req: ExtendedRequest): Promise<User[]> {
    if (!companyId) {
      throw new ConflictException(responseMessage.requiredField('companyId'));
    }
    const orgId = req?.userDetails?.organizationId;

    const users = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.userRoles', 'userRole')
      .innerJoin('userRole.roleId', 'role')
      .innerJoin('role.rolePermissions', 'rolePermission')
      .innerJoin('rolePermission.module', 'module')
      .innerJoin('rolePermission.operation', 'rolePermissionOperation')
      .innerJoin('rolePermissionOperation.operation', 'operation')
      .where('user.organizationId = :orgId', { orgId })
      .andWhere('(userRole.companyId = :companyId OR userRole.companyId IS NULL)', { companyId })
      .andWhere('module.name = :moduleName', { moduleName: ERoleModules.EXPENSE_APPROVAL_INBOX })
      .andWhere('operation.name = :operationName', { operationName: ERoleOperations.APPROVE })
      .andWhere('user.status = :status', { status: EStatus.ACTIVE })
      .getMany();

    if (!users.length) {
      throw new ConflictException(responseMessage.notFoundMessage('Users with Expense Approval Permissions'));
    }

    return users;
  }

  findLedgerAccessById(id: number) {
    return this.ledgerMasterAccessRepository.findOneBy({ id });
  }
}

import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  EAuditType,
  ECompanyFields,
  EPlanType,
  EReportPadStart,
  EReportSequencePrefixType,
  EReportSeries,
  EStatus,
  ETransactionType,
  EUserTypes,
} from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { Company } from 'src/entities/company.entity';
import { UserCompany } from 'src/entities/userCompany.entity';
import { DataSource, ILike, In, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { ListCompanyDto } from './dto/list-company.dto';
import { S3Service } from 'src/common/service/s3.service';
import { ExcelUtils } from 'src/common/utilities/excel.utils';
import { Response } from 'express';
import { CreateCompanyDto } from './dto/create-company.dto';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { Industry } from 'src/entities/industry.entity';
import { User } from 'src/entities/user.entity';
import { City } from 'src/entities/city.entity';
import { Organization } from 'src/entities/organization.entity';
import moment from 'moment';
import { CompanyCreditTransaction } from 'src/entities/companyCreditTransaction.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { AuditLog } from 'src/entities/auditLog.entity';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { TallyCompany } from 'src/entities/tallyMappingCompany.entity';
import { TallyMappingDto } from './dto/tallyCompany.dto';
import { randomBytes } from 'crypto';
import { CompanyApiKey } from 'src/entities/company-api-key.entity';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { ReportSequencePrefixesService } from 'src/report-sequence-prefixes/report-sequence-prefixes.service';
import { GspCredentialCreateDto } from './dto/gsp-credential.dto';
import { GstCredential } from 'src/entities/gstCredential.entity';
import { EncryptionService } from 'src/common/service/encryption.service';

@Injectable()
export class CompanyService {
  constructor(
    private dataSource: DataSource,
    private readonly s3Service: S3Service,
    private readonly auditLogService: AuditLogService,
    private readonly encryptionService: EncryptionService,
    private readonly reportSequencePrefixService: ReportSequencePrefixesService,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,

    @InjectRepository(UserCompany)
    private readonly userCompanyRepository: Repository<UserCompany>,

    @InjectRepository(OrganizationPlanHistory)
    private readonly organizationPlanHistoryRepository: Repository<OrganizationPlanHistory>,

    @InjectRepository(OrganizationPlanBalance)
    private readonly organizationPlanBalanceRepository: Repository<OrganizationPlanBalance>,

    @InjectRepository(Industry)
    private readonly industryRepository: Repository<Industry>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(City)
    private readonly cityRepository: Repository<City>,

    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,

    @InjectRepository(TallyCompany)
    private readonly tallyCompany: Repository<TallyCompany>,

    @InjectRepository(CompanyApiKey)
    private readonly companyApiKeyRepository: Repository<CompanyApiKey>,

    @InjectRepository(GstCredential)
    private readonly gstCredentialRepository: Repository<GstCredential>,
  ) {}

  async findUnauthorized(companyId: number[], organizationId: number): Promise<Company> {
    try {
      return await this.companyRepository.findOne({
        where: {
          id: In(companyId),
          // userId: { organizationId: { id: Not(organizationId) } },
          organization: { id: Not(organizationId) },
        },
      });
    } catch (error) {
      throw error;
    }
  }

  async findById(id: number, req: any): Promise<Company> {
    try {
      if (!id) {
        throw new BadRequestException(responseMessage.requiredField('id'));
      }
      const userType = req.userDetails.userType;
      const userId = req.userDetails.userId;

      if (userType === EUserTypes.ACCOUNTANT) {
        const allocatedCompany = await this.userCompanyRepository.findOne({
          where: { userId: { id: userId }, companyId: { id } },
          relations: { companyId: true, userId: true },
        });
        if (!allocatedCompany) throw new ConflictException(responseMessage.permissionDenied('Access these Company'));
      }

      const company = await this.companyRepository.findOne({
        where: { id },
        relations: {
          userId: { organizationId: true },
          industryId: true,
          cityId: { state: { country: true } },
        },
      });
      if (!company) {
        throw new NotFoundException(`Company with ID ${id} not found`);
      }
      const companyData: any = company;
      companyData.state = {
        id: company.cityId.state.id,
        statecode: company.cityId.state.stateCode,
        statename: company.cityId.state.name,
      };
      companyData.country = company.cityId.state.country;

      delete companyData.cityId.state;
      delete companyData.state.country;

      return companyData;
    } catch (error) {
      throw error;
    }
  }

  async findAllComp(listCompanyDto: ListCompanyDto, req: any, res: Response) {
    try {
      const userType = req.userDetails.userType;
      const userId = req.userDetails.userId;

      const { page, limit, search, searchName, searchAccountant, searchBuisnessOwner, searchGstNumber, searchState, fields, exportData, exportFileType, sortBy, sortOrder } =
        listCompanyDto;
      const organizationId = req.userDetails.organizationId;

      if (!organizationId) throw new ConflictException(responseMessage.notFoundMessage('Organization'));

      const condition: any = {
        cache: false,
        where: {
          organization: { id: organizationId },
          userCompany: [],
        },
        select: { id: true, status: true, expenseExcelMode: true, salesExcelMode: true, invoiceExcelMode: true, tallyCompany: { tallyGuid: true, tallyCompanyName: true } },
        relations: { tallyCompany: true },
      };

      if (userType === EUserTypes.ACCOUNTANT || userType == EUserTypes.BUSINESS_OWNER || userType == EUserTypes.USER) {
        const allAllocatedCompanies = await this.userCompanyRepository.find({
          cache: false,
          where: { userId: { id: userId } },
          relations: { companyId: true },
        });
        const allocatedIds = allAllocatedCompanies.map(company => company.companyId.id);
        condition.where.id = In(allocatedIds);
      }

      if (!fields || !fields.length) {
        condition.select.businessName = true;
        condition.select.gstNumber = true;
        condition.select.creditsAvailable = true;
        condition.select.userCompany = {};
        condition.select.userCompany.id = true;
        condition.select.userCompany.userId = {};
        condition.select.userCompany.userId.displayName = true;
        condition.select.userCompany.userId.userTypeId = {};
        condition.select.userCompany.userId.userTypeId.name = true;
        condition.relations = {
          userCompany: { userId: { userTypeId: true } },
          cityId: { state: true },
          companyLogo: true,
          tallyCompany: true,
        };
      } else {
        if (fields.includes(ECompanyFields.ACCOUNTANT) || fields.includes(ECompanyFields.BUISNESS_OWNER)) {
          condition.select.userCompany = {};
          condition.select.userCompany.id = true;
          condition.select.userCompany.userId = {};
          condition.select.userCompany.userId.displayName = true;
          condition.select.userCompany.userId.userTypeId = {};
          condition.select.userCompany.userId.userTypeId.name = true;
          condition.relations = {
            ...condition.relations,
            userCompany: { userId: { userTypeId: true } },
          };
        }
        if (fields.includes(ECompanyFields.GSTNUMBER)) condition.select.gstNumber = true;
        if (fields.includes(ECompanyFields.NAME)) condition.select.businessName = true;
        if (fields.includes(ECompanyFields.CREDITS_AVAILABLE)) condition.select.creditsAvailable = true;
        if (fields.includes(ECompanyFields.STATE))
          condition.relations = {
            ...condition.relations,
            cityId: { state: { country: true } },
          };
        if (fields.includes(ECompanyFields.COMPANY_LOG))
          condition.relations = {
            ...condition.relations,
            companyLogo: true,
          };
      }

      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }

      if (sortBy && sortOrder) {
        const sortableColumns = ['gstNumber', 'businessName', 'address', 'locality', 'createdAt', 'creditsAvailable', 'status', 'state'];
        if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
        if (sortBy === 'state') {
          condition.order = { cityId: { state: { name: sortOrder } } };
        } else {
          condition.order = { [sortBy]: sortOrder };
        }
      }

      if (search) condition.where.businessName = ILike(`%${search}%`);
      if (searchName) condition.where.businessName = ILike(`%${searchName}%`);
      if (searchGstNumber) condition.where.gstNumber = ILike(`%${searchGstNumber}%`);
      if (searchBuisnessOwner)
        condition.where.userCompany.push({
          userId: {
            userTypeId: { name: ECompanyFields.BUISNESS_OWNER },
            displayName: ILike(`%${searchBuisnessOwner}%`),
          },
        });
      if (searchAccountant)
        condition.where.userCompany.push({
          userId: {
            userTypeId: { name: ECompanyFields.ACCOUNTANT },
            displayName: ILike(`%${searchAccountant}%`),
          },
        });
      if (searchState) {
        condition.where.cityId.push({
          state: {
            name: ILike(`%${searchState}%`),
          },
        });
      }

      const [finalData, totalCount] = await this.companyRepository.findAndCount(condition);

      const data: any = finalData;
      for (const item of data) {
        const allBuisnessOwner = item.userCompany?.filter(user => user?.userId?.userTypeId?.name == ECompanyFields.BUISNESS_OWNER);
        const allAccountants = item.userCompany?.filter(user => user?.userId?.userTypeId?.name == ECompanyFields.ACCOUNTANT);
        item.buisnessOwners = allBuisnessOwner;
        item.accountants = allAccountants;
        item.state = item.cityId?.state;
        delete item.userCompany;
        if (item.companyLogo) {
          item.S3BucketFileLocation = await this.s3Service.getFilePathFromUrl(item.companyLogo.filePath, process.env.AWS_S3_BUCKET_NAME, 10000);
          delete item.companyLogo;
        }
      }

      if (exportData) {
        const finalData = [];

        for (const item of data) {
          const tempItem = {};

          if (item.businessName) tempItem['Buisness Name'] = item.businessName;
          if (item.gstNumber) tempItem['GST Number'] = item.gstNumber;
          if (fields?.includes(ECompanyFields.STATE) && item.state?.name) {
            tempItem['State'] = item.state?.name;
          }
          if (item.status) tempItem['Status'] = item.status;
          if (item.creditsAvailable) tempItem['Credit Available'] = item.creditsAvailable;
          if (item.buisnessOwners?.length && fields?.includes(ECompanyFields.BUISNESS_OWNER)) {
            const buisnessOwner = item.buisnessOwners?.map(owner => owner.userId.displayName).join(',') || '';
            tempItem['Business Owner'] = buisnessOwner;
          }
          if (item.accountants?.length && fields?.includes(ECompanyFields.ACCOUNTANT)) {
            const accountant = item.accountants?.map(accountant => accountant.userId.displayName).join(',') || '';
            tempItem['Accountant'] = accountant;
          }
          finalData.push(tempItem);
        }
        await ExcelUtils.generateExcel(finalData, 'Company', exportFileType || 'xlsx', res);
      } else {
        return { data, totalCount };
      }
    } catch (error) {
      throw error;
    }
  }

  async checkUserAvailability(organizationId: number) {
    try {
      const [organizationPlanHistory, organizationPlanBalance] = await Promise.all([
        this.organizationPlanHistoryRepository.findOne({
          where: {
            organizationId,
            endDate: MoreThanOrEqual(moment().format('YYYY-MM-DD')),
            plan: { planType: EPlanType.BASE_PLAN },
          },
          relations: { plan: true },
        }),
        this.organizationPlanBalanceRepository.findOne({
          where: { organization: { id: organizationId } },
        }),
      ]);

      if (!organizationPlanHistory) {
        throw new ConflictException(responseMessage.expiredMessage('Plan'));
      }

      const companyCount = await this.companyRepository.count({
        where: { organization: { id: organizationId } },
      });

      if (!organizationPlanBalance) throw new ConflictException(responseMessage.notFoundMessage('Plan'));

      if (organizationPlanBalance.noOfBusiness <= companyCount) throw new ConflictException(responseMessage.limitExceeds('Company'));

      return;
    } catch (error) {
      throw error;
    }
  }

  async create(createCompanyDto: CreateCompanyDto, req: any): Promise<Company> {
    const { industryId, userId, cityId, ...companyData } = createCompanyDto;
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const organizationId = req.userDetails.organizationId;

      /** Check User Availability with org Plan */
      await this.checkUserAvailability(organizationId);

      if (companyData.gstNumber) {
        /** Validations */
        const createdCompany = await this.companyRepository.findOne({
          where: {
            gstNumber: companyData.gstNumber,
            organization: { id: organizationId },
          },
          relations: { userId: { organizationId: true }, organization: true },
        });

        if (createdCompany) {
          throw new ConflictException(responseMessage.alreadyExists('GST Number'));
        }
      }

      const [industry, user, city, organization] = await Promise.all([
        this.industryRepository.findOne({
          where: { id: industryId },
        }),
        this.userRepository.findOne({
          where: { id: userId },
        }),
        this.cityRepository.findOne({
          where: { id: cityId },
        }),
        this.organizationRepository.findOne({
          where: { id: organizationId },
        }),
      ]);

      if (!industry) {
        throw new NotFoundException(responseMessage.notFoundMessage('Industry'));
      }

      if (!user) {
        throw new NotFoundException(responseMessage.notFoundMessage('User'));
      }

      if (!city) {
        throw new NotFoundException(responseMessage.notFoundMessage('City'));
      }

      if (!organization) {
        throw new NotFoundException(responseMessage.notFoundMessage('Organization'));
      }

      try {
        await queryRunner.startTransaction();
        const yearMonth = moment(new Date()).format('YYYYMM');

        const currentMonthCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.COMPANY, yearMonth, queryRunner.manager);

        const totalCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.COMPANY, 'Total', queryRunner.manager);

        const prefix = `${EReportSeries.COMPANY}-${yearMonth}-${String(currentMonthCount).padStart(EReportPadStart.monthCount, '0')}-${String(totalCount).padStart(EReportPadStart.totalCount, '0')}`;

        const newCompany = new Company();
        Object.assign(newCompany, companyData);
        newCompany.industryId = industry;
        newCompany.userId = user;
        newCompany.cityId = city;
        newCompany.organization = organization;
        newCompany.createdBy = req.userDetails.userId;
        newCompany.createdByIp = CommonUtils.getIpFromReq(req);
        newCompany.companyReportPrefix = prefix;

        /** Save Company */
        const createdNewCompany = await queryRunner.manager.save(Company, newCompany);

        /** Save Company Transaction */
        const newCompanyCreditTransaction = new CompanyCreditTransaction();
        newCompanyCreditTransaction.transactionType = ETransactionType.CREDIT;
        newCompanyCreditTransaction.createdBy = req.userDetails.userId;
        newCompanyCreditTransaction.createdByIp = CommonUtils.getIpFromReq(req);
        newCompanyCreditTransaction.company = createdNewCompany;
        await queryRunner.manager.save(CompanyCreditTransaction, newCompanyCreditTransaction);

        await queryRunner.commitTransaction();

        /** Commit Transaction */

        const newAuditLog = new AuditLog();
        newAuditLog.action = EAuditType.CREATE;
        newAuditLog.createdBy = req.userDetails.userId;
        newAuditLog.entityName = this.companyRepository.metadata.tableName;
        newAuditLog.p_key = createdNewCompany.id;
        newAuditLog.newData = JSON.stringify(createdNewCompany);
        newAuditLog.organizationId = organizationId;
        newAuditLog.companyId = createdNewCompany.id;
        this.auditLogService.createAuditLog(newAuditLog);

        return createdNewCompany;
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

  async update(id: number, updateCompanyDto: UpdateCompanyDto, req: any): Promise<Company> {
    try {
      const { industryId, userId, cityId, ...updateData } = updateCompanyDto;

      const company = await this.companyRepository.findOne({
        where: { id },
        relations: { cityId: true, userId: true, industryId: true },
      });
      const oldCompanyData = Object.assign({}, company);
      const organizationId = req.userDetails.organizationId;

      const industry = await this.industryRepository.findOne({
        where: { id: industryId },
      });
      const user = await this.userRepository.findOne({
        where: { id: userId },
      });
      const city = await this.cityRepository.findOne({
        where: { id: cityId },
      });

      company.cityId = city;
      company.userId = user;
      company.industryId = industry;
      if (req.userDetails.userId) company.updatedBy = req.userDetails.userId;
      if (req.userDetails.userIpAddress) company.updatedByIp = req.userDetails.userIpAddress;

      Object.assign(company, updateData);

      const updatedCompany = await this.companyRepository.save(company);

      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.UPDATE;
      newAuditLog.createdBy = req.userDetails.userId;
      newAuditLog.entityName = this.companyRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(updatedCompany);
      newAuditLog.oldData = JSON.stringify(oldCompanyData);
      newAuditLog.organizationId = organizationId;
      newAuditLog.companyId = id;
      this.auditLogService.createAuditLog(newAuditLog);

      return updatedCompany;
    } catch (error) {
      throw error;
    }
  }

  async updateExcelMode(id: number, updateCompanyDto: { expenseExcelMode: boolean; salesExcelMode: boolean; invoiceExcelMode: boolean }, req: any) {
    try {
      const { expenseExcelMode, salesExcelMode, invoiceExcelMode } = updateCompanyDto;

      const company = await this.companyRepository.findOne({
        where: { id },
      });
      if (!company) {
        throw new NotFoundException(responseMessage.notFoundMessage('Company'));
      }
      company.expenseExcelMode = expenseExcelMode;
      company.salesExcelMode = salesExcelMode;
      company.invoiceExcelMode = invoiceExcelMode;

      const updatedCompany = await this.companyRepository.save(company);

      return updatedCompany;
    } catch (error) {
      throw error;
    }
  }

  async delete(id: number, req: any): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const userCompany = await queryRunner.manager
        .getRepository(UserCompany)
        .createQueryBuilder('userCompany')
        .where('userCompany.companyId = :companyId', { companyId: id })
        .getOne();

      if (userCompany) {
        throw new ConflictException(responseMessage.alreadyUsed('Company', 'User'));
      }

      const company = await queryRunner.manager.getRepository(Company).findOne({ where: { id } });
      if (!company) {
        throw new NotFoundException(responseMessage.notFoundMessage('Company'));
      }

      const tallyMapping = await queryRunner.manager.getRepository(TallyCompany).findOne({ where: { companyId: id } });
      if (tallyMapping) {
        await queryRunner.manager.getRepository(TallyCompany).delete({ companyId: id });
      }
      await queryRunner.manager.getRepository(Company).softDelete({ id });
      await queryRunner.commitTransaction();

      if (tallyMapping) {
        const tallyAudit = new AuditLog();
        tallyAudit.action = EAuditType.DELETE;
        tallyAudit.createdBy = req.userDetails.userId;
        tallyAudit.entityName = this.tallyCompany.metadata.tableName;
        tallyAudit.p_key = tallyMapping.id;
        tallyAudit.newData = JSON.stringify(tallyMapping);
        tallyAudit.organizationId = req.userDetails.organizationId;
        tallyAudit.companyId = id;
        this.auditLogService.createAuditLog(tallyAudit);
      }
      const companyAudit = new AuditLog();
      companyAudit.action = EAuditType.DELETE;
      companyAudit.createdBy = req.userDetails.userId;
      companyAudit.entityName = this.companyRepository.metadata.tableName;
      companyAudit.p_key = id;
      companyAudit.newData = JSON.stringify(company);
      companyAudit.organizationId = req.userDetails.organizationId;
      companyAudit.companyId = id;
      this.auditLogService.createAuditLog(companyAudit);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async activeInactive(id: number, status: EStatus, req: any): Promise<void> {
    try {
      const company = await this.findById(id, req);
      const oldCompanyData = Object.assign({}, company);

      if (status == EStatus.DEACTIVE) {
        const userCompany = await this.userCompanyRepository.createQueryBuilder('userCompany').where('userCompany.companyId = :companyId', { companyId: id }).getOne();

        if (userCompany) {
          throw new ConflictException(responseMessage.alreadyUsedDeactivate('Company', 'User'));
        }
      }
      company.status = status;
      company.updatedByIp = CommonUtils.getIpFromReq(req);
      company.createdBy = req.userDetails.userId;

      await this.companyRepository.save(company);

      const newAuditLog = new AuditLog();
      newAuditLog.action = EStatus.ACTIVE === status ? EAuditType.ACTIVE : EAuditType.INACTIVE;
      newAuditLog.createdBy = req.userDetails.userId;
      newAuditLog.entityName = this.companyRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(company);
      newAuditLog.oldData = JSON.stringify(oldCompanyData);
      newAuditLog.organizationId = req.userDetails.organizationId;
      newAuditLog.companyId = id;
      this.auditLogService.createAuditLog(newAuditLog);

      return;
    } catch (error) {
      throw error;
    }
  }

  async tallyCompanyMapping(tallyMappingDto: TallyMappingDto, req: any): Promise<void> {
    try {
      const { companyId, tallyGuid, tallyCompanyName } = tallyMappingDto;

      const findCompany = await this.tallyCompany.findOne({
        where: { tallyGuid, tallyCompanyName },
      });

      if (findCompany) {
        throw new ConflictException(responseMessage.alreadySubscribed('Company'));
      }

      const createTallyCompany = new TallyCompany();
      createTallyCompany.tallyGuid = tallyGuid;
      createTallyCompany.tallyCompanyName = tallyCompanyName;
      createTallyCompany.companyId = companyId;
      createTallyCompany.createdBy = req.userDetails.userId;
      createTallyCompany.activeDate = new Date();
      createTallyCompany.createdByIp = CommonUtils.getIpFromReq(req);
      await this.tallyCompany.save(createTallyCompany);
    } catch (error) {
      throw error;
    }
  }

  async generateApiKey(length: number = 56): Promise<string> {
    const key = randomBytes(length).toString('hex').slice(0, length);

    const duplicateKey = await this.findByApiKey(key);
    if (duplicateKey) return this.generateApiKey();

    return key;
  }

  async createCompanyApiKey(company: Company, req: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      // Generate API Key
      await queryRunner.startTransaction();
      const apiKey = await this.generateApiKey(); // Generate key
      const apiSecret = await this.generateApiKey(); // Generate value

      const newCompanyApiKey = new CompanyApiKey();
      newCompanyApiKey.company = company;
      newCompanyApiKey.companyId = company.id;
      newCompanyApiKey.createdBy = req.userDetails.userId;
      newCompanyApiKey.key = apiKey;
      newCompanyApiKey.value = apiSecret;
      if (req.userDetails.userIpAddress) newCompanyApiKey.createdByIp = CommonUtils.getIpFromReq(req);
      await this.companyApiKeyRepository.save(newCompanyApiKey);

      await queryRunner.commitTransaction();
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findByApiKey(key: string): Promise<Company> {
    try {
      const company = await this.companyRepository.findOne({
        where: { companyApiKey: { key } },
        relations: { companyApiKey: true },
      });
      return company;
    } catch (error) {
      throw error;
    }
  }

  async createOrUpdateGspUser(gspCredentialCreateDto: GspCredentialCreateDto, req: any) {
    let gstCredential = await this.gstCredentialRepository.findOne({
      where: { companyId: gspCredentialCreateDto.companyId },
    });
    let isUpdated = true;

    if (gstCredential) {
      gstCredential.updatedBy = req.userDetails.userId;
      gstCredential.updatedByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    } else {
      gstCredential = new GstCredential();
      gstCredential.createdBy = req.userDetails.userId;
      gstCredential.createdByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
      isUpdated = false;
    }

    const encryptedEWayPassword = gspCredentialCreateDto.eWayPassword ? this.encryptionService.encrypt(gspCredentialCreateDto.eWayPassword) : null;
    const encryptedEInvPassword = gspCredentialCreateDto.eInvPassword ? this.encryptionService.encrypt(gspCredentialCreateDto.eInvPassword) : null;
    gstCredential.eWayUserName = gspCredentialCreateDto.eWayUserName || null;
    gstCredential.eWayPassword = encryptedEWayPassword;
    gstCredential.eWayAppId = gspCredentialCreateDto.eWayAppId || null;
    gstCredential.eWayAppIdSecret = gspCredentialCreateDto.eWayAppIdSecret || null;
    gstCredential.eInvUserName = gspCredentialCreateDto.eInvUserName || null;
    gstCredential.eInvPassword = encryptedEInvPassword;
    gstCredential.eInvAppId = gspCredentialCreateDto.eInvAppId || null;
    gstCredential.eInvAppIdSecret = gspCredentialCreateDto.eInvAppIdSecret || null;
    gstCredential.companyId = gspCredentialCreateDto.companyId;

    await this.gstCredentialRepository.save(gstCredential);

    return isUpdated;
  }

  async getGspUserDetails(companyId: number) {
    const gspUserInfo = await this.gstCredentialRepository.findOne({
      where: { companyId },
    });
    if (gspUserInfo) {
      gspUserInfo.eWayPassword = gspUserInfo.eWayPassword ? this.encryptionService.decrypt(gspUserInfo.eWayPassword) : null;
      gspUserInfo.eInvPassword = gspUserInfo.eInvPassword ? this.encryptionService.decrypt(gspUserInfo.eInvPassword) : null;
    }
    return gspUserInfo;
  }
}

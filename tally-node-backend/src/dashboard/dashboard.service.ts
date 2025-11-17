import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DateRangeDto, ListCompanyCountDto } from './dto/dashboard.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { UserCompany } from 'src/entities/userCompany.entity';
import { Between, DataSource, FindManyOptions, ILike, In, Repository } from 'typeorm';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { Company } from 'src/entities/company.entity';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { EUserTypes } from 'src/common/utilities/db.utils';
import moment from 'moment';
import { CommonConstants } from 'src/common/constants/common.constant';
import { Expense } from 'src/entities/expense.entity';
import { Sale } from 'src/entities/sale.entity';
import { User } from 'src/entities/user.entity';
import { Organization } from 'src/entities/organization.entity';
import { OrgPlanDto } from './dto/org-plan.dto';
import { ExcelUtils } from 'src/common/utilities/excel.utils';
import { Response } from 'express';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { LookupMasterData } from 'src/entities/lookupMasterData.entity';
import { TallyCompany } from 'src/entities/tallyMappingCompany.entity';
import { EOcrProviderType, UpdateOcrProviderDto } from './dto/update-ocr-provider.dto';
import { LookupMasterDataConstant } from 'src/common/constants/lookup-master-data.constant';

@Injectable()
export class DashboardService {
  @Inject(DataSource)
  dataSource: DataSource;

  @InjectRepository(UserCompany)
  private readonly userCompanyRepository: Repository<UserCompany>;

  @InjectRepository(Company)
  private readonly companyRepository: Repository<Company>;

  @InjectRepository(User)
  private readonly userRepository: Repository<User>;

  @InjectRepository(Organization)
  private readonly organizationRepository: Repository<Organization>;

  @InjectRepository(BankTransaction)
  private readonly bankTransactionRepository: Repository<BankTransaction>;

  @InjectRepository(Expense)
  private readonly expenseRepository: Repository<Expense>;

  @InjectRepository(Sale)
  private readonly saleRepository: Repository<Sale>;

  @InjectRepository(LookupMasterData)
  private readonly lookupRepository: Repository<LookupMasterData>;

  @InjectRepository(TallyCompany)
  private tallyCompanyRepository: Repository<TallyCompany>;

  async findAllCount(listCompanyDto: ListCompanyCountDto, req: ExtendedRequest) {
    try {
      const userType = req.userDetails.userType;
      const userId = req.userDetails.userId;

      const { page, limit } = listCompanyDto;

      const condition: any = {
        cache: false,
        where: {
          userCompany: [],
        },
        relations: {
          organization: {
            organizationPlanHistory: {
              plan: true,
            },
          },
        },
      };

      if (EUserTypes.SUPER_ADMIN === userType) {
        if (listCompanyDto.organizationId) {
          condition.where.organization = { id: +listCompanyDto.organizationId };
        }
      } else {
        const organizationId = req.userDetails.organizationId;
        if (!organizationId) throw new ConflictException(responseMessage.notFoundMessage('Organization'));
        condition.where.organization = { id: organizationId };

        if (EUserTypes.ACCOUNTANT === userType || EUserTypes.BUSINESS_OWNER === userType || EUserTypes.USER === userType) {
          const allAllocatedCompanies = await this.userCompanyRepository.find({
            cache: false,
            where: { userId: { id: userId } },
          });
          const allocatedIds = allAllocatedCompanies.map(uc => uc.companyId);
          condition.where.id = In(allocatedIds);
        }
      }

      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }

      const [finalData, totalCount] = await this.companyRepository.findAndCount(condition);

      if (!finalData.length) {
        return { data: finalData, totalCount };
      }

      const companyIds = finalData.map(e => e.id);

      const queryRunnerForBankTransaction = this.bankTransactionRepository
        .createQueryBuilder('bt')
        .where('bt.companyId IN (:...companyIds)', { companyIds })
        .withDeleted()
        .select([
          `bt.companyId as companyId`,
          `COUNT(CASE WHEN bt.deletedAt IS NULL AND bt.processStatus IN (:inbox) THEN 1 END) AS bankInboxCount`,
          `COUNT(CASE WHEN bt.deletedAt IS NULL AND bt.processStatus IN (:review) THEN 1 END) AS bankReviewCount`,
          `COUNT(CASE WHEN bt.deletedAt IS NULL AND bt.processStatus IN (:archive) THEN 1 END) AS bankArchiveCount`,
          'COUNT(*) AS bankCount',
          'COUNT(CASE WHEN bt.deletedAt IS NOT NULL THEN 1 END) AS BankDeleteCount',
        ])
        .groupBy('bt.companyId')
        .setParameter('inbox', CommonConstants.BANK_STATUS_TYPE.INBOX)
        .setParameter('review', CommonConstants.BANK_STATUS_TYPE.REVIEW)
        .setParameter('archive', CommonConstants.BANK_STATUS_TYPE.ARCHIVED);

      const queryRunnerForExpenseTransaction = this.expenseRepository
        .createQueryBuilder('ei')
        .where('ei.companyId IN (:...companyIds)', { companyIds })
        .withDeleted()
        .select([
          `ei.companyId as companyId`,
          `COUNT(CASE WHEN ei.deletedAt IS NULL AND ei.processStatus IN (:inbox) THEN 1 END) AS expenseInboxCount`,
          `COUNT(CASE WHEN ei.deletedAt IS NULL AND ei.processStatus IN (:review) THEN 1 END) AS expenseReviewCount`,
          `COUNT(CASE WHEN ei.deletedAt IS NULL AND ei.processStatus IN (:archive) THEN 1 END) AS expenseArchiveCount`,
          'COUNT(*) AS expenseCount',
          'COUNT(CASE WHEN ei.deletedAt IS NOT NULL THEN 1 END) AS ExpenseDeleteCount',
        ])
        .groupBy('ei.companyId')
        .setParameter('inbox', CommonConstants.EXPENSE_STATUS_TYPE.INBOX)
        .setParameter('review', CommonConstants.EXPENSE_STATUS_TYPE.REVIEW)
        .setParameter('archive', CommonConstants.EXPENSE_STATUS_TYPE.ARCHIVED);

      const queryRunnerForSaleTransaction = this.saleRepository
        .createQueryBuilder('si')
        .where('si.companyId IN (:...companyIds)', { companyIds })
        .withDeleted()
        .select([
          `si.companyId as companyId`,
          `COUNT(CASE WHEN si.deletedAt IS NULL AND si.processStatus IN (:inbox) THEN 1 END) AS saleInboxCount`,
          `COUNT(CASE WHEN si.deletedAt IS NULL AND si.processStatus IN (:review) THEN 1 END) AS saleReviewCount`,
          `COUNT(CASE WHEN si.deletedAt IS NULL AND si.processStatus IN (:archive) THEN 1 END) AS saleArchiveCount`,
          'COUNT(*) AS saleCount',
          'COUNT(CASE WHEN si.deletedAt IS NOT NULL THEN 1 END) AS SaleDeleteCount',
        ])
        .groupBy('si.companyId')
        .setParameter('inbox', CommonConstants.SALES_STATUS_TYPE.INBOX)
        .setParameter('review', CommonConstants.SALES_STATUS_TYPE.REVIEW)
        .setParameter('archive', CommonConstants.SALES_STATUS_TYPE.ARCHIVED);

      const [bankCounts, expenseCount, saleCount] = await Promise.all([
        queryRunnerForBankTransaction.getRawMany(),
        queryRunnerForExpenseTransaction.getRawMany(),
        queryRunnerForSaleTransaction.getRawMany(),
      ]);
      const countData = finalData.map(item => {
        const btCount = bankCounts.find(e => e.companyId === item.id);
        const exCount = expenseCount.find(e => e.companyId === item.id);
        const sCount = saleCount.find(e => e.companyId === item.id);

        return {
          ...item,
          createdAt: moment(item.createdAt).format('YYYY-MM-DD'),
          bank: {
            inbox: +btCount?.bankInboxCount || 0,
            review: +btCount?.bankReviewCount || 0,
            archive: +btCount?.bankArchiveCount || 0,
            deleted: +btCount?.BankDeleteCount || 0,
            total: +btCount?.bankCount || 0,
          },
          expense: {
            inbox: +exCount?.expenseInboxCount || 0,
            review: +exCount?.expenseReviewCount || 0,
            archive: +exCount?.expenseArchiveCount || 0,
            deleted: +exCount?.ExpenseDeleteCount || 0,
            total: +exCount?.expenseCount || 0,
          },
          sale: {
            inbox: +sCount?.saleInboxCount || 0,
            review: +sCount?.saleReviewCount || 0,
            archive: +sCount?.saleArchiveCount || 0,
            deleted: +sCount?.SaleDeleteCount || 0,
            total: +sCount?.saleCount || 0,
          },
        };
      });

      return { data: countData, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async getAdminDashboard(DateRangeDto: DateRangeDto, req: ExtendedRequest) {
    try {
      const { fromDate, toDate } = DateRangeDto;

      const { userId } = req.userDetails;

      const [companies]: [{ companyId: number }[]] = await this.dataSource.query('CALL GetCompanyIdByUserIds(?)', [userId]);

      const companyIds = companies.map(c => c.companyId);

      const [organizations]: [{ organizationId: number }[]] = await this.dataSource.query('CALL GetOrganizationByUserIds(?)', [userId]);

      const organizationIds = organizations.map(c => c.organizationId);

      const queryRunnerForBankTransaction = this.bankTransactionRepository
        .createQueryBuilder('bt')
        .withDeleted()
        .select(
          `COUNT(CASE WHEN bt.deletedAt IS NOT NULL AND bt.companyId IN (:...companyIds) THEN 1 END) AS deleted,
           COUNT(CASE WHEN bt.deletedAt IS NULL AND bt.companyId IN (:...companyIds) AND bt.processStatus IN (:inbox) THEN 1 END) AS inbox,
           COUNT(CASE WHEN bt.deletedAt IS NULL AND bt.companyId IN (:...companyIds) AND bt.processStatus IN (:review) THEN 1 END) AS review,
           COUNT(CASE WHEN bt.deletedAt IS NULL AND bt.companyId IN (:...companyIds) AND bt.processStatus IN (:archive) THEN 1 END) AS archive`,
        )
        .setParameter('inbox', CommonConstants.EXPENSE_STATUS_TYPE.INBOX)
        .setParameter('review', CommonConstants.EXPENSE_STATUS_TYPE.REVIEW)
        .setParameter('archive', CommonConstants.EXPENSE_STATUS_TYPE.ARCHIVED)
        .setParameter('companyIds', companyIds.length ? companyIds : [0]);

      if (fromDate && toDate) {
        queryRunnerForBankTransaction.andWhere('bt.createdAt BETWEEN :fromDate AND :toDate', { fromDate, toDate });
      }

      const queryRunnerForExpenseTransaction = this.expenseRepository
        .createQueryBuilder('ei')
        .withDeleted()
        .select([
          `COUNT(CASE WHEN ei.deletedAt IS NOT NULL AND ei.companyId IN (:...companyIds) THEN 1 END) AS deleted`,
          `COUNT(CASE WHEN ei.deletedAt IS NULL AND ei.companyId IN (:...companyIds) AND ei.processStatus IN (:inbox) THEN 1 END) AS inbox`,
          `COUNT(CASE WHEN ei.deletedAt IS NULL AND ei.companyId IN (:...companyIds) AND ei.processStatus IN (:review) THEN 1 END) AS review`,
          `COUNT(CASE WHEN ei.deletedAt IS NULL AND ei.companyId IN (:...companyIds) AND ei.processStatus IN (:archive) THEN 1 END) AS archive`,
        ])
        .setParameter('inbox', CommonConstants.EXPENSE_STATUS_TYPE.INBOX)
        .setParameter('review', CommonConstants.EXPENSE_STATUS_TYPE.REVIEW)
        .setParameter('archive', CommonConstants.EXPENSE_STATUS_TYPE.ARCHIVED)
        .setParameter('companyIds', companyIds.length ? companyIds : [0]);

      if (fromDate && toDate) {
        queryRunnerForExpenseTransaction.andWhere('ei.createdAt BETWEEN :fromDate AND :toDate', { fromDate, toDate });
      }

      const queryRunnerForSaleTransaction = this.saleRepository
        .createQueryBuilder('si')
        .withDeleted()
        .select([
          `COUNT(CASE WHEN si.deletedAt IS NOT NULL AND si.companyId IN (:...companyIds) THEN 1 END) AS deleted`,
          `COUNT(CASE WHEN si.deletedAt IS NULL AND si.companyId IN (:...companyIds) AND si.processStatus IN (:inbox) THEN 1 END) AS inbox`,
          `COUNT(CASE WHEN si.deletedAt IS NULL AND si.companyId IN (:...companyIds) AND si.processStatus IN (:review) THEN 1 END) AS review`,
          `COUNT(CASE WHEN si.deletedAt IS NULL AND si.companyId IN (:...companyIds) AND si.processStatus IN (:archive) THEN 1 END) AS archive`,
        ])
        .setParameter('inbox', CommonConstants.SALES_STATUS_TYPE.INBOX)
        .setParameter('review', CommonConstants.SALES_STATUS_TYPE.REVIEW)
        .setParameter('archive', CommonConstants.SALES_STATUS_TYPE.ARCHIVED)
        .setParameter('companyIds', companyIds.length ? companyIds : [0]);

      if (fromDate && toDate) {
        queryRunnerForSaleTransaction.andWhere('si.createdAt BETWEEN :fromDate AND :toDate', { fromDate, toDate });
      }

      const queryRunnerForUsers = this.userRepository
        .createQueryBuilder('u')
        .innerJoin('organizations', 'o', 'o.id = u.organizationId')
        .withDeleted()
        .select(['COUNT(CASE WHEN u.deletedAt IS NULL THEN 1 END) AS activeUsers', 'COUNT(u.id) AS users'])
        .where('o.id IN (:...organizationIds)')
        .setParameter('organizationIds', organizationIds.length ? organizationIds : [0]);

      if (fromDate && toDate) {
        queryRunnerForUsers.andWhere('u.createdAt BETWEEN :fromDate AND :toDate', { fromDate, toDate });
      }

      const queryRunnerForOrganization = this.organizationRepository
        .createQueryBuilder('o')
        .withDeleted()
        .select(['COUNT(CASE WHEN o.deletedAt IS NULL THEN 1 END) AS activeOrganization', 'COUNT(id) AS organization'])
        .where('o.id IN (:...organizationIds)')
        .andWhere('o.id != 1')
        .setParameter('organizationIds', organizationIds.length ? organizationIds : [0]);

      if (fromDate && toDate) {
        queryRunnerForOrganization.andWhere('o.createdAt BETWEEN :fromDate AND :toDate', { fromDate, toDate });
      }

      const queryRunnerForCompany = this.companyRepository
        .createQueryBuilder('c')
        .withDeleted()
        .select(['COUNT(CASE WHEN c.deletedAt IS NULL THEN 1 END) AS activeCompany', 'COUNT(id) AS company'])
        .where('c.id IN (:...companyIds)')
        .setParameter('companyIds', companyIds.length ? companyIds : [0]);

      if (fromDate && toDate) {
        queryRunnerForCompany.andWhere('c.createdAt BETWEEN :fromDate AND :toDate', { fromDate, toDate });
      }

      const [bank, expense, sales, users, organization, company] = await Promise.all([
        queryRunnerForBankTransaction.getRawOne(),
        queryRunnerForExpenseTransaction.getRawOne(),
        queryRunnerForSaleTransaction.getRawOne(),
        queryRunnerForUsers.getRawOne(),
        queryRunnerForOrganization.getRawOne(),
        queryRunnerForCompany.getRawOne(),
      ]);

      return { data: { bank, expense, sales, users, organization, company } };
    } catch (error) {
      throw error;
    }
  }

  async getTopOrganizations(req: ExtendedRequest) {
    try {
      const { userId } = req.userDetails;
      const [organizations]: [{ organizationId: number }[]] = await this.dataSource.query('CALL GetOrganizationByUserIds(?)', [userId]);

      const organizationIds = organizations.map(c => c.organizationId);

      const queryRunnerForOrganizationGrid = this.organizationRepository
        .createQueryBuilder('o')
        .leftJoinAndSelect('o.company', 'co')
        .leftJoinAndSelect('o.createdByUser', 'cb')
        .select(['o.id AS id', 'o.name AS organization', 'o.createdAt AS createdAt', 'cb.displayName as createdByName', 'cb.email as createdByEmail'])
        .where('o.id IN (:...organizationIds)')
        .setParameter('organizationIds', organizationIds.length ? organizationIds : [0])
        .groupBy('o.id')
        .orderBy('o.createdAt', 'DESC')
        .limit(10);

      const organizationGrid = await queryRunnerForOrganizationGrid.getRawMany();

      return { data: { organizationGrid } };
    } catch (error) {
      throw error;
    }
  }

  async getTopTransactionsByCompany(req: ExtendedRequest) {
    try {
      const { userId } = req.userDetails;
      const [companies]: [{ companyId: number }[]] = await this.dataSource.query('CALL `GetCompanyIdByUserIds`(?)', [userId]);

      const companyIds = companies.map(c => c.companyId).join(',') || 0;

      const [companyGrid] = await this.dataSource.query('CALL `GetTopCompaniesByTransactionCountNew`(?)', [companyIds]);
      return { data: { companyGrid } };
    } catch (error) {
      throw error;
    }
  }

  async getTopTransactionsByUser(req: ExtendedRequest) {
    try {
      const { userId } = req.userDetails;

      const [userGrid] = await this.dataSource.query('CALL `GetTopUsers`(?)', [userId]);
      return { data: { userGrid } };
    } catch (error) {
      throw error;
    }
  }

  async getOrgPlan(orgPlanDto: OrgPlanDto, req: ExtendedRequest, res: Response) {
    const { page, limit, searchTerm, exportData, exportFileType, email, name, expiredWithInMonth, agentCode } = orgPlanDto;

    const { userId } = req.userDetails;

    const [organizations]: [{ organizationId: number }[]] = await this.dataSource.query('CALL GetOrganizationByUserIds(?)', [userId]);

    const organizationIds = organizations.map(c => c.organizationId);

    const condition: FindManyOptions<Organization> = { where: { id: In(organizationIds) } };

    if (page && limit && !exportData) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }

    if (searchTerm) {
      condition.where = [{ name: ILike(`%${searchTerm}%`) }, { createdByUser: { email: ILike(`%${searchTerm}%`) } }];
    }
    if (email) {
      condition.where = [{ createdByUser: { email: ILike(`%${email}%`) } }];
    }
    if (name) {
      condition.where = [{ name: ILike(`%${name}%`) }];
    }
    if (orgPlanDto.fromDate && orgPlanDto.toDate) {
      const from = new Date(orgPlanDto.fromDate);
      const to = new Date(orgPlanDto.toDate);

      if (Array.isArray(condition.where)) {
        condition.where = condition.where.map(whereClause => ({
          ...whereClause,
          createdAt: Between(from, to),
        }));
      } else {
        condition.where = {
          ...condition.where,
          createdAt: Between(from, to),
        };
      }
    }
    if (agentCode && !!Number(agentCode)) {
      condition.where = {
        ...condition.where,
        agentCodeId: +agentCode,
      };
    }
    if (expiredWithInMonth) {
      const today = moment().format('YYYY-MM-DD');
      const thirtyDaysAfter = moment().add(30, 'days').format('YYYY-MM-DD');
      condition.where = {
        ...condition.where,
        organizationPlanHistory: { endDate: Between(today, thirtyDaysAfter) },
      };
    }
    // Query the repository with all relations and their fields
    const [data, count] = await this.organizationRepository.findAndCount({
      relations: {
        agentCode: true,
        organizationPlanBalance: true, // Include the organization plan balance relation
        organizationPlanHistory: { plan: true }, // Include the organization plan history with nested plan info
        createdByUser: true,
        ocrProvider: true,
        bankOcrProvider: true,
      },
      select: {
        id: true,
        name: true,
        status: true,
        crmLeadName: true,
        crmLeadEmail: true,
        crmLeadNumber: true,
        createdAt: true,
        gst: true,
        crmLink: true,
        organizationPlanBalance: {
          id: true,
          creditBalance: true, // Only selecting the creditBalance from organizationPlanBalance
        },
        organizationPlanHistory: {
          id: true,
          endDate: true,
          planId: true,
          razorPayOrderHistoryId: true,
          plan: {
            id: true,
            name: true,
            amount: true,
            status: true,
            planType: true,
            noOfCredit: true,
          },
        },
        agentCode: {
          agentCode: true,
        },
        createdByUser: {
          email: true,
        },
        ocrProvider: {
          id: true,
          displayName: true,
        },
        bankOcrProvider: {
          id: true,
          displayName: true,
        },
      },
      order: { createdAt: 'DESC' },
      ...condition,
    });

    if (exportData) {
      const finalData = [];

      const currentDate = new Date();

      const transformedData = data.map(org => {
        const modifiedOrg = {
          ...org,
          organizationPlanHistory: org.organizationPlanHistory
            .filter(x => new Date(x.endDate) > new Date())
            .map(planHistory => {
              const endDate = new Date(planHistory.endDate);
              const timeDiff = endDate.getTime() - currentDate.getTime();
              const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));

              return {
                ...planHistory,
                daysRemaining: daysRemaining > 0 ? daysRemaining : `Expired (${Math.abs(daysRemaining)})`,
                formattedEndDate: moment(planHistory.endDate).format('DD-MM-YYYY'),
              };
            }),
        };

        return modifiedOrg;
      });

      for (const item of transformedData) {
        const tempItem = {};

        if (item.name) tempItem['Organization Name'] = item.name;
        if (item.organizationPlanBalance[0]?.creditBalance) tempItem['Remaining Credit'] = item.organizationPlanBalance[0]?.creditBalance;
        if (item.organizationPlanHistory[0]?.plan?.name) tempItem['Active Plan'] = item.organizationPlanHistory[0]?.plan?.name;
        if (item.organizationPlanHistory[0]?.plan?.amount) tempItem['Active Plan Amount'] = item.organizationPlanHistory[0]?.plan?.amount;
        if (item.organizationPlanHistory[0]?.daysRemaining) tempItem['Remaining Days'] = item.organizationPlanHistory[0]?.daysRemaining;
        if (item.organizationPlanHistory[0]?.formattedEndDate) tempItem['Plan Expiry Date'] = item.organizationPlanHistory[0]?.formattedEndDate;

        if (item.status) tempItem['Status'] = item.status;

        finalData.push(tempItem);
      }
      await ExcelUtils.generateExcel(finalData, 'Organization Plans', exportFileType || 'xlsx', res);
    } else {
      const filteredData = data.map(org => ({
        ...org,
        organizationPlanHistory: org.organizationPlanHistory.filter(h => new Date(h.endDate) > new Date()),
      }));
      return { data: filteredData, totalCount: count };
    }

    // Return the data and total count
  }

  async findAllOcr(req: ExtendedRequest) {
    const { userId } = req.userDetails;
    const user = await this.userRepository.findOne({ where: { id: userId }, relations: { adminRole: true } });
    if (!user.adminRole) {
      throw new NotFoundException(responseMessage.notFoundMessage('User'));
    }

    const [data, count] = await this.lookupRepository.findAndCount({
      where: { type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.OCR_PROVIDER },
      select: {
        id: true,
        displayName: true,
      },
      order: { displayOrder: 'ASC' },
    });

    return { data, count };
  }

  async updateOrganizationOcrProvider(orgId: number, dto: UpdateOcrProviderDto) {
    const { providerId, type } = dto;

    const organization = await this.organizationRepository.findOne({
      where: { id: orgId },
      relations: { ocrProvider: true, bankOcrProvider: true },
    });
    if (!organization) throw new NotFoundException('Organization not found');

    const provider = await this.lookupRepository.findOne({ where: { id: providerId } });
    if (!provider) throw new NotFoundException(`${type === 'invoice' ? 'Invoice' : 'Bank'} OCR Provider not found`);

    if (type === EOcrProviderType.INVOICE) organization.ocrProvider = provider;
    else if (type === EOcrProviderType.BANK) organization.bankOcrProvider = provider;
    else throw new NotFoundException(`OCR Provider type not found`);
    await this.organizationRepository.save(organization);

    return { message: responseMessage.updateMessage('OCR Provider') };
  }

  async getCompaniesByOrganization(organizationId: number, req: ExtendedRequest) {
    const { userId } = req.userDetails;
    const user = await this.userRepository.findOne({ where: { id: userId }, relations: { adminRole: true } });
    if (!user.adminRole) {
      throw new NotFoundException(responseMessage.notFoundMessage('User'));
    }

    const [data, totalCount] = await this.companyRepository.findAndCount({
      where: { organization: { id: organizationId } },
      relations: { tallyCompany: true, organization: true },
      select: {
        id: true,
        organization: { id: true },
        businessName: true,
        tallyCompany: { tallyCompanyName: true },
      },
      order: { createdAt: 'DESC' },
    });
    const formattedData = data.map(company => ({
      id: company?.id,
      organizationId: company?.organization?.id,
      businessName: company?.businessName,
      tallyCompanyName: company?.tallyCompany?.tallyCompanyName ?? null,
    }));

    return { data: formattedData, totalCount };
  }

  async unmapTallyCompanyByCompanyId(companyId: number, req: ExtendedRequest) {
    const { userId } = req.userDetails;
    const user = await this.userRepository.findOne({ where: { id: userId }, relations: { adminRole: true } });
    if (!user.adminRole) {
      throw new NotFoundException(responseMessage.notFoundMessage('User'));
    }

    const company = await this.companyRepository.findOne({
      where: { id: companyId },
      relations: {
        organization: true,
        tallyCompany: true,
      },
    });

    if (!company) throw new NotFoundException(responseMessage.notFoundMessage('Company'));
    if (!company.tallyCompany) throw new NotFoundException(responseMessage.notFoundMessage('Tally mapping not found for this company'));

    await this.tallyCompanyRepository.delete({ id: company.tallyCompany.id });

    return { message: responseMessage.deleteMessage('Tally mapping') };
  }
}

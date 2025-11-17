import { Injectable } from '@nestjs/common';
import { GetInstallationDto } from './dto/get-installation.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Organization } from 'src/entities/organization.entity';
import { Between, DataSource, FindManyOptions, FindOptionsWhere, ILike, In, IsNull, MoreThan, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { EBankFileType, EPlanType, EUserTypes } from 'src/common/utilities/db.utils';
import moment from 'moment';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { Expense } from 'src/entities/expense.entity';
import { Sale } from 'src/entities/sale.entity';
import { CommonConstants } from 'src/common/constants/common.constant';
import { Company } from 'src/entities/company.entity';
import { GetCompanyInfoDto } from './dto/get-company-info.dto';
import { GetUserInfoDto } from './dto/get-user-info.dto';
import { User } from 'src/entities/user.entity';
import { GetSubscriptionDto } from './dto/get-subscriptions.dto';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { Response } from 'express';
import { ExcelUtils } from 'src/common/utilities/excel.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { ELoginFrom } from 'src/common/models/common.model';
import { GetUsageInfoDto } from './dto/get-usage-info.dto';

@Injectable()
export class AdminReportsService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,

    @InjectRepository(BankTransaction)
    private readonly bankTransactionRepository: Repository<BankTransaction>,

    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,

    @InjectRepository(Sale)
    private readonly saleRepository: Repository<Sale>,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(OrganizationPlanHistory)
    private readonly organizationPlanHistoryRepository: Repository<OrganizationPlanHistory>,
  ) {}

  async getInstallation(getInstallationDto: GetInstallationDto, req: ExtendedRequest, res: Response) {
    const { limit, page, search, exportData, exportFileType, actualName, actualEmail, actualPhone, filterPlan, organizationName, isPremium, fromDate, toDate } = getInstallationDto;

    const [organization]: [{ organizationId: number }[]] = await this.dataSource.query('CALL GetOrganizationByUserIds(?)', [req.userDetails.userId]);

    const baseWhere: any = {
      id: In(organization.map(c => c.organizationId)),
    };

    const filters: any = { ...baseWhere };

    if (fromDate && toDate) {
      const start = moment.utc(fromDate, 'DD-MM-YYYY').startOf('day').toDate();
      const end = moment.utc(toDate, 'DD-MM-YYYY').endOf('day').toDate();
      filters.createdAt = Between(start, end);
    }
    if (actualName) {
      filters.lead = { ...(filters.lead || {}), name: ILike(`%${actualName}%`) };
    }

    if (organizationName) {
      filters.name = ILike(`%${organizationName}%`);
    }

    if (actualEmail) {
      filters.lead = { ...(filters.lead || {}), email: ILike(`%${actualEmail}%`) };
    }

    if (actualPhone) {
      filters.lead = { ...(filters.lead || {}), number: ILike(`%${actualPhone}%`) };
    }

    if (filterPlan) {
      filters.organizationPlanHistory = {
        ...(filters.organizationPlanHistory || {}),
        plan: { ...(filters.organizationPlanHistory?.plan || {}), name: ILike(`%${filterPlan}%`) },
      };
    }

    if (isPremium) {
      filters.organizationPlanHistory = {
        ...(filters.organizationPlanHistory || {}),
        plan: { ...(filters.organizationPlanHistory?.plan || {}), amount: MoreThan(0) },
      };
    }

    let where: any;

    if (search) {
      const s = search.toUpperCase();
      if (s.startsWith('INT-')) {
        where = {
          ...filters,
          intReportPrefix: ILike(`%${s}%`),
        };
      } else {
        where = [
          { ...filters, name: ILike(`%${search}%`) },
          { ...filters, lead: { ...(filters.lead || {}), name: ILike(`%${search}%`) } },
          { ...filters, lead: { ...(filters.lead || {}), email: ILike(`%${search}%`) } },
          { ...filters, crmLeadName: ILike(`%${search}%`) },
          { ...filters, crmLeadEmail: ILike(`%${search}%`) },
        ];
      }
    } else {
      where = filters;
    }

    const condition: FindManyOptions<Organization> = {
      where: where,
      select: {
        id: true,
        crmLeadName: true,
        crmLeadEmail: true,
        crmLeadNumber: true,
        name: true,
        users: true,
        company: true,
        createdAt: true,
        intReportPrefix: true,
        lead: { email: true, name: true, number: true },
        organizationPlanHistory: { plan: { name: true }, endDate: true },
      },
      relations: { lead: true, organizationPlanHistory: { plan: true }, company: true, users: { userTypeId: true } },
      order: {
        createdAt: 'DESC',
      },
    };

    if (!exportData && page && limit) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }
    const [data, totalCount] = await this.organizationRepository.findAndCount(condition);

    const organizationIds = data.map(e => e.id);
    const response = [];
    if (organizationIds.length) {
      data.forEach(org => {
        const activePlan = org.organizationPlanHistory?.[0];

        response.push({
          installationDt: moment(org.createdAt).format('YYYY-MM-DD'),
          installationId: org.intReportPrefix,
          organizationName: org.name,
          actualName: org.lead?.name,
          actualEmail: org.lead?.email,
          actualPhone: org.lead?.number,
          crmLeadName: org?.crmLeadName,
          crmLeadEmail: org?.crmLeadEmail,
          crmLeadPhone: org?.crmLeadNumber,
          planName: activePlan?.plan?.name || null,
          planPendingDay: activePlan?.endDate ? moment(activePlan.endDate).diff(moment(), 'days') : null,
          planEndDate: activePlan?.endDate ? moment(activePlan.endDate).format('DD-MM-YYYY') : null,
          companies: org.company.length,
          businessUsers: org.users.filter(x => x.userTypeId.name == EUserTypes.BUSINESS_USER).length,
          accountants: org.users.filter(x => x.userTypeId.name == EUserTypes.ACCOUNTANT).length,
        });
      });
    }

    if (exportData) {
      const exportResponse = [];
      response.forEach(item => {
        exportResponse.push({
          'Installation ID': item.installationId,
          'Lead Name': item.crmLeadName,
          'Lead Email': item.crmLeadEmail,
          'Lead Phone': item.crmLeadPhone,
          'Actual Name': item.actualName,
          'Actual Email': item.actualEmail,
          'Actual Phone': item.actualPhone,
          'Installation Date': item.installationDt,
          Pack: item.planName,
          'Pending days': item.planPendingDay,
          'Plan End Date': item.planEndDate,
          'No. Businesses': item.companies,
          'No. Business Users': item.businessUsers,
          'No. Accountants': item.accountants,
        });
      });
      await ExcelUtils.generateExcel(exportResponse, 'Installation', exportFileType || 'xlsx', res);
    } else {
      return { data: response, totalCount };
    }
  }

  async getCompanyInfo(getCompanyInfoDto: GetCompanyInfoDto, req: ExtendedRequest, res: Response) {
    const { limit, page, search, exportData, exportFileType, tallyCompany, gstNumber, industry, planId, organizationName, businessName, fromDate, toDate } = getCompanyInfoDto;

    const [companies]: [{ companyId: number }[]] = await this.dataSource.query('CALL GetCompanyIdByUserIds(?)', [req.userDetails.userId]);

    const baseWhere: any = {
      id: In(companies.map(c => c.companyId)),
    };

    const filters: any = { ...baseWhere };

    if (businessName) {
      filters.businessName = ILike(`%${businessName}%`);
    }

    if (fromDate && toDate) {
      filters.createdAt = Between(moment.utc(fromDate).startOf('day').toDate(), moment.utc(toDate).endOf('day').toDate());
    }

    if (gstNumber) {
      filters.gstNumber = ILike(`%${gstNumber}%`);
    }

    if (industry) {
      filters.industryId = { id: industry };
    }

    if (planId) {
      filters.organization = {
        organizationPlanHistory: {
          plan: { planType: EPlanType.BASE_PLAN },
          endDate: MoreThanOrEqual(moment().format('YYYY-MM-DD')),
          planId,
        },
      };
    }

    if (organizationName) {
      filters.organization = {
        ...(filters.organization || {}),
        name: ILike(`%${organizationName}%`),
      };
    }

    if (tallyCompany) {
      filters.tallyCompany = {
        tallyCompanyName: ILike(`%${tallyCompany}%`),
      };
    }

    let where: any = filters;

    if (search) {
      const s = search.toUpperCase();
      const searchWhere: any[] = [];

      if (s.startsWith('CMP-')) {
        searchWhere.push({ companyReportPrefix: ILike(`%${s}%`) });
      } else if (s.startsWith('INT-')) {
        searchWhere.push({ organization: { ...filters.organization, intReportPrefix: ILike(`%${s}%`) } });
      } else {
        searchWhere.push(
          { businessName: ILike(`%${search}%`) },
          { organization: { ...filters.organization, name: ILike(`%${search}%`) } },
          { tallyCompany: { ...filters.tallyCompany, tallyCompanyName: ILike(`%${search}%`) } },
        );
      }

      where = searchWhere.map(sw => ({
        ...filters,
        ...sw,
      }));
    }

    const condition: FindManyOptions<Company> = {
      withDeleted: true,
      where,
      select: {
        id: true,
        deletedAt: true,
        businessName: true,
        gstNumber: true,
        createdAt: true,
        companyReportPrefix: true,
        organization: {
          id: true,
          name: true,
          createdAt: true,
          crmLeadName: true,
          crmLeadEmail: true,
          crmLeadNumber: true,
          intReportPrefix: true,
          organizationPlanHistory: true,
          lead: { email: true, name: true, number: true },
        },
        industryId: { name: true },
        tallyCompany: { tallyCompanyName: true },
      },
      relations: {
        organization: {
          lead: true,
          organizationPlanHistory: { plan: true },
        },
        industryId: true,
        tallyCompany: true,
      },
      order: {
        createdAt: 'DESC',
      },
    };

    /** ✅ Pagination */
    if (!exportData && page && limit) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }

    /** ✅ Fetch data */
    const [data, totalCount] = await this.companyRepository.findAndCount(condition);
    const companyIds = data.map(e => e.id);
    const response = [];
    if (companyIds.length) {
      const queryRunnerForBankTransaction = this.bankTransactionRepository
        .createQueryBuilder('bt')
        .leftJoin('bt.bankFile', 'bf')
        .where('bt.companyId IN (:...companyIds)', { companyIds })
        .withDeleted()
        .select([
          `bt.companyId as companyId`,

          `COUNT(CASE WHEN bt.deletedAt IS NULL AND bf.fileType = :pdf AND bt.processStatus IN (:inbox) THEN 1 END) AS bankInboxCount`,
          `COUNT(CASE WHEN bt.deletedAt IS NULL AND bf.fileType = :pdf AND bt.processStatus IN (:review) THEN 1 END) AS bankReviewCount`,
          `COUNT(CASE WHEN bt.deletedAt IS NULL AND bf.fileType = :pdf AND bt.processStatus IN (:archive) THEN 1 END) AS bankArchiveCount`,
          `COUNT(CASE WHEN bt.deletedAt IS NOT NULL AND bf.fileType = :pdf THEN 1 END) AS bankDeleteCount`,
          `COUNT(CASE WHEN bf.fileType = :pdf THEN 1 END) AS bankPdfEntryCount`,

          `COUNT(CASE WHEN bt.deletedAt IS NULL AND bf.fileType = :xls AND bt.processStatus IN (:inbox) THEN 1 END) AS bankExcelInboxCount`,
          `COUNT(CASE WHEN bt.deletedAt IS NULL AND bf.fileType = :xls AND bt.processStatus IN (:review) THEN 1 END) AS bankExcelReviewCount`,
          `COUNT(CASE WHEN bt.deletedAt IS NULL AND bf.fileType = :xls AND bt.processStatus IN (:archive) THEN 1 END) AS bankExcelArchiveCount`,
          `COUNT(CASE WHEN bt.deletedAt IS NOT NULL AND bf.fileType = :xls THEN 1 END) AS bankExcelDeleteCount`,
          `COUNT(CASE WHEN bf.fileType = :xls THEN 1 END) AS bankExcelEntryCount`,
        ])
        .groupBy('bt.companyId')
        .setParameter('inbox', CommonConstants.BANK_STATUS_TYPE.INBOX)
        .setParameter('review', CommonConstants.BANK_STATUS_TYPE.REVIEW)
        .setParameter('archive', CommonConstants.BANK_STATUS_TYPE.ARCHIVED)
        .setParameter('pdf', EBankFileType.PDF)
        .setParameter('xls', EBankFileType.XLS);

      const queryRunnerForAllExpenses = this.expenseRepository
        .createQueryBuilder('ei')
        .where('ei.companyId IN (:...companyIds)', { companyIds })
        .withDeleted()
        .select([
          `ei.companyId as companyId`,
          `COUNT(CASE WHEN ei.bulkFileId IS NULL AND ei.deletedAt IS NULL AND ei.processStatus IN (:inbox) THEN 1 END) AS expenseInboxCount`,
          `COUNT(CASE WHEN ei.bulkFileId IS NULL AND ei.deletedAt IS NULL AND ei.processStatus IN (:review) THEN 1 END) AS expenseReviewCount`,
          `COUNT(CASE WHEN ei.bulkFileId IS NULL AND ei.deletedAt IS NULL AND ei.processStatus IN (:archive) THEN 1 END) AS expenseArchiveCount`,
          `COUNT(CASE WHEN ei.bulkFileId IS NULL THEN 1 END) AS expenseCount`,
          `COUNT(CASE WHEN ei.bulkFileId IS NULL AND ei.deletedAt IS NOT NULL THEN 1 END) AS ExpenseDeleteCount`,

          `COUNT(CASE WHEN ei.bulkFileId IS NOT NULL AND ei.deletedAt IS NULL AND ei.processStatus IN (:inbox) THEN 1 END) AS bulkExpenseInboxCount`,
          `COUNT(CASE WHEN ei.bulkFileId IS NOT NULL AND ei.deletedAt IS NULL AND ei.processStatus IN (:review) THEN 1 END) AS bulkExpenseReviewCount`,
          `COUNT(CASE WHEN ei.bulkFileId IS NOT NULL AND ei.deletedAt IS NULL AND ei.processStatus IN (:archive) THEN 1 END) AS bulkExpenseArchiveCount`,
          `COUNT(CASE WHEN ei.bulkFileId IS NOT NULL THEN 1 END) AS bulkExpenseCount`,
          `COUNT(CASE WHEN ei.bulkFileId IS NOT NULL AND ei.deletedAt IS NOT NULL THEN 1 END) AS BulkExpenseDeleteCount`,
        ])
        .groupBy('ei.companyId')
        .setParameter('inbox', CommonConstants.EXPENSE_STATUS_TYPE.INBOX)
        .setParameter('review', CommonConstants.EXPENSE_STATUS_TYPE.REVIEW)
        .setParameter('archive', CommonConstants.EXPENSE_STATUS_TYPE.ARCHIVED);

      const queryRunnerForAllSalesTransactions = this.saleRepository
        .createQueryBuilder('si')
        .where('si.companyId IN (:...companyIds)', { companyIds })
        .withDeleted()
        .select([
          `si.companyId as companyId`,
          `COUNT(CASE WHEN si.bulkFileId IS NULL AND si.deletedAt IS NULL AND si.processStatus IN (:inbox) THEN 1 END) AS saleInboxCount`,
          `COUNT(CASE WHEN si.bulkFileId IS NULL AND si.deletedAt IS NULL AND si.processStatus IN (:review) THEN 1 END) AS saleReviewCount`,
          `COUNT(CASE WHEN si.bulkFileId IS NULL AND si.deletedAt IS NULL AND si.processStatus IN (:archive) THEN 1 END) AS saleArchiveCount`,
          `COUNT(CASE WHEN si.bulkFileId IS NULL THEN 1 END) AS saleCount`,
          `COUNT(CASE WHEN si.bulkFileId IS NULL AND si.deletedAt IS NOT NULL THEN 1 END) AS SaleDeleteCount`,

          `COUNT(CASE WHEN si.bulkFileId IS NOT NULL AND si.deletedAt IS NULL AND si.processStatus IN (:inbox) THEN 1 END) AS bulkSaleInboxCount`,
          `COUNT(CASE WHEN si.bulkFileId IS NOT NULL AND si.deletedAt IS NULL AND si.processStatus IN (:review) THEN 1 END) AS bulkSaleReviewCount`,
          `COUNT(CASE WHEN si.bulkFileId IS NOT NULL AND si.deletedAt IS NULL AND si.processStatus IN (:archive) THEN 1 END) AS bulkSaleArchiveCount`,
          `COUNT(CASE WHEN si.bulkFileId IS NOT NULL THEN 1 END) AS bulkSaleCount`,
          `COUNT(CASE WHEN si.bulkFileId IS NOT NULL AND si.deletedAt IS NOT NULL THEN 1 END) AS BulkSaleDeleteCount`,
        ])
        .groupBy('si.companyId')
        .setParameter('inbox', CommonConstants.SALES_STATUS_TYPE.INBOX)
        .setParameter('review', CommonConstants.SALES_STATUS_TYPE.REVIEW)
        .setParameter('archive', CommonConstants.SALES_STATUS_TYPE.ARCHIVED);

      const [bankCounts, expenseCount, saleCount] = await Promise.all([
        queryRunnerForBankTransaction.getRawMany(),
        queryRunnerForAllExpenses.getRawMany(),
        queryRunnerForAllSalesTransactions.getRawMany(),
      ]);

      data.forEach(item => {
        const btCount = bankCounts.find(e => e.companyId === item.id);
        const exCount = expenseCount.find(e => e.companyId === item.id);
        const sCount = saleCount.find(e => e.companyId === item.id);
        const activePlan = item.organization.organizationPlanHistory?.find(
          e => EPlanType.BASE_PLAN === e.plan?.planType && moment(e.endDate, 'YYYY-MM-DD').isSameOrAfter(moment().format('YYYY-MM-DD'), 'day'),
        );
        response.push({
          createdDt: moment(item.createdAt).format('YYYY-MM-DD'),
          installationId: item.organization.intReportPrefix,
          companyId: item.companyReportPrefix,
          organizationName: item.organization?.name,
          tallyCompanyName: item.tallyCompany?.tallyCompanyName,
          businessName: item.businessName,
          gstNumber: item.gstNumber,
          industry: item.industryId?.name,
          leadEmail: item.organization.lead?.email,
          leadPhone: item.organization.lead?.number,
          crmLeadName: item.organization.crmLeadName,
          crmLeadEmail: item.organization.crmLeadEmail,
          crmLeadNumber: item.organization.crmLeadNumber,
          planName: activePlan?.plan?.name,
          isActive: item.deletedAt ? false : true,
          bank: {
            inbox: +btCount?.bankInboxCount || 0,
            review: +btCount?.bankReviewCount || 0,
            archive: +btCount?.bankArchiveCount || 0,
            deleted: +btCount?.bankDeleteCount || 0,
            total: (+btCount?.bankInboxCount || 0) + (+btCount?.bankReviewCount || 0) + (+btCount?.bankArchiveCount || 0) + (+btCount?.bankDeleteCount || 0),
          },

          bankExcel: {
            inbox: +btCount?.bankExcelInboxCount || 0,
            review: +btCount?.bankExcelReviewCount || 0,
            archive: +btCount?.bankExcelArchiveCount || 0,
            deleted: +btCount?.bankExcelDeleteCount || 0,
            total: (+btCount?.bankExcelInboxCount || 0) + (+btCount?.bankExcelReviewCount || 0) + (+btCount?.bankExcelArchiveCount || 0) + (+btCount?.bankExcelDeleteCount || 0),
          },

          expense: {
            inbox: +exCount?.expenseInboxCount || 0,
            review: +exCount?.expenseReviewCount || 0,
            archive: +exCount?.expenseArchiveCount || 0,
            deleted: +exCount?.ExpenseDeleteCount || 0,
            total: +exCount?.expenseCount || 0,
          },
          expenseExcel: {
            inbox: +exCount?.bulkExpenseInboxCount || 0,
            review: +exCount?.bulkExpenseReviewCount || 0,
            archive: +exCount?.bulkExpenseArchiveCount || 0,
            deleted: +exCount?.BulkExpenseDeleteCount || 0,
            total: +exCount?.bulkExpenseCount || 0,
          },
          sale: {
            inbox: +sCount?.saleInboxCount || 0,
            review: +sCount?.saleReviewCount || 0,
            archive: +sCount?.saleArchiveCount || 0,
            deleted: +sCount?.SaleDeleteCount || 0,
            total: +sCount?.saleCount || 0,
          },
          saleExcel: {
            inbox: +sCount?.bulkSaleInboxCount || 0,
            review: +sCount?.bulkSaleReviewCount || 0,
            archive: +sCount?.bulkSaleArchiveCount || 0,
            deleted: +sCount?.BulkSaleDeleteCount || 0,
            total: +sCount?.bulkSaleCount || 0,
          },
        });
      });
    }

    if (CommonUtils.toBoolean(exportData)) {
      const exportResponse = [];
      response.forEach(item => {
        exportResponse.push({
          'Installation ID': item.installationId,
          'Company ID': item.companyId,
          'organization Name': item.organizationName,
          'Company Name as per Tally	': item.tallyCompanyName,
          'Company Name as per Portal': item.businessName,
          'GST Number': item.gstNumber,
          Industry: item.industry,
          Email: item.leadEmail,
          Phone: item.leadPhone,
          'Registration of company': item.createdDt,
          Pack: item.planName,
          Active: item.isActive ? 'Yes' : 'No',
          'Sales Inbox': item.sale.inbox,
          'Sales Review': item.sale.review,
          'Sales Archive': item.sale.archive,
          'Sales Delete': item.sale.deleted,
          'Sales Total': item.sale.total,
          'Purchase Inbox': item.expense.inbox,
          'Purchase Review': item.expense.review,
          'Purchase Archive': item.expense.archive,
          'Purchase Delete': item.expense.deleted,
          'Purchase Total': item.expense.total,
          'Purchase Inbox (Excel)': item.expenseExcel.inbox,
          'Purchase Review (Excel)': item.expenseExcel.review,
          'Purchase Archive (Excel)': item.expenseExcel.archive,
          'Purchase Delete (Excel)': item.expenseExcel.deleted,
          'Purchase Total (Excel)': item.expenseExcel.total,
          'Sales Inbox (Excel)': item.saleExcel.inbox,
          'Sales Review (Excel)': item.saleExcel.review,
          'Sales Archive (Excel)': item.saleExcel.archive,
          'Sales Delete (Excel)': item.saleExcel.deleted,
          'Sales Total (Excel)': item.saleExcel.total,
          'Bank Inbox (PDF)': item.bank.inbox,
          'Bank Review (PDF)': item.bank.review,
          'Bank Archive (PDF)': item.bank.archive,
          'Bank Delete (PDF)': item.bank.deleted,
          'Bank PDF Total': item.bank.pdf,
          'Bank Inbox (Excel)': item.bank.excelInbox,
          'Bank Review (Excel)': item.bank.excelReview,
          'Bank Archive (Excel)': item.bank.excelArchive,
          'Bank Delete (Excel)': item.bank.excelDeleted,
          'Bank Excel Total': item.bank.excel,
        });
      });
      await ExcelUtils.generateExcel(exportResponse, 'Company Info', exportFileType || 'xlsx', res);
    } else {
      return { data: response, totalCount };
    }
  }

  async getUserInfo(getUserInfoDto: GetUserInfoDto, req: ExtendedRequest, res: Response) {
    const { limit, page, search, exportData, exportFileType, fromDate, toDate, displayName, email, number } = getUserInfoDto;

    const [organization]: [{ organizationId: number }[]] = await this.dataSource.query('CALL GetOrganizationByUserIds(?)', [req.userDetails.userId]);

    const baseWhere: FindOptionsWhere<User> = {
      organizationId: In(organization.map(c => c.organizationId)),
      userTypeId: { name: Not(In([EUserTypes.AGENT, EUserTypes.SUPER_ADMIN])) },
    };

    const filters: FindOptionsWhere<User> = {};

    if (fromDate && toDate) {
      filters.createdAt = Between(moment.utc(fromDate).startOf('day').toDate(), moment.utc(toDate).endOf('day').toDate());
    }

    if (displayName) filters.displayName = ILike(`%${displayName}%`);
    if (email) filters.email = ILike(`%${email}%`);
    if (number) filters.number = ILike(`%${number}%`);

    let whereCondition: FindOptionsWhere<User> | FindOptionsWhere<User>[];

    if (search) {
      const s = search.toUpperCase();
      if (s.startsWith('USR-')) {
        whereCondition = { ...baseWhere, ...filters, userReportPrefix: ILike(`%${s}%`) };
      } else if (s.startsWith('INT-')) {
        whereCondition = {
          ...baseWhere,
          ...filters,
          organizationId: { intReportPrefix: ILike(`%${s}%`) },
        };
      } else {
        whereCondition = [
          { ...baseWhere, ...filters, displayName: ILike(`%${search}%`) },
          { ...baseWhere, ...filters, email: ILike(`%${search}%`) },
          { ...baseWhere, ...filters, number: ILike(`%${search}%`) },
        ];
      }
    } else {
      whereCondition = { ...baseWhere, ...filters };
    }

    const findOptions: FindManyOptions<User> = {
      where: whereCondition,
      withDeleted: true,
      select: {
        id: true,
        createdAt: true,
        displayName: true,
        number: true,
        email: true,
        deletedAt: true,
        userReportPrefix: true,
        organizationId: { id: true, createdAt: true, intReportPrefix: true },
        loginHistory: true,
      },
      relations: {
        organizationId: true,
        lead: { leadDetails: true },
        loginHistory: true,
      },
      ...(!exportData &&
        page &&
        limit && {
          skip: (+page - 1) * +limit,
          take: +limit,
        }),
      order: {
        createdAt: 'DESC',
      },
    };

    const [users, totalCount] = await this.userRepository.findAndCount(findOptions);

    const response = users.map(user => {
      const webLogin = user.loginHistory.filter(x => x.loginFrom === ELoginFrom.WEB).length;
      const exeLogin = user.loginHistory.filter(x => x.loginFrom === ELoginFrom.EXE).length;
      const lastLogin = user.loginHistory?.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())?.[0]?.createdAt;

      return {
        installationId: user?.organizationId?.intReportPrefix,
        userId: user.userReportPrefix,
        displayName: user.displayName,
        isActive: user.deletedAt ? false : true,
        number: user.number,
        email: user.email,
        designation: user.lead?.leadDetails?.designation ?? null,
        totalWebLogin: webLogin,
        totalExeLogin: exeLogin,
        lastLoginAt: lastLogin ? moment(lastLogin).format('YYYY-MM-DD HH:mm:ss') : null,
      };
    });

    if (CommonUtils.toBoolean(exportData)) {
      const exportResponse = response.map(user => ({
        'Installation ID': user.installationId,
        'User ID': user.userId,
        'User Name': user.displayName,
        'Mail ID': user.email,
        Active: user.isActive ? 'Yes' : 'No',
        Designation: user.designation,
        'Number of Logins From Web': user.totalWebLogin,
        'Number of Logins From Exe': user.totalExeLogin,
        'Last Login': user.lastLoginAt,
      }));

      return await ExcelUtils.generateExcel(exportResponse, 'User Info', exportFileType || 'xlsx', res);
    }

    return { data: response, totalCount };
  }

  async getSubscription(getSubscriptionDto: GetSubscriptionDto, req: ExtendedRequest, res: Response) {
    const { limit, page, search, exportData, exportFileType, organizationName, phoneNumber, email, planName, fromDate, toDate } = getSubscriptionDto;
    const [organization]: [{ organizationId: number }[]] = await this.dataSource.query('CALL GetOrganizationByUserIds(?)', [req.userDetails.userId]);

    const baseWhere: FindOptionsWhere<OrganizationPlanHistory> = {
      organizationId: In(organization.map(c => c.organizationId)),
      plan: { planType: EPlanType.BASE_PLAN },
      endDate: MoreThanOrEqual(moment().format('YYYY-MM-DD')),
    };
    const condition: FindManyOptions<OrganizationPlanHistory> = {
      where: baseWhere,
      select: {
        id: true,
        createdAt: true,
        endDate: true,
        subReportPrefix: true,
        organizationId: true,
      },
      relations: {
        organization: { lead: true, company: true, users: true },
        plan: true,
      },
      order: { createdAt: 'DESC' },
    };

    let whereCondition: FindOptionsWhere<OrganizationPlanHistory> | FindOptionsWhere<OrganizationPlanHistory>[];

    if (search) {
      const s = search.toUpperCase();
      if (s.startsWith('SUB-')) {
        whereCondition = { subReportPrefix: ILike(`%${s}%`) };
      } else if (s.startsWith('INT-')) {
        whereCondition = { organization: { intReportPrefix: ILike(`%${s}%`) } };
      } else {
        whereCondition = [{ organization: { name: ILike(`%${search}%`) } }, { organization: { lead: { email: ILike(`%${search}%`) } } }];
      }
    } else {
      whereCondition = {};
    }

    if (planName) {
      if (Array.isArray(whereCondition)) {
        whereCondition = whereCondition.map(w => ({
          ...w,
          plan: {
            name: ILike(`%${planName}%`),
          },
        }));
      } else {
        whereCondition = {
          ...whereCondition,
          plan: {
            name: ILike(`%${planName}%`),
          },
        };
      }
    }

    if (fromDate && toDate) {
      const dateFilter = {
        createdAt: Between(moment.utc(fromDate).startOf('day').toDate(), moment.utc(toDate).endOf('day').toDate()),
      };
      if (Array.isArray(whereCondition)) {
        whereCondition = whereCondition.map(w => ({ ...w, ...dateFilter }));
      } else {
        whereCondition = { ...whereCondition, ...dateFilter };
      }
    }

    if (phoneNumber || email || organizationName) {
      if (Array.isArray(whereCondition)) {
        whereCondition = whereCondition.map(w => ({
          ...w,
          organization: {
            name: organizationName ? ILike(`%${organizationName}%`) : undefined,
            lead: {
              number: phoneNumber ? ILike(`%${phoneNumber}%`) : undefined,
              email: email ? ILike(`%${email}%`) : undefined,
            },
          },
        }));
      } else {
        whereCondition = {
          ...whereCondition,
          organization: {
            name: organizationName ? ILike(`%${organizationName}%`) : undefined,
            lead: {
              number: phoneNumber ? ILike(`%${phoneNumber}%`) : undefined,
              email: email ? ILike(`%${email}%`) : undefined,
            },
          },
        };
      }
    }

    condition.where = { ...condition.where, ...whereCondition };

    // Pagination
    if (!exportData && page && limit) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }

    // Fetch
    const [data, totalCount] = await this.organizationPlanHistoryRepository.findAndCount(condition);

    const response = [];

    data.forEach(item => {
      response.push({
        createdAt: moment(item.createdAt).format('YYYY-MM-DD'),
        installationId: item.organization.intReportPrefix,
        subscriptionId: item.subReportPrefix,
        organizationName: item.organization?.name,
        organizationCreatedAt: item.organization?.createdAt ? moment(item.organization.createdAt).format('YYYY-MM-DD') : null,
        leadEmail: item.organization?.lead?.email,
        leadPhone: item.organization?.lead?.number,
        planName: item.plan?.name,
        planType: item.plan?.planType,
        noOfBusiness: item.plan?.noOfBusiness,
        noOfBusinessUsed: item.organization.company.length,
        noOfUser: item.plan?.noOfUser,
        noOfUserUsed: item.organization?.users?.length ?? 0,
        noOfCredit: item.plan?.noOfCredit,
        planPendingDay: item?.endDate ? moment(item.endDate).diff(moment(), 'day') : 0,
      });
    });

    if (CommonUtils.toBoolean(exportData)) {
      const exportResponse = [];
      response.forEach(item => {
        exportResponse.push({
          'Subscription ID': item.subscriptionId,
          'Installation ID': item.installationId,
          'Actual Name': item.organizationName,
          'Actual Email': item.leadEmail,
          'Actual Phone': item.leadPhone,
          'Plan Name': item.planName,
          'Plan Type': item.planType,
          'No. of Companies Allowed': item.noOfBusiness,
          'No. of Companies Used': item.noOfBusinessUsed,
          'No. of Users Allowed': item.noOfUser,
          'No. of Users Used': item.noOfUserUsed,
          'Transaction Limit': item.noOfCredit,
          'Plan Price': item.amount,
          'Installation Date': item.organizationCreatedAt,
          'Days Remaining': item.planPendingDay,
        });
      });
      await ExcelUtils.generateExcel(exportResponse, 'Subscription', exportFileType || 'xlsx', res);
    } else {
      return { data: response, totalCount };
    }
  }
  async getUsageInfo(getUsageInfoDto: GetUsageInfoDto, req: ExtendedRequest, res: Response) {
    const {
      limit,
      page,
      search,
      exportData,
      exportFileType,
      fromDate: fromDateRaw,
      toDate: toDateRaw,
      displayName,
      isInActiveUsers: isInActiveUsersRaw,
      isPaidPlanOnly: isPaidPlanOnlyRaw,
    } = getUsageInfoDto;

    // keep the raw boolean the user passed
    const isInActiveUsers = CommonUtils.toBoolean(isInActiveUsersRaw);
    const doExport = CommonUtils.toBoolean(exportData);
    const isPaidPlanOnly = CommonUtils.toBoolean(isPaidPlanOnlyRaw);
    // dates (MySQL friendly)
    const fromDate = fromDateRaw ? moment.utc(fromDateRaw).startOf('day').format('YYYY-MM-DD HH:mm:ss') : null;
    const toDate = toDateRaw ? moment.utc(toDateRaw).endOf('day').format('YYYY-MM-DD HH:mm:ss') : null;
    const useDateRange = !!(fromDate && toDate);

    const THRESHOLD_DAYS = 30;
    const thresholdDate = moment.utc().subtract(THRESHOLD_DAYS, 'days').format('YYYY-MM-DD HH:mm:ss');
    // For the fallback inactivity (no date range provided), cutoff = thresholdDate
    // For range-based inactivity check we use activityCountInRange = 0 (no additional cutoff param needed)
    const cutoffDate = useDateRange ? fromDate : thresholdDate;

    // get organization ids
    const [organizationRows]: [{ organizationId: number }[]] = await this.dataSource.query('CALL GetOrganizationByUserIds(?)', [req.userDetails.userId]);
    const orgIds = organizationRows.map(r => r.organizationId);
    if (!orgIds.length) return { data: [], totalCount: 0 };

    // base WHERE for users
    const orgPlaceholders = orgIds.map(() => '?').join(',');
    const baseWhereParts: string[] = [`u.organizationId IN (${orgPlaceholders})`];
    const baseParams: any[] = [...orgIds];

    if (displayName) {
      baseWhereParts.push('u.displayName LIKE ?');
      baseParams.push(`%${displayName}%`);
    }

    if (isPaidPlanOnly) {
      baseWhereParts.push(`
    EXISTS (
      SELECT 1
      FROM organization_plan_history oph
      JOIN plans p ON p.id = oph.planId
      WHERE oph.organizationId = u.organizationId
        AND oph.deletedAt IS NULL
        AND p.deletedAt IS NULL
        AND IFNULL(p.amount, 0) > 0
    )
  `);
    }

    // search handling
    const searchParams: any[] = [];
    if (search) {
      const s = String(search);
      if (s.toUpperCase().startsWith('USR-')) {
        baseWhereParts.push('u.userReportPrefix LIKE ?');
        searchParams.push(`%${s.toUpperCase()}%`);
      } else if (s.toUpperCase().startsWith('INT-')) {
        baseWhereParts.push('org.intReportPrefix LIKE ?');
        searchParams.push(`%${s.toUpperCase()}%`);
      } else {
        baseWhereParts.push('(u.displayName LIKE ? OR u.email LIKE ? OR u.number LIKE ?)');
        searchParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }
    }

    // exclude user types
    const excludeUserTypes = ['AGENT', 'SUPER_ADMIN'];
    const excludePlaceholders = excludeUserTypes.map(() => '?').join(',');
    const excludeParams = [...excludeUserTypes];

    // helper to append optional date clause (pushes date params in the same order)
    const dateParams: any[] = [];
    const addDateClause = (colName: string) => {
      if (!useDateRange) return '';
      dateParams.push(fromDate, toDate);
      return ` AND ${colName} BETWEEN ? AND ?`;
    };

    // paging (skip when exporting)
    const pageLimit = doExport ? null : limit ? +limit : 50;
    const pageOffset = doExport ? null : page && limit ? (+page - 1) * +limit : 0;
    const limitOffsetClause = pageLimit !== null ? `LIMIT ${pageLimit} OFFSET ${pageOffset}` : '';

    // users base WHERE (for users_base CTE)
    const usersBaseWhere = `${baseWhereParts.join(' AND ')} AND (ut.name IS NULL OR ut.name NOT IN (${excludePlaceholders}))`;
    const usersBaseParams = [...baseParams, ...searchParams, ...excludeParams];

    // === innerSelectSql: aggregates per user (when useDateRange true subqueries count only inside range) ===
    const innerSelectSql = `
WITH users_base AS (
  SELECT
    u.id,
    u.displayName,
    u.email,
    u.number,
    u.userReportPrefix,
    u.createdAt AS user_createdAt,
    u.updatedAt AS user_updatedAt,
    u.deletedAt AS user_deletedAt,
    org.intReportPrefix AS installationId
  FROM users u
  LEFT JOIN user_types ut ON ut.id = u.userTypeId
  LEFT JOIN organizations org ON org.id = u.organizationId
  WHERE ${usersBaseWhere}
)

SELECT
  ub.id,
  ub.displayName,
  ub.email,
  ub.number,
  ub.userReportPrefix,
  ub.installationId,
  ub.user_createdAt,
  ub.user_updatedAt,
  ub.user_deletedAt,

  -- Sales counters
  COALESCE(sale_from_bulk.cnt, 0) AS totalSalesFromExcel,
  COALESCE(sale_from_ocr.cnt, 0) AS totalSalesFromOCR,
  COALESCE(sale_file_upload.pdf_cnt, 0) AS totalSaleUploadPdf,
  COALESCE(bulk.sale_bulk_cnt, 0)   AS totalSaleUploadExcel,

  -- Expense counters
  COALESCE(exp_from_bulk.cnt, 0) AS totalExpensesFromExcel,
  COALESCE(exp_from_ocr.cnt, 0) AS totalExpensesFromOCR,
  COALESCE(exp_file_upload.pdf_cnt, 0) AS totalExpenseUploadPdf,
  COALESCE(bulk.expense_bulk_cnt, 0)   AS totalExpenseUploadExcel,

  -- Bank counters
  COALESCE(bank_files.pdf_cnt, 0) AS bankPdfUploads,
  COALESCE(bank_files.xls_cnt, 0) AS bankXlsUploads,
  COALESCE(bank_txn_from_pdf.cnt, 0) AS totalTransactionsFromOCR,
  COALESCE(bank_txn_from_xls.cnt, 0) AS totalTransactionsFromExcel,

  -- Login (for display only)
  COALESCE(login_agg.max_login, NULL) AS lastLogin,
  COALESCE(login_agg.web_count, 0) AS totalWebLogin,
  COALESCE(login_agg.exe_count, 0) AS totalExeLogin,

  -- Sum of counts inside the provided date range (if provided)
  (
    COALESCE(sale_from_bulk.cnt,0) +
    COALESCE(sale_from_ocr.cnt,0) +
    COALESCE(exp_from_bulk.cnt,0) +
    COALESCE(exp_from_ocr.cnt,0) +
    COALESCE(bulk.sale_bulk_cnt,0) +
    COALESCE(bulk.expense_bulk_cnt,0) +
    COALESCE(sale_file_upload.pdf_cnt,0) +
    COALESCE(exp_file_upload.pdf_cnt,0) +
    COALESCE(bank_files.pdf_cnt,0) +
    COALESCE(bank_files.xls_cnt,0) +
    COALESCE(bank_txn_from_pdf.cnt,0) +
    COALESCE(bank_txn_from_xls.cnt,0)
  ) AS activityCountInRange,

  -- lastActivity: greatest across relevant sources (EXCLUDES user.createdAt, user.updatedAt and login history)
  NULLIF(GREATEST(
    IFNULL(last_sale.last_at, '1970-01-01 00:00:00'),
    IFNULL(last_exp.last_at, '1970-01-01 00:00:00'),
    IFNULL(bulk.last_at, '1970-01-01 00:00:00'),
    IFNULL(bank_files.last_at, '1970-01-01 00:00:00'),
    IFNULL(bank_txn_from_pdf.last_at, '1970-01-01 00:00:00'),
    IFNULL(bank_txn_from_xls.last_at, '1970-01-01 00:00:00'),
    IFNULL(last_sale_file.last_at, '1970-01-01 00:00:00'),
    IFNULL(last_exp_file.last_at, '1970-01-01 00:00:00')
  ), '1970-01-01 00:00:00') AS lastActivity

FROM users_base ub

-- 1) sales created by user linked to bulk (moduleType=2 SALES)
LEFT JOIN (
  SELECT s.createdBy AS user_id, COUNT(*) AS cnt
  FROM sale s
  JOIN bulk_file_upload b ON s.bulkFileId = b.id AND b.moduleType = 2
  WHERE s.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('s.createdAt')}
  GROUP BY s.createdBy
) sale_from_bulk ON sale_from_bulk.user_id = ub.id

-- 2) sales from OCR (sale.saleFileUploadId IS NOT NULL)
LEFT JOIN (
  SELECT s.createdBy AS user_id, COUNT(*) AS cnt
  FROM sale s
  WHERE s.saleFileUploadId IS NOT NULL
    AND s.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('s.createdAt')}
  GROUP BY s.createdBy
) sale_from_ocr ON sale_from_ocr.user_id = ub.id

-- 3) sale_file_upload (uploader counts)
LEFT JOIN (
  SELECT sf.createdBy AS user_id,
         SUM(CASE WHEN LOWER(sf.fileType) = 'pdf' THEN 1 ELSE 0 END) AS pdf_cnt,
         SUM(CASE WHEN LOWER(sf.fileType) = 'xls' THEN 1 ELSE 0 END) AS xls_cnt,
         MAX(sf.createdAt) AS last_at
  FROM sale_file_upload sf
  WHERE sf.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('sf.createdAt')}
  GROUP BY sf.createdBy
) sale_file_upload ON sale_file_upload.user_id = ub.id

-- 4) expenses linked to bulk (moduleType=1 EXPENSE)
LEFT JOIN (
  SELECT e.createdBy AS user_id, COUNT(*) AS cnt
  FROM expenses e
  JOIN bulk_file_upload b ON e.bulkFileId = b.id AND b.moduleType = 1
  WHERE e.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('e.createdAt')}
  GROUP BY e.createdBy
) exp_from_bulk ON exp_from_bulk.user_id = ub.id

-- 5) expenses from OCR (expense.expenseFileUploadId IS NOT NULL)
LEFT JOIN (
  SELECT e.createdBy AS user_id, COUNT(*) AS cnt
  FROM expenses e
  WHERE e.expenseFileUploadId IS NOT NULL
    AND e.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('e.createdAt')}
  GROUP BY e.createdBy
) exp_from_ocr ON exp_from_ocr.user_id = ub.id

-- 6) expense_file_upload (uploader counts)
LEFT JOIN (
  SELECT ef.createdBy AS user_id,
         SUM(CASE WHEN LOWER(ef.fileType) = 'pdf' THEN 1 ELSE 0 END) AS pdf_cnt,
         SUM(CASE WHEN LOWER(ef.fileType) = 'xls' THEN 1 ELSE 0 END) AS xls_cnt,
         MAX(ef.createdAt) AS last_at
  FROM expense_file_upload ef
  WHERE ef.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('ef.createdAt')}
  GROUP BY ef.createdBy
) exp_file_upload ON exp_file_upload.user_id = ub.id

-- 7) bulk uploads grouped by uploader (sale vs expense)
LEFT JOIN (
  SELECT b.createdBy AS user_id,
         SUM(CASE WHEN b.moduleType = 2 THEN 1 ELSE 0 END) AS sale_bulk_cnt,
         SUM(CASE WHEN b.moduleType = 1 THEN 1 ELSE 0 END) AS expense_bulk_cnt,
         MAX(b.createdAt) AS last_at
  FROM bulk_file_upload b
  WHERE b.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('b.createdAt')}
  GROUP BY b.createdBy
) bulk ON bulk.user_id = ub.id

-- 8) bank file uploads
LEFT JOIN (
  SELECT bf.createdBy AS user_id,
         SUM(CASE WHEN LOWER(bf.fileType) = 'pdf' THEN 1 ELSE 0 END) AS pdf_cnt,
         SUM(CASE WHEN LOWER(bf.fileType) = 'xls' THEN 1 ELSE 0 END) AS xls_cnt,
         MAX(bf.createdAt) AS last_at
  FROM bank_file_uploads bf
  WHERE bf.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('bf.createdAt')}
  GROUP BY bf.createdBy
) bank_files ON bank_files.user_id = ub.id

-- 9) bank transactions linked to pdf bank files
LEFT JOIN (
  SELECT t.createdBy AS user_id, COUNT(*) AS cnt, MAX(t.createdAt) AS last_at
  FROM bank_transactions t
  JOIN bank_file_uploads bf ON t.bankFileId = bf.id AND LOWER(bf.fileType) = 'pdf'
  WHERE t.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('t.createdAt')}
  GROUP BY t.createdBy
) bank_txn_from_pdf ON bank_txn_from_pdf.user_id = ub.id

-- 10) bank transactions linked to xls bank files
LEFT JOIN (
  SELECT t.createdBy AS user_id, COUNT(*) AS cnt, MAX(t.createdAt) AS last_at
  FROM bank_transactions t
  JOIN bank_file_uploads bf ON t.bankFileId = bf.id AND LOWER(bf.fileType) = 'xls'
  WHERE t.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('t.createdAt')}
  GROUP BY t.createdBy
) bank_txn_from_xls ON bank_txn_from_xls.user_id = ub.id

-- 11) login aggregates (kept for display ONLY; NOT used for activity or lastActivity)
LEFT JOIN (
  SELECT l.createdBy AS user_id, MAX(l.createdAt) AS max_login,
         SUM(CASE WHEN l.loginFrom = 'WEB' THEN 1 ELSE 0 END) AS web_count,
         SUM(CASE WHEN l.loginFrom = 'EXE' THEN 1 ELSE 0 END) AS exe_count
  FROM login_history l
  WHERE l.createdBy IN (SELECT id FROM users_base)
  GROUP BY l.createdBy
) login_agg ON login_agg.user_id = ub.id

-- 12) last activity per source (max createdAt)
LEFT JOIN (
  SELECT s.createdBy AS user_id, MAX(s.createdAt) AS last_at
  FROM sale s
  WHERE s.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('s.createdAt')}
  GROUP BY s.createdBy
) last_sale ON last_sale.user_id = ub.id

LEFT JOIN (
  SELECT e.createdBy AS user_id, MAX(e.createdAt) AS last_at
  FROM expenses e
  WHERE e.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('e.createdAt')}
  GROUP BY e.createdBy
) last_exp ON last_exp.user_id = ub.id

LEFT JOIN (
  SELECT sf.createdBy AS user_id, MAX(sf.createdAt) AS last_at
  FROM sale_file_upload sf
  WHERE sf.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('sf.createdAt')}
  GROUP BY sf.createdBy
) last_sale_file ON last_sale_file.user_id = ub.id

LEFT JOIN (
  SELECT ef.createdBy AS user_id, MAX(ef.createdAt) AS last_at
  FROM expense_file_upload ef
  WHERE ef.createdBy IN (SELECT id FROM users_base)
  ${addDateClause('ef.createdAt')}
  GROUP BY ef.createdBy
) last_exp_file ON last_exp_file.user_id = ub.id
`; // end innerSelectSql

    // === Outer: apply inactive filter (if requested) and pagination/ordering ===
    // If isInActiveUsers && useDateRange => pick users with activityCountInRange = 0
    // Else if isInActiveUsers && !useDateRange => pick users with lastActivity < cutoffDate (threshold)
    const outerWhereCondition = isInActiveUsers
      ? useDateRange
        ? 'AND (sub.activityCountInRange IS NULL OR sub.activityCountInRange = 0)'
        : 'AND (sub.lastActivity IS NULL OR sub.lastActivity < ?)'
      : '';

    const outerSelectSql = `
SELECT *
FROM (
  ${innerSelectSql}
) sub
WHERE 1=1
${outerWhereCondition}
${isInActiveUsers ? 'ORDER BY sub.lastActivity ASC' : 'ORDER BY sub.lastActivity DESC'}
${limitOffsetClause}
`;

    // --- Count SQL: total number after inactive filter (no limit)
    const countSql = `
SELECT COUNT(*) AS total
FROM (
  ${innerSelectSql}
) sub
WHERE 1=1
${outerWhereCondition}
`;

    // Final params: usersBaseParams then dateParams
    const mainParams: any[] = [...usersBaseParams, ...dateParams];
    const countParams: any[] = [...usersBaseParams, ...dateParams];

    if (isInActiveUsers && !useDateRange) {
      mainParams.push(cutoffDate);
      countParams.push(cutoffDate);
    }

    // Execute queries
    const [rows, countRows] = await Promise.all([this.dataSource.query(outerSelectSql, mainParams), this.dataSource.query(countSql, countParams)]);

    const totalCount = parseInt(countRows?.[0]?.total ?? '0', 10);

    // map rows to response
    const mapped = (rows || []).map((r: any) => {
      const loginMax = r.lastLogin ?? null;
      // defensive: if DB for any reason returns sentinel string, treat as null
      const lastActivityRaw = r.lastActivity === '1970-01-01 00:00:00' ? null : r.lastActivity;
      const lastActivity = lastActivityRaw ?? null;

      return {
        installationId: r.installationId,
        userId: r.userReportPrefix,
        displayName: r.displayName,
        isActive: r.user_deletedAt ? false : true,
        number: r.number,
        email: r.email,
        totalWebLogin: Number(r.totalWebLogin || 0),
        totalExeLogin: Number(r.totalExeLogin || 0),
        lastLoginAt: loginMax ? moment.utc(loginMax).format('YYYY-MM-DD HH:mm:ss') : null,
        lastActivityAt: lastActivity ? moment.utc(lastActivity).format('YYYY-MM-DD HH:mm:ss') : null,

        // Sales
        totalSaleUploadExcel: Number(r.totalSaleUploadExcel || 0),
        totalSaleUploadPdf: Number(r.totalSaleUploadPdf || 0),
        totalSalesFromExcel: Number(r.totalSalesFromExcel || 0),
        totalSalesFromOCR: Number(r.totalSalesFromOCR || 0),

        // Expenses
        totalExpenseUploadExcel: Number(r.totalExpenseUploadExcel || 0),
        totalExpenseUploadPdf: Number(r.totalExpenseUploadPdf || 0),
        totalExpensesFromExcel: Number(r.totalExpensesFromExcel || 0),
        totalExpensesFromOCR: Number(r.totalExpensesFromOCR || 0),

        // Bank
        bankPdfUploads: Number(r.bankPdfUploads || 0),
        bankXlsUploads: Number(r.bankXlsUploads || 0),
        totalTransactionsFromOCR: Number(r.totalTransactionsFromOCR || 0),
        totalTransactionsFromExcel: Number(r.totalTransactionsFromExcel || 0),

        // helper (for debugging)
        activityCountInRange: Number(r.activityCountInRange || 0),
      };
    });

    // export if requested
    if (doExport) {
      const exportResponse = mapped.map(u => ({
        'Installation ID': u.installationId,
        'User ID': u.userId,
        'User Name': u.displayName,
        'Mail ID': u.email,
        Active: u.isActive ? 'Yes' : 'No',
        'Last Login': u.lastLoginAt,
        'Last Activity': u.lastActivityAt,
        'Activity Count In Range': u.activityCountInRange,
        'Total Sale Uploads (Excel - bulk)': u.totalSaleUploadExcel,
        'Total Sale Uploads (PDF - sale_file_upload)': u.totalSaleUploadPdf,
        'Total Sales From Excel (linked to bulk)': u.totalSalesFromExcel,
        'Total Sales From OCR': u.totalSalesFromOCR,
        'Total Expense Uploads (Excel - bulk)': u.totalExpenseUploadExcel,
        'Total Expense Uploads (PDF - expense_file_upload)': u.totalExpenseUploadPdf,
        'Total Expenses From Excel (linked to bulk)': u.totalExpensesFromExcel,
        'Total Expenses From OCR': u.totalExpensesFromOCR,
        'Bank PDFs Uploaded': u.bankPdfUploads,
        'Bank XLS Uploaded': u.bankXlsUploads,
        'Bank Transactions From OCR (PDF)': u.totalTransactionsFromOCR,
        'Bank Transactions From Excel (XLS)': u.totalTransactionsFromExcel,
      }));
      return await ExcelUtils.generateExcel(exportResponse, 'Usage Info', exportFileType || 'xlsx', res);
    }

    return { data: mapped, totalCount };
  }
}

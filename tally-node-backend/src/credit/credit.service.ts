import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CompanyCreditTransaction } from 'src/entities/companyCreditTransaction.entity';
import { DataSource, FindManyOptions, Repository } from 'typeorm';
import { ListCompanyTransactionDto } from './dto/list-company-transaction.dto';
import { ManageCreditDto } from './dto/manage-credit.dto';
import { OrganizationCreditTransaction } from 'src/entities/organizationCreditTransaction.entity';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { Company } from 'src/entities/company.entity';
import { ETransactionType } from 'src/common/utilities/db.utils';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { ManageOrgCreditDto } from './dto/manage-org-credit.dto';
import { CreditHistoryDto } from './dto/credit-history.dto';
import { ManageOrgBusinessDto } from './dto/manage-org-business.gto';

@Injectable()
export class CreditService {
  constructor(
    private dataSource: DataSource,

    @InjectRepository(Company)
    private readonly CompanyRepository: Repository<Company>,

    @InjectRepository(OrganizationPlanBalance)
    private readonly organizationPlanBalanceRepository: Repository<OrganizationPlanBalance>,

    @InjectRepository(CompanyCreditTransaction)
    private readonly companyCreditTransactionRepository: Repository<CompanyCreditTransaction>,

    @InjectRepository(OrganizationCreditTransaction)
    private readonly organizationCreditTransactionRepository: Repository<OrganizationCreditTransaction>,
  ) {}

  async manageCredit(manageCreditDto: ManageCreditDto, req: any) {
    try {
      const { companyId, assignUnlimited, creditAssign, creditReturned } = manageCreditDto;
      const organizationId = req.userDetails.organizationId;

      if (assignUnlimited) {
        //Assign Unlimited Credits

        return await this.assignUnlimited(companyId, organizationId, req);
      } else if (creditAssign) {
        //Assign Credits

        return await this.assignCredits(companyId, organizationId, creditAssign, req);
      } else if (creditReturned) {
        //Return Credits

        return await this.returnCredit(companyId, organizationId, creditReturned, req);
      }

      //Error
      throw new NotFoundException(responseMessage.invalidField('Action to perform'));
    } catch (error) {
      throw error;
    }
  }

  async getAvailableCredit(req: any, companyId: number) {
    try {
      return this.getBalance(req, companyId);
    } catch (error) {
      throw error;
    }
  }

  async findAllCompanyTransaction(listCompanyTransactionDto: ListCompanyTransactionDto) {
    try {
      const { companyId, page, limit, sortBy, sortOrder } = listCompanyTransactionDto;

      if (!companyId) throw new NotFoundException(responseMessage.notFoundMessage('Company'));

      const condition: any = { cache: false, where: { company: { id: +companyId } } };

      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }
      if (sortBy && sortOrder) {
        const sortableColumns = ['creditValue', 'closingCredit', 'transactionType', 'createdAt'];
        if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
        condition.order = { [sortBy]: sortOrder };
      }
      const [data, totalCount] = await this.companyCreditTransactionRepository.findAndCount(condition);

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async assignUnlimited(companyId: number, organizationId: number, req: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    const userIpAddress = CommonUtils.getIpFromReq(req);
    try {
      const companyCredits = await this.CompanyRepository.findOne({ where: { id: companyId } });
      const organizationCredits = await this.organizationPlanBalanceRepository.findOne({ where: { organization: { id: organizationId } } });

      const credit = +companyCredits.creditsAvailable;
      organizationCredits.creditBalance += credit;
      companyCredits.creditsAvailable = null;

      companyCredits.updatedBy = req.userDetails.userId;
      companyCredits.updatedByIp = userIpAddress;
      organizationCredits.updatedBy = req.userDetails.userId;
      organizationCredits.updatedByIp = userIpAddress;

      try {
        await queryRunner.startTransaction();

        await queryRunner.manager.save(Company, companyCredits);
        await queryRunner.manager.save(OrganizationPlanBalance, organizationCredits);

        const newCompanyCreditTransaction = new CompanyCreditTransaction();
        newCompanyCreditTransaction.transactionType = ETransactionType.CREDIT;
        newCompanyCreditTransaction.closingCredit = +companyCredits.creditsAvailable;
        newCompanyCreditTransaction.createdBy = req.userDetails.userId;
        newCompanyCreditTransaction.createdByIp = userIpAddress;
        newCompanyCreditTransaction.company = companyCredits;
        await queryRunner.manager.save(CompanyCreditTransaction, newCompanyCreditTransaction);

        const newOrganizationCreditTransaction = new OrganizationCreditTransaction();
        newOrganizationCreditTransaction.creditValue = credit;
        newOrganizationCreditTransaction.transactionType = ETransactionType.DEBIT;
        newOrganizationCreditTransaction.closingCredit = organizationCredits.creditBalance;
        newOrganizationCreditTransaction.createdBy = req.userDetails.userId;
        newOrganizationCreditTransaction.createdByIp = userIpAddress;
        newOrganizationCreditTransaction.organizationPlanBalance = organizationCredits;
        await queryRunner.manager.save(OrganizationCreditTransaction, newOrganizationCreditTransaction);

        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      }

      return responseMessage.assignMessage('Credits');
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async assignCredits(companyId: number, organizationId: number, creditAssign: number, req: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    const userIpAddress = CommonUtils.getIpFromReq(req);
    try {
      const organizationCredits = await this.organizationPlanBalanceRepository.findOne({ where: { organization: { id: organizationId } } });
      if (organizationCredits.creditBalance < creditAssign) throw new ConflictException(responseMessage.sufficientBalance());

      const companyCredits = await this.CompanyRepository.findOne({ where: { id: companyId } });

      companyCredits.creditsAvailable += creditAssign;
      organizationCredits.creditBalance -= creditAssign;

      companyCredits.updatedBy = req.userDetails.userId;
      companyCredits.updatedByIp = userIpAddress;
      organizationCredits.updatedBy = req.userDetails.userId;
      organizationCredits.updatedByIp = userIpAddress;

      try {
        await queryRunner.startTransaction();

        await queryRunner.manager.save(Company, companyCredits);
        await queryRunner.manager.save(OrganizationPlanBalance, organizationCredits);

        const newCompanyCreditTransaction = new CompanyCreditTransaction();
        newCompanyCreditTransaction.transactionType = ETransactionType.CREDIT;
        newCompanyCreditTransaction.creditValue = +creditAssign;
        newCompanyCreditTransaction.closingCredit = +companyCredits.creditsAvailable;
        newCompanyCreditTransaction.createdBy = req.userDetails.userId;
        newCompanyCreditTransaction.createdByIp = userIpAddress;
        newCompanyCreditTransaction.company = companyCredits;
        await queryRunner.manager.save(CompanyCreditTransaction, newCompanyCreditTransaction);

        const newOrganizationCreditTransaction = new OrganizationCreditTransaction();
        newOrganizationCreditTransaction.creditValue = creditAssign;
        newOrganizationCreditTransaction.transactionType = ETransactionType.DEBIT;
        newOrganizationCreditTransaction.closingCredit = organizationCredits.creditBalance;
        newOrganizationCreditTransaction.createdBy = req.userDetails.userId;
        newOrganizationCreditTransaction.createdByIp = userIpAddress;
        newOrganizationCreditTransaction.organizationPlanBalance = organizationCredits;
        await queryRunner.manager.save(OrganizationCreditTransaction, newOrganizationCreditTransaction);

        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      }
      return responseMessage.assignMessage('Credits');
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async deductCredit(companyId: number, organizationId: number, creditReturned: number, req: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      const updatedByIp = CommonUtils.getIpFromReq(req);

      const companyCredits = await this.CompanyRepository.findOne({ where: { id: companyId } });
      if (companyCredits.creditsAvailable) {
        if (companyCredits.creditsAvailable < creditReturned) throw new ConflictException(responseMessage.sufficientBalance());

        try {
          await queryRunner.startTransaction();

          companyCredits.creditsAvailable -= creditReturned;
          companyCredits.updatedBy = req.userDetails.userId;
          companyCredits.updatedByIp = updatedByIp;
          await queryRunner.manager.save(Company, companyCredits);

          const newCompanyCreditTransaction = new CompanyCreditTransaction();
          newCompanyCreditTransaction.transactionType = ETransactionType.DEBIT;
          newCompanyCreditTransaction.creditValue = +creditReturned;
          newCompanyCreditTransaction.closingCredit = +companyCredits.creditsAvailable;
          newCompanyCreditTransaction.createdBy = req.userDetails.userId;
          newCompanyCreditTransaction.createdByIp = updatedByIp;
          newCompanyCreditTransaction.company = companyCredits;
          await queryRunner.manager.save(CompanyCreditTransaction, newCompanyCreditTransaction);
          await queryRunner.commitTransaction();
        } catch (error) {
          await queryRunner.rollbackTransaction();
          throw error;
        }
      } else {
        const organizationCredits = await this.organizationPlanBalanceRepository.findOne({ where: { organization: { id: organizationId } } });
        if (!organizationCredits) throw new NotFoundException(responseMessage.notFoundMessage('Credits'));
        if (organizationCredits.creditBalance < creditReturned) throw new ConflictException(responseMessage.sufficientBalance());

        try {
          await queryRunner.startTransaction();
          organizationCredits.creditBalance -= creditReturned;
          organizationCredits.updatedBy = req.userDetails.userId;
          organizationCredits.updatedByIp = updatedByIp;
          await queryRunner.manager.save(OrganizationPlanBalance, organizationCredits);

          const newOrganizationCreditTransaction = new OrganizationCreditTransaction();
          newOrganizationCreditTransaction.creditValue = creditReturned;
          newOrganizationCreditTransaction.transactionType = ETransactionType.DEBIT;
          newOrganizationCreditTransaction.closingCredit = organizationCredits.creditBalance;
          newOrganizationCreditTransaction.createdBy = req.userDetails.userId;
          newOrganizationCreditTransaction.createdByIp = updatedByIp;
          newOrganizationCreditTransaction.organizationPlanBalance = organizationCredits;
          await queryRunner.manager.save(OrganizationCreditTransaction, newOrganizationCreditTransaction);
          await queryRunner.commitTransaction();
        } catch (error) {
          await queryRunner.rollbackTransaction();
          throw error;
        }
      }

      return responseMessage.returnMessage('Credits');
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async returnCredit(companyId: number, organizationId: number, creditReturned: number, req: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    const userIpAddress = CommonUtils.getIpFromReq(req);
    try {
      const companyCredits = await this.CompanyRepository.findOne({ where: { id: companyId } });
      if (!companyCredits.creditsAvailable) throw new ConflictException(responseMessage.unlimitedCredits());
      if (companyCredits.creditsAvailable < creditReturned) throw new ConflictException(responseMessage.sufficientBalance());

      const organizationCredits = await this.organizationPlanBalanceRepository.findOne({ where: { organization: { id: organizationId } } });

      companyCredits.creditsAvailable -= creditReturned;
      organizationCredits.creditBalance += creditReturned;

      companyCredits.updatedBy = req.userDetails.userId;
      companyCredits.updatedByIp = userIpAddress;
      organizationCredits.updatedBy = req.userDetails.userId;
      organizationCredits.updatedByIp = userIpAddress;

      try {
        await queryRunner.startTransaction();
        await queryRunner.manager.save(Company, companyCredits);
        await queryRunner.manager.save(OrganizationPlanBalance, organizationCredits);

        const newCompanyCreditTransaction = new CompanyCreditTransaction();
        newCompanyCreditTransaction.transactionType = ETransactionType.DEBIT;
        newCompanyCreditTransaction.creditValue = +creditReturned;
        newCompanyCreditTransaction.closingCredit = +companyCredits.creditsAvailable;
        newCompanyCreditTransaction.createdBy = req.userDetails.userId;
        newCompanyCreditTransaction.createdByIp = userIpAddress;
        newCompanyCreditTransaction.company = companyCredits;
        await queryRunner.manager.save(CompanyCreditTransaction, newCompanyCreditTransaction);

        const newOrganizationCreditTransaction = new OrganizationCreditTransaction();
        newOrganizationCreditTransaction.creditValue = creditReturned;
        newOrganizationCreditTransaction.transactionType = ETransactionType.CREDIT;
        newOrganizationCreditTransaction.closingCredit = organizationCredits.creditBalance;
        newOrganizationCreditTransaction.createdBy = req.userDetails.userId;
        newOrganizationCreditTransaction.createdByIp = userIpAddress;
        newOrganizationCreditTransaction.organizationPlanBalance = organizationCredits;
        await queryRunner.manager.save(OrganizationCreditTransaction, newOrganizationCreditTransaction);

        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      }
      return responseMessage.returnMessage('Credits');
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getBalance(req: any, companyId: number) {
    try {
      if (companyId) {
        const companyCredits = await this.CompanyRepository.findOne({ where: { id: companyId } });
        if (companyCredits.creditsAvailable) return companyCredits.creditsAvailable;
      }
      const organizationCredits = await this.organizationPlanBalanceRepository.findOne({ where: { organization: { id: req.userDetails.organizationId } } });
      if (!organizationCredits) throw new NotFoundException(responseMessage.notFoundMessage('Credits'));
      return organizationCredits.creditBalance;
    } catch (error) {
      throw error;
    }
  }

  async getOrganizationBalance(organizationId: number) {
    try {
      const organizationCredits = await this.organizationPlanBalanceRepository.findOne({ where: { organization: { id: organizationId } } });
      if (!organizationCredits) throw new NotFoundException(responseMessage.notFoundMessage('Credits'));
      return organizationCredits.creditBalance;
    } catch (error) {
      throw error;
    }
  }

  async manageOrgCredit(manageOrgCreditDto: ManageOrgCreditDto, req: any) {
    const { orgId, isAssign, creditBalance } = manageOrgCreditDto;
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    const organizationPlanBalance = await this.organizationPlanBalanceRepository.findOne({
      where: { organization: { id: orgId } },
    });

    const newTransaction = new OrganizationCreditTransaction();
    newTransaction.createdBy = req.userDetails.userId;
    newTransaction.createdByIp = CommonUtils.getIpFromReq(req);
    newTransaction.organizationPlanBalance = organizationPlanBalance;

    if (isAssign) {
      organizationPlanBalance.creditBalance = organizationPlanBalance.creditBalance + creditBalance;
      newTransaction.creditValue = creditBalance;
      newTransaction.transactionType = ETransactionType.CREDIT;
      newTransaction.closingCredit = organizationPlanBalance.creditBalance;
    } else {
      if (organizationPlanBalance.creditBalance < creditBalance) {
        organizationPlanBalance.creditBalance = 0;
        newTransaction.creditValue = organizationPlanBalance.creditBalance;
        newTransaction.transactionType = ETransactionType.DEBIT;
        newTransaction.closingCredit = 0;
      } else {
        organizationPlanBalance.creditBalance = organizationPlanBalance.creditBalance - creditBalance;
        newTransaction.creditValue = creditBalance;
        newTransaction.transactionType = ETransactionType.DEBIT;
        newTransaction.closingCredit = organizationPlanBalance.creditBalance;
      }
    }

    organizationPlanBalance.updatedBy = req.userDetails.userId;
    organizationPlanBalance.updatedByIp = CommonUtils.getIpFromReq(req);

    try {
      await queryRunner.startTransaction();

      await Promise.all([queryRunner.manager.save(OrganizationCreditTransaction, newTransaction), queryRunner.manager.save(OrganizationPlanBalance, organizationPlanBalance)]);

      await queryRunner.commitTransaction();

      return;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async orgCreditHistory(creditHistoryDto: CreditHistoryDto) {
    try {
      const { page, limit, organizationPlanId } = creditHistoryDto;

      const condition: FindManyOptions<OrganizationCreditTransaction> = {
        cache: false,
        where: { organizationPlanBalance: { id: organizationPlanId } },
        relations: { createdByUser: true },
        select: { createdByUser: { displayName: true } },
      };

      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }

      const [data, totalCount] = await this.organizationCreditTransactionRepository.findAndCount(condition);

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async manageOrgBusiness(manageOrgBusinessDto: ManageOrgBusinessDto, req: any) {
    const { orgId, noOfUser, noOfBusiness } = manageOrgBusinessDto;
    try {
      const organizationPlanBalance = await this.organizationPlanBalanceRepository.findOne({
        where: { organization: { id: orgId } },
      });

      organizationPlanBalance.noOfUser = noOfUser;
      organizationPlanBalance.noOfBusiness = noOfBusiness;

      await this.organizationPlanBalanceRepository.save(organizationPlanBalance);
    } catch (error) {
      throw error;
    }
  }

  async getOrgBusiness(organizationId: number, req: any) {
    try {
      const organizationPlanBalance = await this.organizationPlanBalanceRepository.findOne({
        where: { organization: { id: organizationId } },
        select: { id: true, noOfBusiness: true, noOfUser: true },
      });

      return { organizationPlanBalance };
    } catch (error) {
      throw error;
    }
  }
}

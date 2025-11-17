import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Organization } from 'src/entities/organization.entity';
import { DataSource, MoreThanOrEqual, Repository } from 'typeorm';
import { Plan } from 'src/entities/plan.entity';
import { EPlanType, EReportPadStart, EReportSequencePrefixType, EReportSeries, ETransactionType } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { ChangePlanDto } from './dto/change-plan.dto';
import moment from 'moment';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { OrganizationCreditTransaction } from 'src/entities/organizationCreditTransaction.entity';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { ReportSequencePrefixesService } from 'src/report-sequence-prefixes/report-sequence-prefixes.service';

@Injectable()
export class OrganizationService {
  @Inject(ReportSequencePrefixesService) reportSequencePrefixService: ReportSequencePrefixesService;

  @InjectRepository(Organization)
  organizationRepository: Repository<Organization>;

  @InjectRepository(OrganizationPlanHistory)
  organizationPlanHistoryRepository: Repository<OrganizationPlanHistory>;

  @InjectRepository(OrganizationPlanBalance)
  organizationPlanBalanceRepository: Repository<OrganizationPlanBalance>;

  @InjectRepository(Plan)
  planRepository: Repository<Plan>;

  @Inject(DataSource) dataSource: DataSource;

  async update(id: number, updateData: UpdateLeadDto) {
    const { leadEmail, leadName, leadPhone, crmLink, gst } = updateData;
    const organization = await this.organizationRepository.findOne({ where: { id } });
    if (!organization) {
      throw new NotFoundException(responseMessage.notFoundMessage('Organization not found'));
    }
    organization.crmLeadName = leadName;
    organization.crmLeadEmail = leadEmail;
    organization.crmLeadNumber = leadPhone.toString();
    organization.crmLink = crmLink;
    organization.gst = gst;

    return await this.organizationRepository.save(organization);
  }

  async getOrganizationPlan(organizationId: number) {
    try {
      const organization = await this.organizationRepository.findOne({ where: { id: organizationId }, relations: { lead: { userTypeId: true } } });

      if (!organization.lead.userTypeId.id) {
        throw new NotFoundException(responseMessage.notFoundMessage('User Type not found'));
      }
      const plan = await this.planRepository.find({
        where: {
          userType: organization.lead.userTypeId,
          planType: EPlanType.BASE_PLAN,
        },
        select: { id: true, name: true, amount: true, noOfUser: true, noOfBusiness: true, noOfDays: true, noOfCredit: true },
      });
      return { data: plan };
    } catch (error) {
      throw error;
    }
  }

  async changePlan(changePlanDto: ChangePlanDto, req: ExtendedRequest) {
    const { userId } = req.userDetails;
    const { orgId, planId } = changePlanDto;
    const [organization, existingPlanList, existingPlanBalance, plan] = await Promise.all([
      this.organizationRepository.findOne({ where: { id: orgId } }),
      this.organizationPlanHistoryRepository.find({
        where: {
          organizationId: orgId,
          endDate: MoreThanOrEqual(moment().format('YYYY-MM-DD')),
        },
        relations: { plan: true },
      }),
      this.organizationPlanBalanceRepository.findOne({
        where: {
          organization: { id: orgId },
        },
      }),
      this.planRepository.findOne({ where: { id: planId } }),
    ]);
    //

    if (!organization) {
      throw new NotFoundException(responseMessage.notFoundMessage('Organization not found'));
    }

    if (!plan) {
      throw new NotFoundException(responseMessage.notFoundMessage('Plan not found'));
    }

    const activeBasePlanInfo = existingPlanList.find(e => EPlanType.BASE_PLAN === e.plan.planType);

    if (EPlanType.BASE_PLAN === plan.planType && activeBasePlanInfo && plan.amount < activeBasePlanInfo.plan.amount) {
      throw new ConflictException("You can't upgrade your plan below existing plan");
    }
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.startTransaction();
      const promises: Promise<unknown>[] = [];

      if (existingPlanList.length) {
        existingPlanList.forEach(e => {
          e.endDate = moment().subtract(1, 'days').format('YYYY-MM-DD');
        });
        promises.push(queryRunner.manager.save(OrganizationPlanHistory, existingPlanList));
      }

      if (existingPlanBalance) {
        const newOrganizationCreditTransaction = new OrganizationCreditTransaction();
        newOrganizationCreditTransaction.creditValue = existingPlanBalance.noOfCredit;
        newOrganizationCreditTransaction.transactionType = ETransactionType.EXPIRED;
        newOrganizationCreditTransaction.closingCredit = 0;
        newOrganizationCreditTransaction.createdBy = userId;
        newOrganizationCreditTransaction.organizationPlanBalance = existingPlanBalance;
        newOrganizationCreditTransaction.createdByIp = CommonUtils.getIpFromReq(req);
        promises.push(queryRunner.manager.save(OrganizationCreditTransaction, newOrganizationCreditTransaction));
      }

      const yearMonth = moment(new Date()).format('YYYYMM');

      const currentMonthCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.SUBSCRIPTION, yearMonth, queryRunner.manager);

      const totalCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.SUBSCRIPTION, 'Total', queryRunner.manager);

      const prefix = `${EReportSeries.SUBSCRIPTION}-${yearMonth}-${String(currentMonthCount).padStart(EReportPadStart.monthCount, '0')}-${String(totalCount).padStart(EReportPadStart.totalCount, '0')}`;

      const newOrgPlanHistory = new OrganizationPlanHistory();
      newOrgPlanHistory.organizationId = orgId;
      newOrgPlanHistory.planId = planId;
      newOrgPlanHistory.endDate = moment().add(plan.noOfDays, 'days').format('YYYY-MM-DD');
      newOrgPlanHistory.subReportPrefix = prefix;
      newOrgPlanHistory.createdBy = userId;
      newOrgPlanHistory.createdByIp = CommonUtils.getIpFromReq(req);
      promises.push(queryRunner.manager.save(OrganizationPlanHistory, newOrgPlanHistory));

      existingPlanBalance.noOfUser = plan.noOfUser;
      existingPlanBalance.noOfCredit = plan.noOfCredit;
      existingPlanBalance.noOfBusiness = plan.noOfBusiness;
      existingPlanBalance.creditBalance = plan.noOfCredit;
      existingPlanBalance.updatedBy = userId;
      existingPlanBalance.updatedByIp = CommonUtils.getIpFromReq(req);
      promises.push(queryRunner.manager.save(OrganizationPlanBalance, existingPlanBalance));

      const newOrganizationCreditTransaction = new OrganizationCreditTransaction();
      newOrganizationCreditTransaction.creditValue = plan.noOfCredit;
      newOrganizationCreditTransaction.transactionType = ETransactionType.CREDIT;
      newOrganizationCreditTransaction.closingCredit = plan.noOfCredit;
      newOrganizationCreditTransaction.createdBy = userId;
      newOrganizationCreditTransaction.organizationPlanBalance = existingPlanBalance;
      newOrganizationCreditTransaction.createdByIp = CommonUtils.getIpFromReq(req);
      promises.push(queryRunner.manager.save(OrganizationCreditTransaction, newOrganizationCreditTransaction));

      await Promise.all(promises);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

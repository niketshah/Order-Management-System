import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import moment from 'moment';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { EPlanType, ERazorPayOrderStatus, EReportPadStart, EReportSequencePrefixType, EReportSeries, ETransactionType } from 'src/common/utilities/db.utils';
import { RazorPayUtils } from 'src/common/utilities/razorpay.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { OrganizationCreditTransaction } from 'src/entities/organizationCreditTransaction.entity';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { Plan } from 'src/entities/plan.entity';
import { RazorPayOrderHistory } from 'src/entities/razorpayOrderHistory.entity';
import { User } from 'src/entities/user.entity';
import { DataSource, FindManyOptions, In, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { v4 as uuid } from 'uuid';
import { CreatePlanDto } from './dto/create-plan.dto';
import { PlanModule } from 'src/entities/planModule.entity';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { ExtendPlanDateDto } from './dto/extend-plan-date.dto';
import { ReportSequencePrefixesService } from 'src/report-sequence-prefixes/report-sequence-prefixes.service';
import { GetPlanDto } from './dto/getPlan.dto';

@Injectable()
export class PlanService {
  constructor(
    private dataSource: DataSource,
    private readonly reportSequencePrefixService: ReportSequencePrefixesService,

    @InjectRepository(OrganizationPlanHistory)
    private readonly organizationPlanHistoryRepository: Repository<OrganizationPlanHistory>,

    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,

    @InjectRepository(PlanModule)
    private readonly planModuleRepository: Repository<PlanModule>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(OrganizationPlanBalance)
    private readonly organizationPlanBalanceRepository: Repository<OrganizationPlanBalance>,

    @InjectRepository(RazorPayOrderHistory)
    private readonly razorPayOrderHistoryRepository: Repository<RazorPayOrderHistory>,
  ) {}

  async getPlanHistory(req: any) {
    const organizationId = req.userDetails.organizationId;
    const organizationPlanHistory = await this.organizationPlanHistoryRepository.find({
      where: { organizationId },
      relations: { plan: true },
      order: { endDate: 'DESC' },
    });

    const data = organizationPlanHistory.map(e => {
      return {
        name: e.plan.name,
        description: e.plan.description,
        noOfUser: e.plan.noOfUser,
        noOfCredit: e.plan.noOfCredit,
        noOfDays: e.plan.noOfDays,
        noOfBusiness: e.plan.noOfBusiness,
        planType: e.plan.planType,
        amount: e.plan.amount,
        features: e.plan.features,
        endDate: e.endDate,
        startDate: moment(e.createdAt).format('YYYY-MM-DD'),
        order: e.plan.order,
      };
    });
    return data;
  }

  async getActivePlan(req: any) {
    const organizationId = req.userDetails.organizationId;
    return this.organizationPlanHistoryRepository.findOne({
      where: { organizationId, endDate: MoreThanOrEqual(moment().format('YYYY-MM-DD')), plan: { planType: EPlanType.BASE_PLAN } },
      relations: { plan: true },
    });
  }

  async upgradePlan(planId: number, req: any) {
    if (!planId) throw new BadRequestException(responseMessage.requiredField('planId'));
    try {
      const organizationId = req.userDetails.organizationId;
      const userId = req.userDetails.userId;

      /** Fetch need full information from db  */
      const [planInfo, existingPlanList] = await Promise.all([
        this.planRepository.findOne({ where: { id: planId } }),
        this.organizationPlanHistoryRepository.find({
          where: {
            organizationId,
            endDate: MoreThanOrEqual(moment().format('YYYY-MM-DD')),
          },
          relations: { plan: true },
        }),
      ]);

      /** Throw Error if plan not found by plan id */
      if (!planInfo) {
        throw new ConflictException(responseMessage.notFoundMessage('plan'));
      }

      const activeBasePlanInfo = existingPlanList.find(e => EPlanType.BASE_PLAN === e.plan.planType);

      /** if user upgrading base_plan and user new plan amount is less then existing plan amount then throw error  */
      if (EPlanType.BASE_PLAN === planInfo.planType && activeBasePlanInfo && planInfo.amount < activeBasePlanInfo.plan.amount) {
        throw new ConflictException("You can't upgrade your plan below existing plan");
      }

      /** Generate Our OrderId for Reference */
      const accoOrderId = uuid();

      /** Create Razorpay Order */
      const order = await RazorPayUtils.createRazorPayOrder(planInfo.amount, accoOrderId);

      const razorPayOrderHistory = new RazorPayOrderHistory();
      razorPayOrderHistory.planId = planInfo.id;
      razorPayOrderHistory.organizationId = organizationId;
      razorPayOrderHistory.accoOrderId = accoOrderId;
      razorPayOrderHistory.orderId = order.id;
      razorPayOrderHistory.status = ERazorPayOrderStatus.CREATED;
      razorPayOrderHistory.createdBy = userId;
      razorPayOrderHistory.createdByIp = CommonUtils.getIpFromReq(req);
      await this.razorPayOrderHistoryRepository.save(razorPayOrderHistory);

      return order;
    } catch (error) {
      throw error;
    }
  }

  async verifyPlanOrder(orderId: string, req: any) {
    if (!orderId) throw new BadRequestException(responseMessage.requiredField('orderId'));
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      /** Fetch Razor Pay order in our database */
      const razorPayOrderHistory = await this.razorPayOrderHistoryRepository.findOne({ where: { orderId }, relations: { createdByUser: true, organization: true } });

      if (!razorPayOrderHistory) {
        throw new ConflictException(responseMessage.notFoundMessage('Order'));
      }

      if (razorPayOrderHistory.status === ERazorPayOrderStatus.PAID || razorPayOrderHistory.status === ERazorPayOrderStatus.FAILED) {
        throw new ConflictException(responseMessage.notFoundMessage('RazorPay Order'));
      }

      const organizationId = razorPayOrderHistory.organizationId;
      const userId = razorPayOrderHistory.createdBy.id;

      /** Check In Razorpay that this payment is captured or not */
      const razorpayOrder = await RazorPayUtils.fetchRazorpayOrderPayments(razorPayOrderHistory.orderId);
      const latestPayment = razorpayOrder.items?.[0];

      if ('captured' === latestPayment?.status) {
        /** Fetch need full information from db  */
        const [planInfo, existingPlanList, userInfo] = await Promise.all([
          this.planRepository.findOne({ where: { id: razorPayOrderHistory.planId } }),
          this.organizationPlanHistoryRepository.find({
            where: {
              organizationId,
              endDate: MoreThanOrEqual(moment().format('YYYY-MM-DD')),
            },
            relations: { plan: true },
          }),
          this.userRepository.findOne({ where: { id: userId } }),
        ]);

        let organizationPlanBalance = await this.organizationPlanBalanceRepository.findOne({ where: { organization: { id: organizationId } } });

        try {
          await queryRunner.startTransaction();
          const promises = [];

          /** if user upgrading base_plan and user already have active plans then expire it. (it will also expire active Ad On Plan) */
          if (EPlanType.BASE_PLAN === planInfo.planType) {
            if (existingPlanList.length) {
              existingPlanList.forEach(e => {
                e.endDate = moment().subtract(1, 'days').format('YYYY-MM-DD');
              });
              promises.push(queryRunner.manager.save(OrganizationPlanHistory, existingPlanList));
            }

            /** Expire Old Credit if user upgrading base plan */
            if (organizationPlanBalance) {
              const newOrganizationCreditTransaction = new OrganizationCreditTransaction();
              newOrganizationCreditTransaction.creditValue = organizationPlanBalance.noOfCredit;
              newOrganizationCreditTransaction.transactionType = ETransactionType.EXPIRED;
              newOrganizationCreditTransaction.closingCredit = 0;
              newOrganizationCreditTransaction.createdBy = userInfo.id;
              newOrganizationCreditTransaction.organizationPlanBalance = organizationPlanBalance;
              newOrganizationCreditTransaction.createdByIp = CommonUtils.getIpFromReq(req);
              promises.push(queryRunner.manager.save(OrganizationCreditTransaction, newOrganizationCreditTransaction));
            }
          }

          const yearMonth = moment(new Date()).format('YYYYMM');

          const currentMonthCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.SUBSCRIPTION, yearMonth, queryRunner.manager);

          const totalCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.SUBSCRIPTION, 'Total', queryRunner.manager);

          const prefix = `${EReportSeries.SUBSCRIPTION}-${yearMonth}-${String(currentMonthCount).padStart(EReportPadStart.monthCount, '0')}-${String(totalCount).padStart(EReportPadStart.totalCount, '0')}`;

          /** Add New Plan Into Organization Plan History */
          const newOrgPlanHistory = new OrganizationPlanHistory();
          newOrgPlanHistory.organizationId = organizationId;
          newOrgPlanHistory.planId = razorPayOrderHistory.planId;
          newOrgPlanHistory.endDate = moment().add(planInfo.noOfDays, 'days').format('YYYY-MM-DD');
          newOrgPlanHistory.razorPayOrderHistoryId = razorPayOrderHistory.id;
          newOrgPlanHistory.subReportPrefix = prefix;
          newOrgPlanHistory.createdBy = userInfo.id;
          newOrgPlanHistory.createdByIp = CommonUtils.getIpFromReq(req);
          promises.push(queryRunner.manager.save(OrganizationPlanHistory, newOrgPlanHistory));

          /** If User Upgrading base_plan then reset user balance with plan balance */
          if (EPlanType.BASE_PLAN === planInfo.planType) {
            if (!organizationPlanBalance) {
              /** Save organizationPlanBalance if user creating new organization */
              const newOrganizationPlanBalance = new OrganizationPlanBalance();
              newOrganizationPlanBalance.noOfUser = planInfo.noOfUser;
              newOrganizationPlanBalance.noOfCredit = planInfo.noOfCredit;
              newOrganizationPlanBalance.noOfBusiness = planInfo.noOfBusiness;
              newOrganizationPlanBalance.creditBalance = planInfo.noOfCredit;
              newOrganizationPlanBalance.createdBy = userInfo.id;
              newOrganizationPlanBalance.organization = razorPayOrderHistory.organization;
              newOrganizationPlanBalance.createdByIp = CommonUtils.getIpFromReq(req);
              organizationPlanBalance = await queryRunner.manager.save(OrganizationPlanBalance, newOrganizationPlanBalance);
            } else {
              /** Update organizationPlanBalance if user purchasing or upgrading new plan */
              organizationPlanBalance.noOfUser = planInfo.noOfUser;
              organizationPlanBalance.noOfCredit = planInfo.noOfCredit;
              organizationPlanBalance.noOfBusiness = planInfo.noOfBusiness;
              organizationPlanBalance.creditBalance = planInfo.noOfCredit;
              organizationPlanBalance.updatedBy = userInfo.id;
              organizationPlanBalance.updatedByIp = CommonUtils.getIpFromReq(req);
              promises.push(queryRunner.manager.save(OrganizationPlanBalance, organizationPlanBalance));
            }

            /** Save Organization Credit Transaction */
            const newOrganizationCreditTransaction = new OrganizationCreditTransaction();
            newOrganizationCreditTransaction.creditValue = planInfo.noOfCredit;
            newOrganizationCreditTransaction.transactionType = ETransactionType.CREDIT;
            newOrganizationCreditTransaction.closingCredit = planInfo.noOfCredit;
            newOrganizationCreditTransaction.createdBy = userInfo.id;
            newOrganizationCreditTransaction.organizationPlanBalance = organizationPlanBalance;
            newOrganizationCreditTransaction.createdByIp = CommonUtils.getIpFromReq(req);
            promises.push(queryRunner.manager.save(OrganizationCreditTransaction, newOrganizationCreditTransaction));
          } else if (EPlanType.AD_ON_PLAN === planInfo.planType) {
            /** If User Upgrading add_on_plan then add new balance into existing balance */
            organizationPlanBalance.noOfUser += planInfo.noOfUser;
            organizationPlanBalance.noOfCredit += planInfo.noOfCredit;
            organizationPlanBalance.noOfBusiness += planInfo.noOfBusiness;
            organizationPlanBalance.creditBalance += planInfo.noOfCredit;
            organizationPlanBalance.updatedBy = userInfo.id;
            organizationPlanBalance.updatedByIp = CommonUtils.getIpFromReq(req);
            promises.push(queryRunner.manager.save(OrganizationPlanBalance, organizationPlanBalance));

            /** Save Organization Credit Transaction */
            const newOrganizationCreditTransaction = new OrganizationCreditTransaction();
            newOrganizationCreditTransaction.creditValue = planInfo.noOfCredit;
            newOrganizationCreditTransaction.transactionType = ETransactionType.CREDIT;
            newOrganizationCreditTransaction.closingCredit = organizationPlanBalance.noOfCredit += planInfo.noOfCredit;
            newOrganizationCreditTransaction.createdBy = userInfo.id;
            newOrganizationCreditTransaction.organizationPlanBalance = organizationPlanBalance;
            newOrganizationCreditTransaction.createdByIp = CommonUtils.getIpFromReq(req);
            promises.push(queryRunner.manager.save(OrganizationCreditTransaction, newOrganizationCreditTransaction));
          }

          /** Change Status in RazorPay Order History Table and Save Payment Id for Reference */
          razorPayOrderHistory.status = ERazorPayOrderStatus.PAID;
          razorPayOrderHistory.updatedBy = razorPayOrderHistory.createdBy;
          razorPayOrderHistory.paymentId = latestPayment.id;
          promises.push(queryRunner.manager.save(RazorPayOrderHistory, razorPayOrderHistory));
          await Promise.all(promises);
          await queryRunner.commitTransaction();
        } catch (e) {
          await queryRunner.rollbackTransaction();
          throw e;
        }
      } else {
        razorPayOrderHistory.status = 'failed' === latestPayment?.status ? ERazorPayOrderStatus.FAILED : ERazorPayOrderStatus.ATTEMPTED;
        await this.razorPayOrderHistoryRepository.save(razorPayOrderHistory);
        throw new ConflictException('Payment Failed!');
      }
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async razorPayWebHook(razorPayWebHookDto: any, req: any) {
    const signature = req.headers['x-razorpay-signature'] as string;
    console.log('RazorPayWebHook Called ------------------', JSON.stringify(razorPayWebHookDto), signature);
    const isValid = RazorPayUtils.validateRazorPayWebhookSignature(JSON.stringify(razorPayWebHookDto), signature);
    if (isValid) {
      const { event, payload } = req.body;

      switch (event) {
        case 'order.paid':
        case 'payment.failed':
          await this.verifyPlanOrder(payload?.order?.entity?.id, req);
          break;
        default:
          // console.log(`Unhandled event: ${event}`);
          break;
      }
    }
  }

  async getPlans(dto: GetPlanDto) {
    const { page, limit } = dto;

    const condition: FindManyOptions<Plan> = {
      where: {},
      order: { order: 'ASC' },
    };

    /** Pagination */
    if (page && limit) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }

    /** Fetch Data */
    const [plans, totalCount] = await this.planRepository.findAndCount(condition);

    return {
      data: plans,
      totalCount,
    };
  }

  async createPlan(createPlanDto: CreatePlanDto, req: any) {
    const createdBy: number = req.userDetails.userId;
    const createdByIp: string = req.userDetails.userIpAddress;

    const planNameExists = await this.planRepository.findOne({
      where: {
        name: createPlanDto.name,
      },
    });

    if (planNameExists) throw new ConflictException(responseMessage.alreadyExists('Plan'));

    const planOrderExists = await this.planRepository.findOne({
      where: {
        order: createPlanDto.order,
        userTypeId: createPlanDto.userTypeId,
      },
    });
    if (planOrderExists) throw new Error(responseMessage.alreadyExists('Order'));
    if (createPlanDto.startDate) {
      createPlanDto.startDate = moment(createPlanDto.startDate).format('YYYY-MM-DD HH:mm:ss');
    }
    if (createPlanDto.endDate) {
      createPlanDto.endDate = moment(createPlanDto.endDate).format('YYYY-MM-DD HH:mm:ss');
    }
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.startTransaction();

      const planInfo = new Plan();
      Object.assign(planInfo, createPlanDto);
      planInfo.createdBy = createdBy;
      planInfo.createdByIp = createdByIp;

      const createdPlanInfo = await queryRunner.manager.save(Plan, planInfo);
      const planModules = createPlanDto.planModuleIds.map(e => ({ planId: createdPlanInfo.id, moduleId: e, createdBy, createdByIp }));

      await queryRunner.manager.save(PlanModule, planModules);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getPlanById(planId: number) {
    const planInfo = await this.planRepository.findOne({
      where: { id: planId },
      relations: {
        planModules: true,
      },
    });

    if (!planInfo) throw new Error(responseMessage.notFoundMessage('Plan'));

    return {
      ...planInfo,
      planModuleIds: planInfo.planModules.map(e => e.moduleId) || [],
      planModules: undefined,
    };
  }

  async updatePlan(planId: number, updatePlanDto: UpdatePlanDto, req: any) {
    const planInfo = await this.planRepository.findOne({ where: { id: planId } });
    if (!planInfo) throw new Error(responseMessage.notFoundMessage('Plan'));

    const planNameExists = await this.planRepository.findOne({
      where: {
        name: updatePlanDto.name,
        id: Not(planId),
        userTypeId: updatePlanDto.userTypeId,
      },
    });
    if (planNameExists) throw new Error(responseMessage.alreadyExists('Plan'));

    const planOrderExists = await this.planRepository.findOne({
      where: {
        order: updatePlanDto.order,
        id: Not(planId),
        userTypeId: updatePlanDto.userTypeId,
      },
    });

    if (planOrderExists) throw new Error(responseMessage.alreadyExists('Order'));

    const updatedBy: number = req.userDetails.userId;
    const updatedByIp: string = req.userDetails.userIpAddress;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.startTransaction();

      if (updatePlanDto.startDate) {
        updatePlanDto.startDate = moment(updatePlanDto.startDate).format('YYYY-MM-DD HH:mm:ss');
      }
      if (updatePlanDto.endDate) {
        updatePlanDto.endDate = moment(updatePlanDto.endDate).format('YYYY-MM-DD HH:mm:ss');
      }
      Object.assign(planInfo, updatePlanDto);
      planInfo.updatedBy = updatedBy;
      planInfo.updatedByIp = updatedByIp;

      /** Save Plan */
      await queryRunner.manager.save(Plan, planInfo);

      const allPlanModules = await this.planModuleRepository.find({
        where: {
          planId: planId,
        },
        select: { id: true, moduleId: true },
      });

      const removePlanModules = [];
      const alreadyPlanModules = [];

      allPlanModules.map(e => {
        if (!updatePlanDto.planModuleIds.includes(e.moduleId)) {
          removePlanModules.push(e.moduleId);
        } else {
          alreadyPlanModules.push(e.moduleId);
        }
      });

      /** Delete Existing which are not in Modules planModuleIds*/
      if (removePlanModules.length) {
        await queryRunner.manager.delete(PlanModule, { moduleId: In(removePlanModules), planId });
      }

      /** Add moduleId only which are not existing already and new modules */
      const planModules = [];
      updatePlanDto.planModuleIds.map(e => {
        if (!alreadyPlanModules.includes(e)) {
          planModules.push({ planId: planId, moduleId: e, createdBy: updatedBy, createdByIp: updatedByIp });
        }
      });
      if (planModules.length) {
        await queryRunner.manager.save(PlanModule, planModules);
      }
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async deletePlan(planId: number) {
    const planInfo = await this.planRepository.findOne({ where: { id: planId } });
    if (!planInfo) throw new Error(responseMessage.notFoundMessage('Plan'));

    return this.planRepository.softDelete({ id: planId });
  }

  async extendOrgPlanDate(extendPlanDateDto: ExtendPlanDateDto) {
    const { id, planId, oldDate, newDate } = extendPlanDateDto;

    try {
      // Find the existing plan
      const existingPlan = await this.organizationPlanHistoryRepository.findOne({
        where: { id, planId, endDate: oldDate },
      });

      if (!existingPlan) {
        throw new Error(responseMessage.notFoundMessage('Plan'));
      }

      // Update end date
      existingPlan.endDate = newDate;

      await this.organizationPlanHistoryRepository.save(existingPlan);
    } catch (error) {
      throw error;
    }
  }
}

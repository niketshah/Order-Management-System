import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExpenseRule } from 'src/entities/expenseRule.entity';
import { In, Repository } from 'typeorm';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { CreateExpenseRuleDto } from './dto/create-expense-rule.dto';
import { UpdateExpenseRuleDto } from './dto/update-expense-rule.dto';
import { ExpenseRuleApprover } from 'src/entities/expenseRuleApprover.entity';
import { GetAllExpenseRuleDto } from './dto/get-all-expense-rule.dto';
import { ExpenseApprovalStatus } from 'src/entities/expenseApprovalStatus.entity';

@Injectable()
export class ExpenseRuleService {
  constructor(
    @InjectRepository(ExpenseRule)
    private readonly expenseRuleRepository: Repository<ExpenseRule>,

    @InjectRepository(ExpenseApprovalStatus)
    private readonly expenseApprovalStatus: Repository<ExpenseApprovalStatus>,

    @InjectRepository(ExpenseRuleApprover)
    private readonly expenseRuleApproverRepository: Repository<ExpenseRuleApprover>,
  ) {}

  async create(createExpenseRuleDto: CreateExpenseRuleDto, req: ExtendedRequest) {
    const { ruleApprovers, ...ruleData } = createExpenseRuleDto;

    // Check for overlapping ranges
    const overlappingRule = await this.expenseRuleRepository
      .createQueryBuilder('rule')
      .where('rule.companyId = :companyId', { companyId: ruleData.companyId })
      .andWhere('rule.categoryId = :categoryId', { categoryId: ruleData.categoryId })
      .andWhere(':fromAmount < rule.toAmount AND :toAmount > rule.fromAmount', { fromAmount: ruleData.fromAmount, toAmount: ruleData.toAmount })
      .getOne();

    if (overlappingRule) {
      throw new ConflictException(responseMessage.overlapWith('Expense Rule', `range ${overlappingRule.fromAmount} - ${overlappingRule.toAmount}`));
    }

    // Create new rule
    const rule = this.expenseRuleRepository.create({
      ...ruleData,
      createdBy: req.userDetails.userId,
      createdByIp: CommonUtils.getIpFromReq(req),
    });
    const savedRule = await this.expenseRuleRepository.save(rule);

    // Save rule approvers
    if (ruleApprovers && ruleApprovers.length) {
      const approverEntities = ruleApprovers.map(a =>
        this.expenseRuleApproverRepository.create({
          companyId: ruleData.companyId,
          expenseRuleId: savedRule.id,
          approverId: a.approverId,
          sequenceNo: a.sequenceNo,
        }),
      );
      await this.expenseRuleApproverRepository.save(approverEntities);
    }

    return savedRule;
  }

  async update(id: number, companyId: number, updateExpenseRuleDto: UpdateExpenseRuleDto, req: ExtendedRequest) {
    const { ruleApprovers, ...updateData } = updateExpenseRuleDto;
    await this.findOne(id, companyId);
    await this.expenseRuleRepository.update(
      { id, companyId },
      {
        ...updateData,
        updatedBy: req.userDetails.userId,
        updatedByIp: CommonUtils.getIpFromReq(req),
      },
    );

    if (ruleApprovers) {
      // Remove old approvers
      await this.expenseRuleApproverRepository.softDelete({ expenseRuleId: id });

      // Add new approvers
      if (ruleApprovers.length) {
        const approverEntities = ruleApprovers.map(a =>
          this.expenseRuleApproverRepository.create({
            companyId,
            expenseRuleId: id,
            approverId: a.approverId,
            sequenceNo: a.sequenceNo,
          }),
        );
        await this.expenseRuleApproverRepository.save(approverEntities);
      }
    }
  }

  async findAll(getAllExpenseRuleDto: GetAllExpenseRuleDto) {
    const { companyId, page, limit, sortBy, sortOrder } = getAllExpenseRuleDto;

    const queryBuilder = this.expenseRuleRepository
      .createQueryBuilder('expenseRule')
      .where('expenseRule.companyId = :companyId', { companyId })
      .leftJoinAndSelect('expenseRule.createdByUser', 'createdByUser')
      .leftJoinAndSelect('expenseRule.updatedByUser', 'updatedByUser')
      .leftJoinAndSelect('expenseRule.category', 'category')
      .leftJoinAndSelect('expenseRule.approvers', 'approvers')
      .select([
        'expenseRule.id',
        'expenseRule.fromAmount',
        'expenseRule.toAmount',
        'category.name',
        'expenseRule.companyId',
        'createdByUser.displayName',
        'updatedByUser.displayName',
        'expenseRule.createdAt',
        'expenseRule.updatedAt',
        'approvers.id',
        'approvers.approverId',
        'approvers.sequenceNo',
      ]);

    const sortableColumns = ['fromAmount', 'toAmount'];
    if (sortableColumns.includes(sortBy)) {
      queryBuilder.orderBy(`expenseRule.${sortBy}`, sortOrder);
    } else {
      queryBuilder.orderBy('expenseRule.id', 'DESC');
    }

    if (page && limit) {
      queryBuilder.skip((+page - 1) * +limit).take(+limit);
    }

    const [data, totalCount] = await queryBuilder.getManyAndCount();

    return { data: data, totalCount };
  }

  async findOne(id: number, companyId: number) {
    const rule = await this.expenseRuleRepository.findOne({
      where: { id, companyId },
      relations: { approvers: true, category: true },
      select: {
        id: true,
        fromAmount: true,
        toAmount: true,
        companyId: true,
        categoryId: true,
        category: { name: true },
        approvers: { id: true, approverId: true, sequenceNo: true },
      },
    });
    if (!rule) throw new NotFoundException(responseMessage.notFoundMessage('Expense Rule'));
    return rule;
  }

  async remove(id: number, companyId: number) {
    await this.findOne(id, companyId);
    await this.expenseRuleRepository.softDelete({ id, companyId });
    await this.expenseRuleApproverRepository.softDelete({ expenseRuleId: id });
  }
}

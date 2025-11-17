import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExpenseCategory } from 'src/entities/expenseCategory.entity';
import { ILike, Not, Repository } from 'typeorm';
import { CreateExpenseCategoryDto } from './dto/create-expense-category.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { UpdateExpenseCategoryDto } from './dto/update-expense-category.dto';
import { GetAllExpenseCategoryDto } from './dto/get-all-expense-category.dto';
import { EExpenseApprovalProcessStatus, EStatus } from 'src/common/utilities/db.utils';
import { UpdateExpenseCategoryStatusDto } from './dto/update-expense-category-status.dto';
import { ExpenseCategoryUser } from 'src/entities/expenseCategoryUser.entity';

@Injectable()
export class ExpenseCategoryService {
  constructor(
    @InjectRepository(ExpenseCategory)
    private readonly expenseCategoryRepository: Repository<ExpenseCategory>,

    @InjectRepository(ExpenseCategoryUser)
    private readonly expenseCategoryUserRepository: Repository<ExpenseCategoryUser>,
  ) {}

  async create(createExpenseCategoryDto: CreateExpenseCategoryDto, req: ExtendedRequest) {
    if (!createExpenseCategoryDto.isAllUserAccess && !createExpenseCategoryDto.uploaderUserIds?.length) {
      throw new ConflictException(responseMessage.requiredField('Users'));
    }
    if (createExpenseCategoryDto.isAllUserAccess && createExpenseCategoryDto.uploaderUserIds?.length) {
      createExpenseCategoryDto.uploaderUserIds = [];
    }
    const exists = await this.expenseCategoryRepository.findOne({
      where: { name: ILike(createExpenseCategoryDto.name), companyId: createExpenseCategoryDto.companyId },
    });
    if (exists) {
      throw new ConflictException(responseMessage.alreadyExists('Expense Category'));
    }
    const category = this.expenseCategoryRepository.create({
      ...createExpenseCategoryDto,
      createdBy: req.userDetails.userId,
      createdByIp: CommonUtils.getIpFromReq(req),
      expenseCategoryUsers: createExpenseCategoryDto.uploaderUserIds?.map(e => ({ userId: e })),
    });
    return this.expenseCategoryRepository.save(category);
  }

  async findAll(getAllExpenseCategoryDto: GetAllExpenseCategoryDto) {
    const { companyId, page, limit, sortBy, sortOrder, status } = getAllExpenseCategoryDto;

    const queryBuilder = this.expenseCategoryRepository
      .createQueryBuilder('expenseCategory')
      .where('expenseCategory.companyId = :companyId', { companyId })
      .leftJoinAndSelect('expenseCategory.createdByUser', 'createdByUser') // Keep the left join with user
      .leftJoinAndSelect('expenseCategory.updatedByUser', 'updatedByUser')
      .leftJoinAndSelect('expenseCategory.expenseRules', 'expenseRules')
      .leftJoinAndSelect('expenseRules.approvers', 'approvers')
      .leftJoinAndSelect('approvers.approver', 'approver')
      .leftJoinAndSelect('expenseCategory.expenseApprovals', 'expenseApprovals')
      .leftJoinAndSelect('expenseCategory.expenseCategoryUsers', 'expenseCategoryUsers')
      .select([
        'expenseCategory.id',
        'expenseCategory.name',
        'expenseCategory.status',
        'expenseCategory.companyId',
        'expenseCategory.parties',
        'expenseCategory.isAllUserAccess',
        'createdByUser.displayName',
        'updatedByUser.displayName',
        'expenseCategory.createdAt',
        'expenseCategory.updatedAt',
        'expenseRules.id',
        'expenseRules.fromAmount',
        'expenseRules.toAmount',
        'expenseRules.categoryId',
        'approvers',
        'approver.displayName',
        'approver.id',
        'expenseApprovals.id',
        'expenseApprovals.processStatus',
        'expenseApprovals.isCategoryAutoMapped',
        'expenseCategoryUsers',
      ])
      .addSelect('COUNT(expenseApprovals.id)', 'expenseApprovalsCount')
      .addSelect(`SUM(CASE WHEN expenseApprovals.processStatus NOT IN (:approvedStatus, :rejectedStatus) THEN 1 ELSE 0 END)`, 'expensePendingApprovalsCount')
      .addSelect(`SUM(CASE WHEN expenseApprovals.processStatus = :rejectedStatus THEN 1 ELSE 0 END)`, 'expenseRejectedApprovalsCount')
      .addSelect(`SUM(CASE WHEN expenseApprovals.processStatus = :approvedStatus THEN 1 ELSE 0 END)`, 'expenseApprovedApprovalsCount')
      .addSelect(`SUM(CASE WHEN expenseApprovals.isCategoryAutoMapped = true THEN 1 ELSE 0 END)`, 'autoMappedExpenseCount')
      .setParameters({
        approvedStatus: EExpenseApprovalProcessStatus.APPROVED,
        rejectedStatus: EExpenseApprovalProcessStatus.REJECTED,
      })
      .groupBy('expenseCategory.id')
      .addGroupBy('createdByUser.id')
      .addGroupBy('updatedByUser.id')
      .addGroupBy('expenseRules.id')
      .addGroupBy('approver.id')
      .addGroupBy('expenseCategoryUsers.id');

    if (status) {
      queryBuilder.andWhere('expenseCategory.status = :status', { status });
    }

    const sortableColumns = ['name', 'createdAt'];
    if (sortableColumns.includes(sortBy)) {
      queryBuilder.orderBy(`expenseCategory.${sortBy}`, sortOrder);
    } else {
      queryBuilder.orderBy('expenseCategory.id', 'DESC');
    }

    if (page && limit) {
      queryBuilder.skip((+page - 1) * +limit).take(+limit);
    }

    const [data, totalCount] = await Promise.all([queryBuilder.getRawAndEntities(), queryBuilder.getCount()]);
    const result = data.entities.map((entity, index) => ({
      ...entity,
      expenseApprovalsCount: +data.raw[index]['expenseApprovalsCount'] || 0,
      expensePendingApprovalsCount: +data.raw[index]['expensePendingApprovalsCount'] || 0,
      expenseRejectedApprovalsCount: +data.raw[index]['expenseRejectedApprovalsCount'] || 0,
      expenseApprovedApprovalsCount: +data.raw[index]['expenseApprovedApprovalsCount'] || 0,
      autoMappedExpenseCount: +data.raw[index]['autoMappedExpenseCount'] || 0,
      uploaderUserIds: entity.expenseCategoryUsers?.map(e => e.userId) || [],
    }));
    return { data: result, totalCount };
  }

  async findOne(id: number, companyId: number) {
    if (!companyId) {
      throw new BadRequestException(responseMessage.requiredField('companyId'));
    }
    const category = await this.expenseCategoryRepository.findOne({ where: { id, companyId }, relations: { expenseCategoryUsers: true } });
    if (!category) throw new NotFoundException(responseMessage.notFoundMessage('Expense Category'));
    return category;
  }

  async update(id: number, companyId: number, updateExpenseCategoryDto: UpdateExpenseCategoryDto, req: ExtendedRequest) {
    if (!id) throw new ConflictException(responseMessage.requiredField('id'));
    if (!companyId) throw new ConflictException(responseMessage.requiredField('companyId'));
    if (!updateExpenseCategoryDto.isAllUserAccess && !updateExpenseCategoryDto.uploaderUserIds?.length) {
      throw new ConflictException(responseMessage.requiredField('Users'));
    }
    if (updateExpenseCategoryDto.isAllUserAccess && updateExpenseCategoryDto.uploaderUserIds?.length) {
      updateExpenseCategoryDto.uploaderUserIds = [];
    }
    if (updateExpenseCategoryDto.name) {
      const exists = await this.expenseCategoryRepository.findOne({
        where: { name: ILike(updateExpenseCategoryDto.name), companyId, id: Not(id) },
      });
      if (exists) {
        throw new ConflictException(responseMessage.alreadyExists('Expense Category'));
      }
    }

    const category = await this.findOne(id, companyId);
    if (category.status === EStatus.DEACTIVE) {
      throw new BadRequestException(responseMessage.canNotUpdateDeactivate('expense category'));
    }
    const updatedExpenseCategory: ExpenseCategory = Object.assign(category, updateExpenseCategoryDto);

    updatedExpenseCategory.updatedBy = req.userDetails.userId;
    updatedExpenseCategory.updatedByIp = CommonUtils.getIpFromReq(req);
    await this.expenseCategoryUserRepository.delete({ categoryId: id });
    updatedExpenseCategory.expenseCategoryUsers = updateExpenseCategoryDto.uploaderUserIds.map(e => {
      const newExpenseCategoryUser = new ExpenseCategoryUser();
      newExpenseCategoryUser.userId = e;
      newExpenseCategoryUser.category = category;
      return newExpenseCategoryUser;
    });
    await this.expenseCategoryRepository.save(updatedExpenseCategory);
  }

  async changeStatus(id: number, companyId: number, updateExpenseCategoryStatusDt: UpdateExpenseCategoryStatusDto, req: ExtendedRequest) {
    const category = await this.findOne(id, companyId);
    await this.expenseCategoryRepository.update(
      { id: category.id },
      { status: updateExpenseCategoryStatusDt.status, updatedBy: req.userDetails.userId, updatedByIp: CommonUtils.getIpFromReq(req) },
    );
  }
}

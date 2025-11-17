import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comments.dto';
import { CommentMaster } from 'src/entities/commentMaster.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { InjectRepository } from '@nestjs/typeorm';
import { Expense } from 'src/entities/expense.entity';
import { Repository } from 'typeorm';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { AuditLog } from 'src/entities/auditLog.entity';
import { EAuditType, ECommentType } from 'src/common/utilities/db.utils';
import { ListCommentsDto } from './dto/list-comments.dto';
import { Sale } from 'src/entities/sale.entity';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { Invoice } from 'src/entities/invoice.entity';
import { Quotation } from 'src/entities/quotation.entity';
import { ExpenseApproval } from 'src/entities/expenseApproval.entity';

@Injectable()
export class CommentMasterService {
  @Inject(AuditLogService)
  private readonly auditLogService: AuditLogService;
  @InjectRepository(Expense)
  private readonly expenseRepository: Repository<Expense>;
  @InjectRepository(Sale)
  private readonly saleRepository: Repository<Sale>;
  @InjectRepository(BankTransaction)
  private readonly bankTransactionRepository: Repository<BankTransaction>;
  @InjectRepository(Invoice)
  private readonly invoiceRepository: Repository<Invoice>;
  @InjectRepository(Quotation)
  private readonly quotationRepository: Repository<Quotation>;
  @InjectRepository(ExpenseApproval)
  private readonly expenseApprovalRepository: Repository<ExpenseApproval>;
  @InjectRepository(CommentMaster)
  private readonly commentMasterRepository: Repository<CommentMaster>;

  async addComment(createCommentDto: CreateCommentDto, req: any) {
    try {
      const userId = req.userDetails.userId;

      const { expenseId, comment, saleId, bankTransactionId, invoiceId, originalQuotationId, expenseApprovalId } = createCommentDto;

      if (!expenseId && !saleId && !bankTransactionId && !invoiceId && !originalQuotationId && !expenseApprovalId) {
        throw new BadRequestException(responseMessage.requiredField('One of the id is'));
      }

      const newComment = new CommentMaster();
      newComment.comment = comment;
      newComment.createdBy = userId;
      newComment.createdByIp = CommonUtils.getIpFromReq(req);

      if (expenseId) {
        // expense Module
        const expense = await this.expenseRepository.findOne({ where: { id: expenseId }, select: { id: true } });
        if (!expense) throw new ConflictException(responseMessage.notFoundMessage('Expense'));
        newComment.expenseId = expense;
      }
      if (saleId) {
        // sale Module
        const sale = await this.saleRepository.findOne({ where: { id: saleId }, select: { id: true } });
        if (!sale) throw new ConflictException(responseMessage.notFoundMessage('Sale'));
        newComment.saleId = sale;
      }
      if (bankTransactionId) {
        // bank Module
        const bank = await this.bankTransactionRepository.findOne({ where: { id: bankTransactionId }, select: { id: true } });
        if (!bank) throw new ConflictException(responseMessage.notFoundMessage('Bank'));
        newComment.bankTransactionId = bank;
      }
      if (invoiceId) {
        // invoice Module
        const invoice = await this.invoiceRepository.findOne({ where: { id: invoiceId }, select: { id: true } });
        if (!invoice) throw new ConflictException(responseMessage.notFoundMessage('Invoice'));
        newComment.invoiceId = invoice.id;
      }
      if (originalQuotationId) {
        // invoice Module
        const quotation = await this.quotationRepository.findOne({ where: { id: originalQuotationId }, select: { id: true } });
        if (!quotation) throw new ConflictException(responseMessage.notFoundMessage('Quotation'));
        newComment.originalQuotationId = quotation.id;
      }
      if (expenseApprovalId) {
        // expense approval Module
        const expenseApproval = await this.expenseApprovalRepository.findOne({ where: { id: expenseApprovalId }, select: { id: true } });
        if (!expenseApproval) throw new ConflictException(responseMessage.notFoundMessage('Expense Approval'));
        newComment.expenseApprovalId = expenseApproval.id;
      }
      const createdNewComment = await this.commentMasterRepository.save(newComment);

      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.CREATE;
      newAuditLog.createdBy = userId;
      newAuditLog.entityName = this.commentMasterRepository.metadata.tableName;
      newAuditLog.p_key = createdNewComment.id;
      newAuditLog.newData = JSON.stringify(createdNewComment);
      newAuditLog.organizationId = req.userDetails.organizationId;
      this.auditLogService.createAuditLog(newAuditLog);
      return;
    } catch (error) {
      throw error;
    }
  }

  async findAllComments(listCommentsDto: ListCommentsDto) {
    try {
      const { page, limit, type, id } = listCommentsDto;

      const condition: any = { cache: false, where: {}, relations: { createdBy: true }, order: { ['createdAt']: 'DESC' } };
      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }

      switch (type) {
        case ECommentType.EXPENSE:
          condition.where.expense = {};
          condition.where.expense.id = id;
          break;
        case ECommentType.SALE:
          condition.where.sale = {};
          condition.where.sale.id = id;
          break;
        case ECommentType.BANK:
          condition.where.bankTransaction = {};
          condition.where.bankTransaction.id = id;
          break;
        case ECommentType.INVOICE:
          condition.where.invoiceId = id;
          break;
        case ECommentType.QUOTATION:
          condition.where.originalQuotationId = id;
          break;
        case ECommentType.EXPENSE_APPROVAL:
          condition.where.expenseApprovalId = id;
          break;
        default:
          throw new NotFoundException(responseMessage.requiredField('type'));
      }
      const [data, totalCount] = await this.commentMasterRepository.findAndCount(condition);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }
}

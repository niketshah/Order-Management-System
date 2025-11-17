import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AccomationOcrService } from 'src/accomation-ocr/accomation-ocr.service';
import { CreateOcrFileUploadDTO } from 'src/accomation-ocr/dto/create-ocr-file-upload.dto';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { S3Service } from 'src/common/service/s3.service';
import {
  EAccomationOcrFileUploadModule,
  EAuditType,
  EEventType,
  EExpenseApprovalProcessStatus,
  EExpenseApprovalStatus,
  EInvoiceType,
  EPageType,
  ESrNoSequenceType,
  EStatus,
} from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CreditService } from 'src/credit/credit.service';
import { Company } from 'src/entities/company.entity';
import { ExpenseApproval } from 'src/entities/expenseApproval.entity';
import { ExpenseApprovalFileUpload } from 'src/entities/expenseApprovalFileUpload.entity';
import { SrNoSequenceService } from 'src/sr-no-sequence/sr-no-sequence.service';
import { DataSource, EntityManager, In, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { CreateExpenseApprovalDto } from './dto/create-expense-approval.dto';
import { ExpenseApprovalHelperService } from './helper/expense-approval.helper.service';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { AuditLog } from 'src/entities/auditLog.entity';
import { ExpenseRule } from 'src/entities/expenseRule.entity';
import { ExpenseRuleApprover } from 'src/entities/expenseRuleApprover.entity';
import { ExpenseApprovalStatus } from 'src/entities/expenseApprovalStatus.entity';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { GetAllExpenseApprovalDto } from './dto/get-all-expense-approval.dto';
import { UpdateExpenseApprovalStatusDto } from './dto/update-expense-approval-status.dto';
import { DeleteExpenseApprovalDto } from './dto/delete-expense-approval.dto';
import path, { extname } from 'path';
import { UpdateExpenseApprovalDto } from './dto/update-expense-approval.dto';
import { ExpenseCategory } from 'src/entities/expenseCategory.entity';
import { ExpenseHelperService } from 'src/expense/helper/expense.helper.service';
import moment from 'moment';
import { SQSUtils } from 'src/common/utilities/sqs.utils';

@Injectable()
export class ExpenseApprovalService {
  constructor(
    private dataSource: DataSource,
    private readonly auditLogService: AuditLogService,
    private readonly creditService: CreditService,
    private readonly accomationOcrService: AccomationOcrService,
    private readonly expenseApprovalHelperService: ExpenseApprovalHelperService,
    private readonly s3Service: S3Service,
    private entityManager: EntityManager,
    private readonly srNoSequenceService: SrNoSequenceService,
    private readonly expenseHelperService: ExpenseHelperService,

    @InjectRepository(ExpenseApproval)
    private readonly expenseApprovalRepository: Repository<ExpenseApproval>,

    @InjectRepository(ExpenseApprovalFileUpload)
    private readonly expenseApprovalFileUploadRepository: Repository<ExpenseApprovalFileUpload>,

    @InjectRepository(ExpenseRule)
    private readonly expenseRuleRepository: Repository<ExpenseRule>,

    @InjectRepository(ExpenseRuleApprover)
    private readonly expenseRuleApproverRepository: Repository<ExpenseRuleApprover>,

    @InjectRepository(ExpenseApprovalStatus)
    private readonly expenseApprovalStatusRepository: Repository<ExpenseApprovalStatus>,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,

    @InjectRepository(ExpenseCategory)
    private readonly expenseCategoryRepository: Repository<ExpenseCategory>,
  ) {}

  async create(companyId: number, file: Express.Multer.File, createExpenseApprovalDto: CreateExpenseApprovalDto, req: any) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    if (createExpenseApprovalDto.categoryId) {
      const category = await this.expenseCategoryRepository.findOne({
        where: { id: createExpenseApprovalDto.categoryId, companyId, status: EStatus.ACTIVE },
        relations: { expenseCategoryUsers: true },
      });

      if (!category) {
        throw new NotFoundException(responseMessage.notFoundMessage('Expense Category'));
      }

      if (!category.isAllUserAccess && category.expenseCategoryUsers.findIndex(e => e.userId === req.userDetails.userId) === -1) {
        throw new NotFoundException(responseMessage.permissionDenied('create expense in this category'));
      }
    }

    const { ...expenseApprovalData } = createExpenseApprovalDto; // Extract expenseProducts from DTO
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.startTransaction();

      // Save ExpenseApproval
      const newExpenseApproval = new ExpenseApproval();
      Object.assign(newExpenseApproval, expenseApprovalData);
      /** Mark duplicate expense approval if it is duplicate */
      const isDuplicateExpenseFound = await this.expenseApprovalHelperService.checkDuplicateExpenseApproval(
        companyId,
        newExpenseApproval.invoiceDate,
        newExpenseApproval.partyName,
        newExpenseApproval.invoiceAmount,
      );
      if (isDuplicateExpenseFound) {
        newExpenseApproval.processStatus = EExpenseApprovalProcessStatus.DUPLICATE;
        newExpenseApproval.isDuplicate = true;
      } else {
        newExpenseApproval.processStatus = EExpenseApprovalProcessStatus.SAVED;
      }
      newExpenseApproval.companyId = companyId;
      newExpenseApproval.invoiceDate = moment(createExpenseApprovalDto?.invoiceDate).format('YYYY-MM-DD');
      newExpenseApproval.srNo = await this.srNoSequenceService.getNextSrNo(companyId, ESrNoSequenceType.EXPENSE_APPROVAL);
      newExpenseApproval.createdBy = req.userDetails.userId;
      newExpenseApproval.createdByIp = CommonUtils.getIpFromReq(req);

      if (file) {
        const company = await this.companyRepository.findOne({ where: { id: companyId }, relations: { userId: { organizationId: true }, organization: { ocrProvider: true } } });

        let fileS3Path: string;
        if (company) {
          fileS3Path = `${company.userId.organizationId.name}-${company.userId.organizationId.id}/${company.businessName}-${company.id}/${EAccomationOcrFileUploadModule.EXPENSE_APPROVAL}/${file.filename}`;
        } else {
          fileS3Path = `${company.organization.name}-${company.organization.id}/${EAccomationOcrFileUploadModule.EXPENSE_APPROVAL}/${file.filename}`;
        }

        newExpenseApproval.fileName = fileS3Path;
        await this.s3Service.uploadS3File(file, process.env.AWS_S3_BUCKET_NAME, fileS3Path);
      }
      const savedExpense = await queryRunner.manager.save(ExpenseApproval, newExpenseApproval);

      await queryRunner.commitTransaction();

      await this.srNoSequenceService.updateSrNo(companyId, ESrNoSequenceType.EXPENSE_APPROVAL);

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.CREATE;
      newAuditLog.entityName = this.expenseApprovalRepository.metadata.tableName;
      newAuditLog.p_key = savedExpense.id;
      newAuditLog.newData = JSON.stringify({ ...savedExpense });
      this.auditLogService.createAuditLog(newAuditLog);

      SQSUtils.createEvent({
        eventType: EEventType.ADDED,
        refId: savedExpense.id,
        refName: this.expenseApprovalRepository.metadata.tableName,
        userId: req.userDetails.userId,
        userName: req.userDetails.userDisplayName,
        companyId: companyId,
      });

      return { ...savedExpense };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async handleFile(file: Express.Multer.File, companyId: number, createOcrFileUploadDTO: CreateOcrFileUploadDTO, req: any) {
    if (!file) throw new BadRequestException(responseMessage.requiredField('File'));
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    const company = await this.companyRepository.findOne({ where: { id: companyId }, relations: { userId: { organizationId: true }, organization: { ocrProvider: true } } });

    if (!company) throw new NotFoundException(responseMessage.notFoundMessage('Company'));

    const { pageType, invoiceType, pageCount, fromPage, toPage } = createOcrFileUploadDTO;
    try {
      const credit = await this.creditService.getBalance(req, companyId);
      const multiPageCount = pageType === EPageType.MULTI_PAGE ? toPage - fromPage + 1 : pageCount;
      if (credit < multiPageCount) throw new ConflictException(responseMessage.sufficientBalance());

      if (pageType === EPageType.SINGLE_PAGE)
        await this.accomationOcrService.uploadSinglePageOcr(EAccomationOcrFileUploadModule.EXPENSE_APPROVAL, file, company.organization, createOcrFileUploadDTO, req, company);
      else if (pageType === EPageType.MULTI_PAGE && invoiceType == EInvoiceType.MULTIPLE_INVOICE)
        await this.accomationOcrService.uploadMultiPageMultiBillOcr(
          EAccomationOcrFileUploadModule.EXPENSE_APPROVAL,
          file,
          company.organization,
          createOcrFileUploadDTO,
          req,
          company,
        );
      else if (pageType === EPageType.MULTI_PAGE && invoiceType == EInvoiceType.SINGLE_INVOICE)
        await this.accomationOcrService.uploadMultiPageSingleBillOcr(
          EAccomationOcrFileUploadModule.EXPENSE_APPROVAL,
          file,
          company.organization,
          createOcrFileUploadDTO,
          req,
          company,
        );

      await this.entityManager.query('CALL updateCreditAvailable(?, ?)', [companyId, multiPageCount]);

      return;
    } catch (error) {
      throw error;
    }
  }

  async updateStatus(expenseApprovalId: number, updateExpenseApprovalStatusDto: UpdateExpenseApprovalStatusDto, req: ExtendedRequest) {
    const { userId } = req.userDetails;
    const { status, companyId, remarks } = updateExpenseApprovalStatusDto;

    // 1. Load expense approval
    const expenseApproval = await this.expenseApprovalRepository.findOne({
      where: { id: expenseApprovalId, companyId },
      relations: { expenseApprovalFileUpload: true, company: true },
    });
    if (!expenseApproval) throw new NotFoundException(responseMessage.notFoundMessage('Expense Approval'));
    if (!expenseApproval.categoryId) throw new NotFoundException('Please set category for this expense before approval');
    if ([EExpenseApprovalProcessStatus.APPROVED, EExpenseApprovalProcessStatus.REJECTED, EExpenseApprovalProcessStatus.PROCESSING].includes(expenseApproval.processStatus))
      throw new BadRequestException(`This expense is already ${expenseApproval.processStatus.toLowerCase()}`);

    // 2. Find rule
    const rule = await this.expenseRuleRepository.findOne({
      where: {
        companyId,
        categoryId: expenseApproval.categoryId,
        fromAmount: LessThanOrEqual(expenseApproval.invoiceAmount),
        toAmount: MoreThanOrEqual(expenseApproval.invoiceAmount),
      },
    });
    if (!rule) throw new BadRequestException(responseMessage.notFoundForGiven('Expense Rule', 'expense category and amount'));

    // 3. Find approver
    const approver = await this.expenseRuleApproverRepository.findOne({
      where: { expenseRuleId: rule.id, approverId: userId, companyId },
    });
    if (!approver) throw new ForbiddenException(responseMessage.permissionDenied('approve/reject this expense'));

    // 4. Ensure previous approvers approved
    // 4. Ensure all previous sequences (any approver) are approved
    const pendingPrevSequence = await this.expenseApprovalStatusRepository
      .createQueryBuilder('eas')
      .leftJoin('expense_rule_approvers', 'era', 'era.id = eas.expenseRuleApproverId')
      .where('eas.expenseApprovalId = :expenseApprovalId', { expenseApprovalId })
      .andWhere('era.sequenceNo < :seq', { seq: approver.sequenceNo })
      .andWhere('(era.expenseRuleId = :ruleId OR era.companyId = :companyId)', { ruleId: rule.id, companyId })
      .andWhere('eas.status <> :approved', { approved: EExpenseApprovalStatus.APPROVED })
      .getOne();

    if (pendingPrevSequence) {
      throw new BadRequestException('Previous approver has not approved yet');
    }

    // Prevent if someone from same sequence has already approved/rejected
    const existingFinalizedAction = await this.expenseApprovalStatusRepository
      .createQueryBuilder('eas')
      .leftJoin('expense_rule_approvers', 'era', 'era.id = eas.expenseRuleApproverId')
      .where('eas.expenseApprovalId = :expenseApprovalId', { expenseApprovalId })
      .andWhere('era.expenseRuleId = :ruleId', { ruleId: rule.id })
      .andWhere('era.sequenceNo = :seqNo', { seqNo: approver.sequenceNo })
      .andWhere('eas.status IN (:...statuses)', { statuses: [EExpenseApprovalStatus.APPROVED, EExpenseApprovalStatus.REJECTED] })
      .getOne();

    if (existingFinalizedAction) {
      throw new BadRequestException('An approver from your sequence has already approved/rejected this expense');
    }

    // 5. Upsert approval status
    let approvalStatus = await this.expenseApprovalStatusRepository.findOne({
      where: { expenseApprovalId, expenseRuleApproverId: approver.id },
    });

    if (approvalStatus && [EExpenseApprovalStatus.APPROVED, EExpenseApprovalStatus.REJECTED].includes(approvalStatus.status))
      throw new BadRequestException('You have already taken action on this expense');

    if (!approvalStatus) {
      approvalStatus = this.expenseApprovalStatusRepository.create({
        expenseApprovalId,
        expenseRuleApproverId: approver.id,
      });
    }

    approvalStatus.status = status;
    approvalStatus.actionBy = userId;
    approvalStatus.remarks = remarks;

    const savedApprovalStatus = await this.expenseApprovalStatusRepository.save(approvalStatus);

    // 6. Handle rejection
    if (status === EExpenseApprovalStatus.REJECTED) {
      await this.expenseApprovalRepository.update(expenseApprovalId, {
        processStatus: EExpenseApprovalProcessStatus.REJECTED,
      });
      SQSUtils.createEvent({
        eventType: EEventType.REJECTED,
        refId: expenseApprovalId,
        refName: this.expenseApprovalRepository.metadata.tableName,
        userId,
        userName: req.userDetails.userDisplayName,
        companyId,
      });
      return { message: responseMessage.rejectedMessage('Expense Approval') };
    }

    // 7. Handle approval and next approver
    const nextApprover = await this.expenseRuleApproverRepository
      .createQueryBuilder('era')
      .where('era.expenseRuleId = :ruleId', { ruleId: rule.id })
      .andWhere('era.sequenceNo > :seq', { seq: approver.sequenceNo })
      .orderBy('era.sequenceNo', 'ASC')
      .getOne();

    if (!nextApprover) {
      try {
        await this.expenseHelperService.convertExpenseApprovalToExpense(expenseApproval, req);
        await this.expenseApprovalRepository.update(expenseApprovalId, {
          processStatus: EExpenseApprovalProcessStatus.APPROVED,
        });
        SQSUtils.createEvent({
          eventType: EEventType.APPROVED,
          refId: expenseApprovalId,
          refName: this.expenseApprovalRepository.metadata.tableName,
          userId,
          userName: req.userDetails.userDisplayName,
          companyId,
        });
      } catch (error) {
        await this.expenseApprovalStatusRepository.delete(savedApprovalStatus);
        throw error;
      }
      return { message: responseMessage.approvedMessage('Expense Approval') };
    }

    return { message: 'Approval recorded, awaiting next approver' };
  }

  async findAllExpenseApproval(dto: GetAllExpenseApprovalDto, req: ExtendedRequest) {
    const {
      companyId,
      page = '1',
      limit = '10',
      searchInvoiceFromDate,
      searchInvoiceToDate,
      searchPartyName,
      searchFromInvoiceAmount,
      searchToInvoiceAmount,
      sortBy,
      sortOrder,
    } = dto;

    const { userId } = req.userDetails;

    const result = await this.dataSource.query(`CALL sp_get_all_expense_approvals(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
      companyId,
      userId,
      Number(page),
      Number(limit),
      searchInvoiceFromDate || null,
      searchInvoiceToDate || null,
      searchPartyName || null,
      searchFromInvoiceAmount || null,
      searchToInvoiceAmount || null,
      sortBy || 'createdAt',
      sortOrder || 'DESC',
      JSON.stringify(dto.categoryIds || []),
      JSON.stringify(dto.approverIds || []),
      JSON.stringify(dto.categoryFilters || []),
    ]);

    const finalData = result[1] || [];
    const data = await Promise.all(
      finalData.map(async item => {
        const obj = {
          ...item,
          S3BucketFileLocation: null,
        };
        if (item.fileName) {
          const url = await this.s3Service.getFilePathFromUrl(item.fileName, process.env.AWS_S3_BUCKET_NAME, 10000);
          obj.S3BucketFileLocation = url;
        }
        return obj;
      }),
    );

    return {
      totalCount: result[0][0]?.totalCount || 0,
      data,
    };
  }

  async delete(deleteExpenseApprovalDto: DeleteExpenseApprovalDto): Promise<void> {
    try {
      const { id, companyId } = deleteExpenseApprovalDto;

      const expenseApproval = await this.expenseApprovalRepository.find({
        cache: false,
        where: { id: In(id), company: { id: companyId } },
        select: { id: true, expenseApprovalFileUploadId: true },
      });

      if (expenseApproval.length === 0) throw new NotFoundException(responseMessage.notFoundForGiven('Expense Approval', 'IDs'));

      const expenseApprovalId = [];
      const expenseApprovalFileUploadId = [];

      expenseApproval.map(e => {
        expenseApprovalId.push(e.id);
        if (e.expenseApprovalFileUploadId) {
          expenseApprovalFileUploadId.push(e.expenseApprovalFileUploadId);
        }
      });

      await this.expenseApprovalRepository.softDelete({ id: In(expenseApprovalId) });

      if (expenseApprovalFileUploadId.length) {
        await this.expenseApprovalFileUploadRepository.softDelete({ id: In(expenseApprovalFileUploadId) });
      }

      return;
    } catch (error) {
      throw error;
    }
  }

  async findById(companyId: number, id: number, req: any): Promise<ExpenseApproval> {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
      const data = await this.expenseApprovalRepository.findOne({
        where: { id, companyId },
        relations: { expenseApprovalFileUpload: true },
      });
      if (!data) {
        throw new ConflictException(responseMessage.notFoundMessage('Expense Approval'));
      }

      if (data.expenseApprovalFileUpload) {
        data['path'] = await this.s3Service.getFilePathFromUrl(data.expenseApprovalFileUpload.fileName, process.env.AWS_S3_BUCKET_NAME, 10000);
        data['fileExtension'] = extname(data.expenseApprovalFileUpload.fileName);
      }
      return data;
    } catch (error) {
      throw error;
    }
  }

  async update(companyId: number, id: number, updateExpenseApprovalDto: UpdateExpenseApprovalDto, req: any): Promise<ExpenseApproval> {
    /** Update expense info */
    const updatedExpenseApprovalInfo = await this.expenseApprovalHelperService.updateExpenseApproval(companyId, id, updateExpenseApprovalDto, req);

    SQSUtils.createEvent({
      eventType: EEventType.UPDATED,
      refId: updatedExpenseApprovalInfo.id,
      refName: this.expenseApprovalRepository.metadata.tableName,
      userId: req.userDetails.userId,
      userName: req.userDetails.userDisplayName,
      companyId: companyId,
    });
    return updatedExpenseApprovalInfo;
  }

  async reUploadInvoice(companyId: number, id: number, req: any): Promise<void> {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
      const errorRecord = await this.expenseApprovalRepository.findOne({
        where: { companyId, processStatus: EExpenseApprovalProcessStatus.ERROR, id: id },
        relations: { expenseApprovalFileUpload: true, company: { organization: { ocrProvider: true } } },
      });
      if (!errorRecord) throw new NotFoundException(responseMessage.notFoundMessage('Sales'));
      const userId = req.userDetails.userId;
      const { pageType, fromPage, toPage, pageCount } = errorRecord.expenseApprovalFileUpload;
      const ocrProvider = errorRecord.company.organization.ocrProvider.actualValue;

      const UPLOADS_DIR = process.env.UPLOADS_DIR || 'uploads';
      const filePath = path.join(UPLOADS_DIR, 'reuploads');
      const file = await this.s3Service.downloadFileFromS3(
        process.env.AWS_S3_BUCKET_NAME,
        errorRecord.expenseApprovalFileUpload.fileName,
        filePath,
        errorRecord.expenseApprovalFileUpload.originalFileName,
      );

      await this.accomationOcrService.saveAccomationOcrJob(
        file,
        errorRecord.company.organization.id,
        companyId,
        userId,
        ocrProvider,
        req,
        null,
        null,
        null,
        errorRecord.expenseApprovalFileUploadId,
      );
      await this.expenseApprovalRepository.update({ id: errorRecord.id }, { processStatus: EExpenseApprovalProcessStatus.PROCESSING });
      const multiPageCount = pageType === EPageType.MULTI_PAGE ? toPage - fromPage + 1 : pageCount;
      await this.entityManager.query('CALL updateCreditAvailable(?, ?)', [companyId, multiPageCount]);
      CommonUtils.removeFile(file);
    } catch (error) {
      console.log(error);
      throw new ConflictException(responseMessage.errorOccurred('re-uploading Expense Approval'));
    }
  }
}

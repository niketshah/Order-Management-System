import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { EAuditType, EEventType, EExpenseApprovalProcessStatus, EInvoiceSource, ESrNoSequenceType, EStatus } from 'src/common/utilities/db.utils';
import { ExpenseApproval } from 'src/entities/expenseApproval.entity';
import { ExpenseApprovalFileUpload } from 'src/entities/expenseApprovalFileUpload.entity';
import { SrNoSequenceService } from 'src/sr-no-sequence/sr-no-sequence.service';
import { DataSource, Repository } from 'typeorm';
import { CreateExpenseApprovalDto } from '../dto/create-expense-approval.dto';
import { IResponseData } from 'src/common/models/accomationOcr.model';
import { CreateOcrFileUploadDTO } from 'src/accomation-ocr/dto/create-ocr-file-upload.dto';
import { Company } from 'src/entities/company.entity';
import { UpdateExpenseApprovalDto } from '../dto/update-expense-approval.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import moment from 'moment';
import { AuditLog } from 'src/entities/auditLog.entity';
import { ExpenseCategory } from 'src/entities/expenseCategory.entity';
import { SQSUtils } from 'src/common/utilities/sqs.utils';

@Injectable()
export class ExpenseApprovalHelperService {
  constructor(
    private dataSource: DataSource,
    private readonly auditLogService: AuditLogService,
    private readonly srNoSequenceService: SrNoSequenceService,

    @InjectRepository(ExpenseApprovalFileUpload)
    private readonly expenseApprovalFileUploadRepository: Repository<ExpenseApprovalFileUpload>,

    @InjectRepository(ExpenseApproval)
    private readonly expenseApprovalRepository: Repository<ExpenseApproval>,

    @InjectRepository(ExpenseCategory)
    private readonly expenseCategoryRepository: Repository<ExpenseCategory>,
  ) {}

  /**
   * this method is help to create expense approval file upload entity and save it into ExpenseApprovalFileUpload table it will called from accomation job hook when user upload file
   * @param fileS3Path
   * @param file
   * @param createOcrFileUploadDTO
   * @param company
   * @param req
   * @returns
   */
  async saveExpenseApprovalFileUpload(fileS3Path: string, file: Express.Multer.File, createOcrFileUploadDTO: CreateOcrFileUploadDTO, company: Company, req: any) {
    if (createOcrFileUploadDTO.categoryId) {
      const category = await this.expenseCategoryRepository.findOne({
        where: { id: createOcrFileUploadDTO.categoryId, companyId: company.id, status: EStatus.ACTIVE },
        relations: { expenseCategoryUsers: true },
      });
      if (!category) {
        throw new NotFoundException(responseMessage.notFoundMessage('Expense Category'));
      }
      if (!category.isAllUserAccess && category.expenseCategoryUsers.findIndex(e => e.userId === req.userDetails.userId) === -1) {
        throw new NotFoundException(responseMessage.permissionDenied('create expense in this category'));
      }
    }
    const userIpAddress = CommonUtils.getIpFromReq(req);

    const newExpenseFileUpload = new ExpenseApprovalFileUpload();
    newExpenseFileUpload.fileName = fileS3Path;
    newExpenseFileUpload.originalFileName = file.originalname;
    newExpenseFileUpload.fileType = createOcrFileUploadDTO.fileType;
    newExpenseFileUpload.pageType = createOcrFileUploadDTO.pageType;
    newExpenseFileUpload.invoiceType = createOcrFileUploadDTO.invoiceType;
    newExpenseFileUpload.pageCount = createOcrFileUploadDTO.pageCount;
    newExpenseFileUpload.fromPage = createOcrFileUploadDTO.fromPage;
    newExpenseFileUpload.toPage = createOcrFileUploadDTO.toPage;
    newExpenseFileUpload.company = company;
    newExpenseFileUpload.createdBy = req.userDetails.userId;
    newExpenseFileUpload.documentId = `${company.id}${new Date().getTime()}`;
    newExpenseFileUpload.createdByIp = userIpAddress;

    const savedExpenseApprovalFileInfo = await this.expenseApprovalFileUploadRepository.save(newExpenseFileUpload);

    // Step 3: Save expense approval in ExpenseApproval Table with process status PROCESSING
    const newExpense = new ExpenseApproval();
    newExpense.company = company;
    newExpense.processStatus = EExpenseApprovalProcessStatus.PROCESSING;
    newExpense.createdBy = req.userDetails.userId;
    newExpense.source = EInvoiceSource.OCR;
    newExpense.expenseApprovalFileUpload = savedExpenseApprovalFileInfo;
    newExpense.categoryId = createOcrFileUploadDTO.categoryId || null;
    newExpense.srNo = await this.srNoSequenceService.getNextSrNo(company.id, ESrNoSequenceType.EXPENSE_APPROVAL);
    newExpense.createdByIp = userIpAddress;
    const savedExpenseApprovalInfo = await this.expenseApprovalRepository.save(newExpense);

    SQSUtils.createEvent({
      eventType: EEventType.UPLOADED,
      refId: savedExpenseApprovalInfo.id,
      refName: this.expenseApprovalRepository.metadata.tableName,
      userId: req.userDetails.userId,
      userName: req.userDetails.userDisplayName,
      companyId: company?.id,
    });

    await this.srNoSequenceService.updateSrNo(company.id, ESrNoSequenceType.EXPENSE_APPROVAL);

    return { savedExpenseApprovalFileInfo, savedExpenseApprovalInfo };
  }

  /**
   * this method is help to set processStatus=error it will called from accomation job hook when user upload file
   * @param savedExpenseApprovalInfo
   * @returns
   */
  async setExpenseApprovalErrorStatus(savedExpenseApprovalInfo: ExpenseApproval) {
    savedExpenseApprovalInfo.processStatus = EExpenseApprovalProcessStatus.ERROR;
    return this.expenseApprovalRepository.save(savedExpenseApprovalInfo);
  }

  /**
   * this method convert accomation response into CreateExpenseApprovalDto and it will called from accomation job hook when user upload file
   * @param companyId
   * @param ocrResponse
   * @returns
   */
  async convertOcrResponseToExpenseApproval(companyId: number, ocrResponse: IResponseData, preSelectedCategoryId: number): Promise<CreateExpenseApprovalDto> {
    const expenseDto: CreateExpenseApprovalDto = {} as CreateExpenseApprovalDto;
    expenseDto.processStatus = EExpenseApprovalProcessStatus.UPLOADED;
    expenseDto.invoiceDate = CommonUtils.validateAndFormatDate(ocrResponse?.invoice_details?.invoice_date);
    expenseDto.partyName = ocrResponse?.seller_details?.seller_name;
    expenseDto.invoiceAmount = CommonUtils.extractNumericValues(ocrResponse?.invoice_details?.invoice_value) || 0;
    const partyGSTINFromOCR = ocrResponse?.seller_details?.seller_gst;
    if (!preSelectedCategoryId && (expenseDto.partyName || partyGSTINFromOCR)) {
      await this.setExpenseApprovalCategory(companyId, partyGSTINFromOCR, expenseDto.partyName, expenseDto);
    }
    return expenseDto;
  }

  /**
   * @description this method is calling from accomation OCR Job Webhook and will convert parsedData into our ExpenseApproval Payload.
   * @param expenseApprovalFileUploadId
   * @param parsedData data which we got from accomation OCR
   * @returns
   */
  async processInvoiceFromAccomationOcrJob(expenseApprovalFileUploadId: number, parsedData: any, isError: boolean, req: any) {
    /** File ExpenseApproval by expenseApprovalFileUploadId*/
    const expenseApproval = await this.expenseApprovalRepository.findOne({ where: { expenseApprovalFileUploadId } });

    /** if we found expenseApproval then we need to update our data based on parsedData*/
    if (expenseApproval) {
      if (isError) {
        /** update processStatus to error if there is any error while fetching data from ocr */
        expenseApproval.processStatus = EExpenseApprovalProcessStatus.ERROR;
        this.expenseApprovalRepository.save(expenseApproval);
      } else if (parsedData) {
        /** Save ParsedData into ExpenseApproval File Upload */

        /** Convert OCR Payload to ExpenseApproval Payload */
        const expenseDto = await this.convertOcrResponseToExpenseApproval(expenseApproval.companyId, parsedData, expenseApproval.categoryId);

        /** Update ExpenseApproval */
        await this.updateExpenseApproval(expenseApproval.companyId, expenseApproval.id, expenseDto, req);
      }
    }
    return;
  }

  /**
   * this method is a common function which will update existing expense approval
   * it will call from expense approval update api and accomation job hook when user upload file
   * @param companyId
   * @param id
   * @param updateExpenseApprovalDto
   * @param req
   * @returns
   */
  async updateExpenseApproval(companyId: number, id: number, updateExpenseApprovalDto: UpdateExpenseApprovalDto, req: any) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { ...updateData } = updateExpenseApprovalDto;

      if (updateData.invoiceDate) {
        updateData.invoiceDate = moment(updateData.invoiceDate).format('YYYY-MM-DD HH:mm:ss');
      }
      // Fetch the existing expenseApproval and related entities
      const expenseApproval = await this.expenseApprovalRepository.findOne({
        where: { id, companyId: companyId },
      });

      if (!expenseApproval) {
        throw new NotFoundException(responseMessage.notFoundForGiven('Expense Approval Invoice', 'ID'));
      }

      // Store old data for audit logging
      const oldExpenseApproval = Object.assign({}, expenseApproval);

      // Update main expenseApproval data
      Object.assign(expenseApproval, updateData);
      expenseApproval.processStatus = updateData.processStatus ? updateData.processStatus : EExpenseApprovalProcessStatus.SAVED;
      expenseApproval.updatedByIp = CommonUtils.getIpFromReq(req);
      expenseApproval.updatedBy = req.userDetails.userId;

      /** Start Transaction */
      await queryRunner.startTransaction();

      const updatedExpense = await queryRunner.manager.save(ExpenseApproval, expenseApproval);

      await queryRunner.commitTransaction();

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.UPDATE;
      newAuditLog.entityName = this.expenseApprovalRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(updatedExpense);
      newAuditLog.oldData = JSON.stringify(oldExpenseApproval);
      this.auditLogService.createAuditLog(newAuditLog);

      return updatedExpense;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error updating expense approval:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * This method will help to find duplicate expense approval based on invoiceDate, grandTotal
   * @param invoiceNo
   * @param invoiceDate
   * @param grandTotal
   * @param companyId
   * @returns
   */
  async checkDuplicateExpenseApproval(companyId: number, invoiceDate: string, partyName: string, invoiceAmount: number): Promise<boolean> {
    if (invoiceDate && partyName && invoiceAmount) {
      const formattedDate = new Date(invoiceDate).toISOString().split('T')[0]; // '2025-10-07'

      const duplicateInvoiceInfo = await this.expenseApprovalRepository.findOne({
        where: {
          companyId: companyId,
          invoiceDate: formattedDate,
          partyName: partyName,
          invoiceAmount: invoiceAmount,
        },
        select: { id: true },
      });
      return !!duplicateInvoiceInfo;
    }
    return false;
  }

  /**
   * Find category based on party GSTIN or Ledger name (case-insensitive for party name)
   */
  async setExpenseApprovalCategory(companyId: number, partyGSTINFromOCR: string | null, partyName: string | null, createExpenseApprovalDto: CreateExpenseApprovalDto) {
    let categories: ExpenseCategory[] = [];

    // 1. Try GSTIN first if available
    if (partyGSTINFromOCR) {
      categories = await this.expenseCategoryRepository
        .createQueryBuilder('category')
        .where('category.companyId = :companyId', { companyId })
        .andWhere('JSON_CONTAINS(JSON_EXTRACT(category.parties, "$[*].partyGSTIN"), :partyGSTIN)', { partyGSTIN: `"${partyGSTINFromOCR}"` })
        .getMany();
    }

    // 2. If nothing found by GSTIN, try Ledger name (case-insensitive)
    if (!categories.length && partyName) {
      categories = await this.expenseCategoryRepository
        .createQueryBuilder('category')
        .where('category.companyId = :companyId', { companyId })
        .andWhere(
          'EXISTS (SELECT 1 FROM JSON_TABLE(category.parties, "$[*]" COLUMNS(partyLedger VARCHAR(255) PATH "$.partyLedger")) jt WHERE LOWER(jt.partyLedger) = LOWER(:ledger))',
          { ledger: partyName },
        )
        .getMany();
    }

    // 3. Update DTO based on result
    if (categories.length === 1) {
      createExpenseApprovalDto.categoryId = categories[0].id;
      createExpenseApprovalDto.isCategoryAutoMapped = true;
    } else if (categories.length > 1) {
      const categoryNames = categories.map(c => c.name).join(', ');
      createExpenseApprovalDto.categoryWarningMsg = `Multiple categories found: ${categoryNames}`;
    }

    return createExpenseApprovalDto;
  }
}

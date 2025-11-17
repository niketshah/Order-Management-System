import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Expense } from 'src/entities/expense.entity';
import { ExpenseTdsDetails } from 'src/entities/expenseTdsDetails.entity';
import { ExpenseGstDetails } from 'src/entities/expenseGstDetails.entity';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { GetAllExpenseDto } from './dto/get-all-expense.dto';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { AuditLog } from 'src/entities/auditLog.entity';
import {
  EAuditType,
  EExpenseProcessStatus,
  EExpenseType,
  EAccomationOcrFileUploadModule,
  EInvoiceSource,
  EInvoiceType,
  EPageType,
  ESrNoSequenceType,
  EEventType,
} from 'src/common/utilities/db.utils';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExpenseDetail } from 'src/entities/expenseDetail.entity';
import { ExpenseAddItemDetail } from 'src/entities/expenseAddItemDetail.entity';
import { CreateOcrFileUploadDTO } from '../accomation-ocr/dto/create-ocr-file-upload.dto';
import { CreditService } from 'src/credit/credit.service';
import { AccomationOcrService } from 'src/accomation-ocr/accomation-ocr.service';
import { Company } from 'src/entities/company.entity';
import { ExpenseHelperService } from './helper/expense.helper.service';
import { CommonConstants } from 'src/common/constants/common.constant';
import { S3Service } from 'src/common/service/s3.service';
import { ExpenseTcsDetails } from 'src/entities/expenseTcsDetails.entity';
import { ExpenseFileUpload } from 'src/entities/expenseFileUpload.entity';
import { DeleteExpenseDto } from './dto/delete-expense..dto';
import { UpdateExpenseStatusDto } from './dto/update-expense-status.dto';
import { ActiveInactiveExpenseStatusDto } from './dto/active-inactive-expense.dto';
import path, { extname } from 'path';
import moment from 'moment';
import { GetAllBulkExpenseDto } from './dto/get-all-bulk-expense.dto';
import { UpdateBulkExpenseDto, UpdateExpenseDetailsDto } from './dto/update-bulk-expense.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { UpdateManyExpenseDto } from './dto/update-many-expenses.dto';
import { SrNoSequenceService } from 'src/sr-no-sequence/sr-no-sequence.service';
import { SQSUtils } from 'src/common/utilities/sqs.utils';
import { SetDefaultAndMapManyExpenseDto } from './dto/set-default-and-map-many-expenses.dto';

@Injectable()
export class ExpenseService {
  constructor(
    private dataSource: DataSource,
    private readonly auditLogService: AuditLogService,
    private readonly creditService: CreditService,
    private readonly accomationOcrService: AccomationOcrService,
    private readonly expenseHelperService: ExpenseHelperService,
    private readonly s3Service: S3Service,
    private entityManager: EntityManager,
    private readonly srNoSequenceService: SrNoSequenceService,

    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,

    @InjectRepository(ExpenseFileUpload)
    private readonly expenseFileUploadRepository: Repository<ExpenseFileUpload>,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  async create(companyId: number, createExpenseDto: CreateExpenseDto, req: any) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    const { expenseDetails, expenseAddItemDetails, expenseTdsDetails, expenseTcsDetails, expenseGstDetails, ...expenseData } = createExpenseDto; // Extract expenseProducts from DTO
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.startTransaction();

      // Save Expense
      const newExpense = new Expense();
      Object.assign(newExpense, expenseData);
      /** Mark duplicate expense if it is duplicate */
      const isDuplicateExpenseFound = await this.expenseHelperService.checkDuplicateExpense(companyId, newExpense.invoiceNo, newExpense.invoiceDate, newExpense.partyName);
      if (isDuplicateExpenseFound) {
        newExpense.processStatus = EExpenseProcessStatus.DUPLICATE;
        newExpense.isDuplicate = true;
      }
      newExpense.companyId = companyId;
      newExpense.srNo = await this.srNoSequenceService.getNextSrNo(companyId, ESrNoSequenceType.EXPENSE);
      newExpense.createdBy = req.userDetails.userId;
      newExpense.createdByIp = CommonUtils.getIpFromReq(req);

      const savedExpense = await queryRunner.manager.save(Expense, newExpense);

      // Batch Insert ExpenseDetail
      if (expenseDetails?.length > 0) {
        const expenseDetailToInsert = expenseDetails.map(item => {
          const newExpenseDetail = new ExpenseDetail();
          Object.assign(newExpenseDetail, item);
          newExpenseDetail.expenseId = savedExpense.id;
          return newExpenseDetail;
        });
        await queryRunner.manager.save(ExpenseDetail, expenseDetailToInsert);
      }

      // Batch Insert ExpenseAddItemDetail
      if (expenseAddItemDetails?.length > 0) {
        const expenseAddItemDetailsToInsert = expenseAddItemDetails.map(item => {
          const newExpenseAddItemDetail = new ExpenseAddItemDetail();
          Object.assign(newExpenseAddItemDetail, item);
          newExpenseAddItemDetail.expenseId = savedExpense.id;
          return newExpenseAddItemDetail;
        });
        await queryRunner.manager.save(ExpenseAddItemDetail, expenseAddItemDetailsToInsert);
      }

      // Batch Insert expenseTdsDetails
      if (expenseTdsDetails.length > 0) {
        const expenseTdsDetailsToInsert = expenseTdsDetails.map(item => {
          const newExpenseTdsDetails = new ExpenseTdsDetails();
          Object.assign(newExpenseTdsDetails, item);
          newExpenseTdsDetails.expenseId = savedExpense.id;
          return newExpenseTdsDetails;
        });
        await queryRunner.manager.save(ExpenseTdsDetails, expenseTdsDetailsToInsert);
      }

      // Batch Insert expenseTcsDetails
      if (expenseTcsDetails.length > 0) {
        const expenseTcsDetailsToInsert = expenseTcsDetails.map(item => {
          const newExpenseTcsDetails = new ExpenseTcsDetails();
          Object.assign(newExpenseTcsDetails, item);
          newExpenseTcsDetails.expenseId = savedExpense.id;
          return newExpenseTcsDetails;
        });
        await queryRunner.manager.save(ExpenseTcsDetails, expenseTcsDetailsToInsert);
      }

      // Batch Insert GstDetails
      if (expenseGstDetails?.length > 0) {
        const gstToInsert = expenseGstDetails.map(item => {
          const newExpenseGstDetails = new ExpenseGstDetails();
          Object.assign(newExpenseGstDetails, item);
          newExpenseGstDetails.expenseId = savedExpense.id;
          return newExpenseGstDetails;
        });
        await queryRunner.manager.save(ExpenseGstDetails, gstToInsert);
      }

      await queryRunner.commitTransaction();

      await this.srNoSequenceService.updateSrNo(companyId, ESrNoSequenceType.EXPENSE);

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.CREATE;
      newAuditLog.entityName = this.expenseRepository.metadata.tableName;
      newAuditLog.p_key = savedExpense.id;
      newAuditLog.newData = JSON.stringify({ ...savedExpense });
      this.auditLogService.createAuditLog(newAuditLog);

      SQSUtils.createEvent({
        eventType: EEventType.ADDED,
        refId: savedExpense.id,
        refName: this.expenseRepository.metadata.tableName,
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
        await this.accomationOcrService.uploadSinglePageOcr(EAccomationOcrFileUploadModule.EXPENSE, file, company.organization, createOcrFileUploadDTO, req, company);
      else if (pageType === EPageType.MULTI_PAGE && invoiceType == EInvoiceType.MULTIPLE_INVOICE)
        await this.accomationOcrService.uploadMultiPageMultiBillOcr(EAccomationOcrFileUploadModule.EXPENSE, file, company.organization, createOcrFileUploadDTO, req, company);
      else if (pageType === EPageType.MULTI_PAGE && invoiceType == EInvoiceType.SINGLE_INVOICE)
        await this.accomationOcrService.uploadMultiPageSingleBillOcr(EAccomationOcrFileUploadModule.EXPENSE, file, company.organization, createOcrFileUploadDTO, req, company);

      await this.entityManager.query('CALL updateCreditAvailable(?, ?)', [companyId, multiPageCount]);
      return;
    } catch (error) {
      throw error;
    }
  }

  async findAllExpense(getAllExpenseDto: GetAllExpenseDto) {
    try {
      const {
        companyId,
        page,
        limit,
        searchInvoiceNumber,
        searchInvoiceFromDate,
        searchInvoiceToDate,
        searchPartyName,
        searchFromBaseTotal,
        searchToBaseTotal,
        searchFromSubTotal,
        searchToSubTotal,
        searchFromTcsTotal,
        searchToTcsTotal,
        sortBy,
        sortOrder,
        type,
      } = getAllExpenseDto;

      const queryBuilder = this.expenseRepository
        .createQueryBuilder('expense')
        .where('expense.companyId = :companyId', { companyId: companyId })
        .andWhere('expense.source != :source', { source: EInvoiceSource.BULK })
        .leftJoinAndSelect('expense.expenseFileUpload', 'expenseFileUpload') // Keep the left join
        .leftJoinAndSelect('expenseFileUpload.accomationOcrJob', 'accomationOcrJob') // Keep the left join with expenseFileUpload.accomationOcrJob
        .leftJoinAndSelect('expense.createdByUser', 'createdByUser') // Keep the left join with user
        .select([
          'expenseFileUpload.originalFileName',
          'expenseFileUpload.fileName',
          'expenseFileUpload.fileType',
          'accomationOcrJob.jobStatus',
          'accomationOcrJob.jobId',
          'expense.id',
          'expense.source',
          'expense.status',
          'expense.invoiceDate',
          'expense.invoiceNo',
          'expense.partyName',
          'expense.baseTotal',
          'expense.subTotal',
          'expense.CGST',
          'expense.SGST',
          'expense.IGST',
          'expense.grandTotal',
          'expense.TCS',
          'expense.TDS',
          'createdByUser.displayName',
          'expense.createdAt',
          'expense.updatedAt',
          'expense.processStatus',
          'expense.expenseType',
          'expense.errorMsg',
          'expense.isDuplicate',
          'expense.documentId',
          'expense.srNo',
        ]);

      // Add conditions based on the type
      switch (type) {
        case 'inbox':
          queryBuilder.andWhere('expense.processStatus IN (:...statuses)', {
            statuses: CommonConstants.EXPENSE_STATUS_TYPE.INBOX,
          });
          break;
        case 'review':
          queryBuilder.andWhere('expense.processStatus IN (:...statuses)', {
            statuses: CommonConstants.EXPENSE_STATUS_TYPE.REVIEW,
          });
          break;
        case 'archive':
          queryBuilder.andWhere('expense.processStatus IN (:...statuses)', {
            statuses: CommonConstants.EXPENSE_STATUS_TYPE.ARCHIVED,
          });
          break;
        default:
          break;
      }

      // Add search filters
      if (searchInvoiceNumber) {
        queryBuilder.andWhere('expense.invoiceNo LIKE :invoiceNo', { invoiceNo: `%${searchInvoiceNumber}%` });
      }
      if (searchInvoiceFromDate || searchInvoiceToDate) {
        const fromDate1 = searchInvoiceFromDate ? moment(searchInvoiceFromDate).format('YYYY-MM-DD') : null;
        const toDate1 = searchInvoiceToDate ? moment(searchInvoiceToDate).format('YYYY-MM-DD') : null;
        if (fromDate1 && toDate1) {
          queryBuilder.andWhere('expense.invoiceDate BETWEEN :fromDate AND :toDate', { fromDate: fromDate1, toDate: toDate1 });
        } else if (fromDate1) {
          queryBuilder.andWhere('expense.invoiceDate >= :fromDate', { fromDate: fromDate1 });
        } else if (toDate1) {
          queryBuilder.andWhere('expense.invoiceDate <= :toDate', { toDate: toDate1 });
        }
      }
      if (searchPartyName) {
        queryBuilder.andWhere('expense.partyName LIKE :partyName', { partyName: `%${searchPartyName}%` });
      }

      if (searchFromBaseTotal && searchToBaseTotal) {
        queryBuilder.andWhere('expense.baseTotal BETWEEN :fromBaseTotal AND :toBaseTotal', { fromBaseTotal: +searchFromBaseTotal, toBaseTotal: +searchToBaseTotal });
      }
      if (searchFromSubTotal && searchToSubTotal) {
        queryBuilder.andWhere('expense.subTotal BETWEEN :fromSubTotal AND :toSubTotal', { fromSubTotal: +searchFromSubTotal, toSubTotal: +searchToSubTotal });
      }
      if (searchFromTcsTotal && searchToTcsTotal) {
        queryBuilder.andWhere('expense.TCS BETWEEN :fromTcsValue AND :toTcsValue', { fromTcsValue: +searchFromTcsTotal, toTcsValue: +searchToTcsTotal });
      }

      const sortableColumns = [
        'originalFileName',
        'invoiceDate',
        'invoiceNo',
        'total',
        'partyName',
        'baseTotal',
        'subTotal',
        'CGST',
        'SGST',
        'IGST',
        'TCS',
        'processStatus',
        'grandTotal',
        'createdAt',
      ];
      if (sortableColumns.includes(sortBy)) {
        const columnPrefix = ['originalFileName'].includes(sortBy) ? 'expenseFileUpload' : 'expense';
        queryBuilder.orderBy(`${columnPrefix}.${sortBy}`, sortOrder);
      } else {
        // Default sorting if column is not recognized
        queryBuilder.orderBy('expense.id', 'DESC');
      }

      // Pagination
      if (page && limit) {
        queryBuilder.skip((+page - 1) * +limit).take(+limit);
      }

      const [finalData, totalCount] = await queryBuilder.getManyAndCount();

      const data = await Promise.all(
        finalData.map(async item => {
          const obj = {
            ...item,
            S3BucketFileLocation: null,
            originalFileName: item.expenseFileUpload?.originalFileName || null,
            fileType: item.expenseFileUpload?.fileType || null,
            jobId: null,
            jobStatus: null,
          };
          delete obj.expenseFileUpload;
          if (item.expenseFileUpload) {
            const url = await this.s3Service.getFilePathFromUrl(item.expenseFileUpload.fileName, process.env.AWS_S3_BUCKET_NAME, 10000);
            obj.S3BucketFileLocation = url;
            if (item.expenseFileUpload.accomationOcrJob) {
              obj.jobId = item.expenseFileUpload.accomationOcrJob.jobId;
              obj.jobStatus = item.expenseFileUpload.accomationOcrJob.jobStatus;
            }
          }
          return obj;
        }),
      );

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async findAllBulkExpense(getAllExpenseDto: GetAllBulkExpenseDto) {
    try {
      const {
        companyId,
        fileId,
        page,
        limit,
        searchInvoiceNumber,
        searchBaseAmountFrom,
        searchBaseAmountTo,
        searchCGSTRate,
        searchIGSTRate,
        searchInvoiceDateFrom,
        searchInvoiceDateTo,
        searchNarration,
        searchPartyGSTIN,
        searchPartyLedgerGUID,
        searchPurchaseExpenseLedgerGUID,
        searchPurchaseExpenseName,
        expenseType,
        searchAdditionalLedger,
        searchAdditionalLedgerGUID,
        searchStockLedger,
        searchStockLedgerGUID,
        searchSGSTRate,
        searchTCSRate,
        searchTDSRate,
        searchTotalAmountFrom,
        searchTotalAmountTo,
        searchPartyName,
        sortBy,
        sortOrder,
        type,
        search,
      } = getAllExpenseDto;

      const queryBuilder = this.expenseRepository
        .createQueryBuilder('expense')
        .where('expense.companyId = :companyId', { companyId: companyId })
        .andWhere('expense.bulkFileId = :fileId', { fileId: fileId })
        .leftJoinAndSelect('expense.expenseDetails', 'expenseDetails')
        .leftJoinAndSelect('expense.expenseTdsDetails', 'expenseTdsDetails')
        .leftJoinAndSelect('expense.expenseTcsDetails', 'expenseTcsDetails')
        .select();

      // Add conditions based on the type
      switch (type) {
        case 'inbox':
          queryBuilder.andWhere('expense.processStatus IN (:...statuses)', {
            statuses: CommonConstants.EXPENSE_STATUS_TYPE.INBOX,
          });
          break;
        case 'review':
          queryBuilder.andWhere('expense.processStatus IN (:...statuses)', {
            statuses: CommonConstants.EXPENSE_STATUS_TYPE.REVIEW,
          });
          break;
        case 'archive':
          queryBuilder.andWhere('expense.processStatus IN (:...statuses)', {
            statuses: CommonConstants.EXPENSE_STATUS_TYPE.ARCHIVED,
          });
          break;
        default:
          break;
      }

      // Add search filters
      if (searchInvoiceNumber) {
        queryBuilder.andWhere('expense.invoiceNo LIKE :invoiceNo', { invoiceNo: `%${searchInvoiceNumber}%` });
      }
      if (searchInvoiceDateFrom || searchInvoiceDateTo) {
        const fromDate1 = searchInvoiceDateFrom ? moment(searchInvoiceDateFrom).format('YYYY-MM-DD') : null;
        const toDate1 = searchInvoiceDateTo ? moment(searchInvoiceDateTo).format('YYYY-MM-DD') : null;
        if (fromDate1 && toDate1) {
          queryBuilder.andWhere('expense.invoiceDate BETWEEN :fromDate AND :toDate', { fromDate: fromDate1, toDate: toDate1 });
        } else if (fromDate1) {
          queryBuilder.andWhere('expense.invoiceDate >= :fromDate', { fromDate: fromDate1 });
        } else if (toDate1) {
          queryBuilder.andWhere('expense.invoiceDate <= :toDate', { toDate: toDate1 });
        }
      }
      if (searchPartyName) {
        queryBuilder.andWhere('expense.partyName LIKE :partyName', { partyName: `%${searchPartyName}%` });
      }

      if (searchNarration) {
        queryBuilder.andWhere('expense.narration LIKE :narration', { narration: `%${searchNarration}%` });
      }

      if (searchPartyGSTIN) {
        queryBuilder.andWhere('expense.partyGSTINFromOCR LIKE :searchPartyGSTIN', { searchPartyGSTIN: `%${searchPartyGSTIN}%` });
      }

      if (searchPartyLedgerGUID) {
        queryBuilder.andWhere('expense.partyLedgerGUID LIKE :searchPartyLedgerGUID', { searchPartyLedgerGUID: searchPartyLedgerGUID });
      }

      if (searchBaseAmountFrom && searchBaseAmountTo) {
        queryBuilder.andWhere('expense.baseTotal BETWEEN :fromBaseTotal AND :toBaseTotal', { fromBaseTotal: +searchBaseAmountFrom, toBaseTotal: +searchBaseAmountTo });
      }
      if (searchTotalAmountFrom && searchTotalAmountTo) {
        queryBuilder.andWhere('expense.grandTotal BETWEEN :fromSubTotal AND :toSubTotal', { fromSubTotal: +searchTotalAmountFrom, toSubTotal: +searchTotalAmountTo });
      }

      if (searchSGSTRate) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('expense_detail', 'ed').where('ed.expenseId = expense.id').andWhere('ed.SGSTRate = :sgstRate').getQuery();
            return `EXISTS ${subQuery}`;
          },
          { sgstRate: searchSGSTRate },
        );
      }

      if (searchCGSTRate) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('expense_detail', 'ed').where('ed.expenseId = expense.id').andWhere('ed.CGSTRate = :cgstRate').getQuery();
            return `EXISTS ${subQuery}`;
          },
          { cgstRate: searchCGSTRate },
        );
      }

      if (searchIGSTRate) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('expense_detail', 'ed').where('ed.expenseId = expense.id').andWhere('ed.IGSTRate = :igstRate').getQuery();
            return `EXISTS ${subQuery}`;
          },
          { igstRate: searchIGSTRate },
        );
      }

      if (searchTDSRate) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('expense_tds_detail', 'ed').where('ed.expenseId = expense.id').andWhere('ed.rate = :tds').getQuery();
            return `EXISTS ${subQuery}`;
          },
          { tds: searchTDSRate },
        );
      }

      if (searchTCSRate) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('expense_tcs_detail', 'ed').where('ed.expenseId = expense.id').andWhere('ed.rate = :tcs').getQuery();
            return `EXISTS ${subQuery}`;
          },
          { tcs: searchTCSRate },
        );
      }

      if (searchPurchaseExpenseName) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb
              .subQuery()
              .select('ed.id')
              .from('expense_detail', 'ed')
              .where('ed.expenseId = expense.id')
              .andWhere('ed.purchaseExpenseName LIKE :purchaseExpenseName')
              .getQuery();
            return `EXISTS ${subQuery}`;
          },
          { purchaseExpenseName: `%${searchPurchaseExpenseName}%` },
        );
      }

      if (searchAdditionalLedger || searchAdditionalLedgerGUID) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('expense_detail', 'ed').where('ed.expenseId = expense.id');
            if (searchAdditionalLedger) {
              subQuery.andWhere('ed.purchaseExpenseLedger LIKE :purchaseExpenseLedger');
            }
            if (searchAdditionalLedgerGUID) {
              subQuery.andWhere('ed.purchaseExpenseLedgerGUID = :purchaseExpenseLedgerGUID');
            }
            return `EXISTS ${subQuery.getQuery()}`;
          },
          { purchaseExpenseLedger: `%${searchAdditionalLedger}%`, purchaseExpenseLedgerGUID: searchAdditionalLedgerGUID },
        );
      }

      if (searchStockLedger || searchStockLedgerGUID) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('expense_detail', 'ed').where('ed.expenseId = expense.id');
            if (searchStockLedger) {
              subQuery.andWhere('ed.stockItemLedger LIKE :stockLedger');
            }
            if (searchStockLedgerGUID) {
              subQuery.andWhere('ed.stockItemLedgerGUID = :stockLedgerGUID');
            }
            return `EXISTS ${subQuery.getQuery()}`;
          },
          { stockLedger: `%${searchStockLedger}%`, stockLedgerGUID: searchStockLedgerGUID },
        );
      }

      if (searchPurchaseExpenseLedgerGUID) {
        if (expenseType !== EExpenseType.WITH_ITEM) {
          queryBuilder.andWhere(
            qb => {
              const subQuery = qb
                .subQuery()
                .select('ed.id')
                .from('expense_detail', 'ed')
                .where('ed.expenseId = expense.id')
                .andWhere('ed.purchaseExpenseLedgerGUID = :purchaseExpenseGUID')
                .getQuery();
              return `EXISTS ${subQuery}`;
            },
            { purchaseExpenseGUID: searchPurchaseExpenseLedgerGUID },
          );
        } else {
          queryBuilder.andWhere('expense.purchaseExpenseLedgerGUID = :purchaseExpenseLedgerGUID', { purchaseExpenseLedgerGUID: searchPurchaseExpenseLedgerGUID });
        }
      }
      if (search) {
        const lowerSearch = `%${search.toLowerCase()}%`;
        queryBuilder.andWhere(`(LOWER(expense.invoiceNo) LIKE :search OR LOWER(expense.partyName) LIKE :search)`, {
          search: lowerSearch,
        });
      }

      const sortableColumns = ['originalFileName', 'invoiceDate', 'invoiceNo', 'total', 'partyName', 'baseTotal', 'subTotal', 'CGST', 'SGST', 'IGST', 'TCS', 'createdAt'];
      if (sortableColumns.includes(sortBy)) {
        const columnPrefix = ['originalFileName'].includes(sortBy) ? 'expenseFileUpload' : 'expense';
        queryBuilder.orderBy(`${columnPrefix}.${sortBy}`, sortOrder);
      } else {
        // Default sorting if column is not recognized
        queryBuilder.orderBy('expense.id', 'ASC');
      }

      // Pagination
      if (page && limit) {
        queryBuilder.skip((+page - 1) * +limit).take(+limit);
      }

      const [data, totalCount] = await queryBuilder.getManyAndCount();

      const expenseTdsTcsDetail: Partial<ExpenseTdsDetails | ExpenseTcsDetails> = {
        ledger: null,
        ledgerGUID: null,
        assessableValue: 0,
        rate: 0,
        amount: 0,
      };

      const mappedData = data.map(item => ({
        ...item,
        expenseTdsDetails: { ...expenseTdsTcsDetail, ...item.expenseTdsDetails[0] },
        expenseTcsDetails: { ...expenseTdsTcsDetail, ...item.expenseTcsDetails[0] },
      }));
      return { data: mappedData, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async findById(companyId: number, id: number, req: any): Promise<Expense> {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
      const data = await this.expenseRepository.findOne({
        where: { id, companyId },
        relations: { expenseFileUpload: true, expenseDetails: true, expenseAddItemDetails: true, expenseTdsDetails: true, expenseTcsDetails: true, expenseGstDetails: true },
      });
      if (!data) {
        throw new ConflictException(responseMessage.notFoundMessage('Purchase/Expense'));
      }

      if (data.expenseFileUpload) {
        data['path'] = await this.s3Service.getFilePathFromUrl(data.expenseFileUpload.fileName, process.env.AWS_S3_BUCKET_NAME, 10000);
        data['fileExtension'] = extname(data.expenseFileUpload.fileName);
      }
      return data;
    } catch (error) {
      throw error;
    }
  }

  async update(companyId: number, id: number, updateExpenseDto: UpdateExpenseDto, req: ExtendedRequest): Promise<Expense> {
    if (updateExpenseDto.processStatus === EExpenseProcessStatus.UNDER_REVIEW || updateExpenseDto.processStatus === EExpenseProcessStatus.APPROVED) {
      /** Validate Expense Payload if user is moving invoice into push to review */
      this.expenseHelperService.validateExpensePayload(updateExpenseDto);

      /** Validate Expense Payload Calculation if user is moving invoice into push to review */
      this.expenseHelperService.validateExpenseCalculation(updateExpenseDto);
    }

    /** Update expense info */
    const updatedExpenseInfo = await this.expenseHelperService.updateExpense(companyId, id, updateExpenseDto, req);

    await Promise.all([
      /** Create Expense Ledger Mapping */
      this.expenseHelperService.createExpenseLedgerMapper(updatedExpenseInfo, companyId, req),

      /** Create Expense Item Ledger Mapping */
      this.expenseHelperService.createExpenseItemLedgerMapper(updatedExpenseInfo, companyId, req),
    ]);

    SQSUtils.createEvent({
      eventType: updateExpenseDto.processStatus === EExpenseProcessStatus.APPROVED ? EEventType.APPROVED : EEventType.UPDATED,
      refId: id,
      refName: this.expenseRepository.metadata.tableName,
      userId: req.userDetails.userId,
      userName: req.userDetails.userDisplayName,
      companyId: companyId,
    });
    return updatedExpenseInfo;
  }

  async delete(deleteExpenseDto: DeleteExpenseDto, req: ExtendedRequest): Promise<void> {
    try {
      const { id, companyId } = deleteExpenseDto;

      const expense = await this.expenseRepository.find({ cache: false, where: { id: In(id), company: { id: companyId } }, select: { id: true, expenseFileUploadId: true } });

      if (expense.length === 0) throw new NotFoundException(responseMessage.notFoundForGiven('Purchase/Expense', 'IDs'));

      const expenseId = [];
      const expenseFileUploadId = [];

      expense.map(e => {
        expenseId.push(e.id);
        if (e.expenseFileUploadId) {
          expenseFileUploadId.push(e.expenseFileUploadId);
        }
      });

      await this.expenseRepository.softDelete({ id: In(expenseId) });

      if (expenseFileUploadId.length) {
        await this.expenseFileUploadRepository.softDelete({ id: In(expenseFileUploadId) });
      }

      expense.forEach(e => {
        SQSUtils.createEvent({
          eventType: EEventType.DELETED,
          refId: e.id,
          refName: this.expenseRepository.metadata.tableName,
          userId: req.userDetails.userId,
          userName: req.userDetails.userDisplayName,
          companyId: companyId,
        });
      });
      return;
    } catch (error) {
      throw error;
    }
  }

  async activeInactive(id: number, activeInactiveExpenseStatusDto: ActiveInactiveExpenseStatusDto, req: any): Promise<void> {
    if (!id) throw new BadRequestException(responseMessage.requiredField('id'));
    try {
      const expense = await this.expenseRepository.findOne({ where: { id, companyId: activeInactiveExpenseStatusDto.companyId } });
      if (!expense) throw new BadRequestException(responseMessage.invalidField('id'));

      expense.status = activeInactiveExpenseStatusDto.status;
      expense.updatedByIp = CommonUtils.getIpFromReq(req);
      expense.updatedBy = req.userDetails.userId;

      await this.expenseRepository.save(expense);
    } catch (error) {
      throw error;
    }
  }

  async updateStatus(updateExpenseStatusDto: UpdateExpenseStatusDto, req: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { id, status, companyId } = updateExpenseStatusDto;

      const userId = req.userDetails.userId;
      const ipAddress = CommonUtils.getIpFromReq(req);

      if (id.length > CommonConstants.MAX_ALLOWED_ENTRIES) throw new BadRequestException(responseMessage.maxEntries(CommonConstants.MAX_ALLOWED_ENTRIES));

      const expenseList = await this.expenseRepository.find({
        cache: false,
        where: { id: In(id), company: { id: companyId } },
        relations: { expenseDetails: true, expenseAddItemDetails: true, expenseTdsDetails: true, expenseTcsDetails: true, expenseGstDetails: true },
      });
      if (expenseList.length === 0) throw new BadRequestException(responseMessage.notFoundForGiven('Purchase/Expense', 'IDs'));

      const updatedExpense: Expense[] = [];
      const approvedExpenseIds: number[] = [];
      for (const item of expenseList) {
        if (status == EExpenseProcessStatus.COMPLETED && item.processStatus == EExpenseProcessStatus.APPROVED && !item.errorMsg)
          throw new BadRequestException('Approved entries can not be revert!');
        if (
          status == EExpenseProcessStatus.UNDER_REVIEW ||
          (![EExpenseProcessStatus.UNDER_REVIEW, EExpenseProcessStatus.APPROVED].includes(item.processStatus) && EExpenseProcessStatus.APPROVED === status)
        ) {
          this.expenseHelperService.validateExpensePayload(item);
          this.expenseHelperService.validateExpenseCalculation(item);
          if (EExpenseProcessStatus.APPROVED === status) {
            approvedExpenseIds.push(item.id);
          }
        }

        item.processStatus = status;
        item.updatedBy = userId;
        item.updatedByIp = ipAddress;

        updatedExpense.push(item);
      }

      try {
        await queryRunner.startTransaction();
        if (updatedExpense.length > 0) {
          await queryRunner.manager
            .createQueryBuilder()
            .update(Expense)
            .set({ processStatus: status, updatedBy: userId, updatedByIp: ipAddress })
            .where('id IN (:...ids)', { ids: updatedExpense.map(item => item.id) })
            .andWhere('companyId = :companyId', { companyId: +companyId }) // Ensure company ID matches
            .execute();
        }

        await queryRunner.commitTransaction();
        if (approvedExpenseIds.length) {
          approvedExpenseIds.forEach(id => {
            SQSUtils.createEvent({
              eventType: EEventType.APPROVED,
              refId: id,
              refName: this.expenseRepository.metadata.tableName,
              userId: req.userDetails.userId,
              userName: req.userDetails.userDisplayName,
              companyId: companyId,
            });
          });
        }
      } catch (e) {
        await queryRunner.rollbackTransaction();
        throw e;
      }

      return;
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async reUploadInvoice(companyId: number, id: number, req: any): Promise<void> {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
      const errorRecord = await this.expenseRepository.findOne({
        where: { companyId, processStatus: EExpenseProcessStatus.ERROR, id: id },
        relations: { expenseFileUpload: true, company: { organization: { ocrProvider: true } } },
      });
      if (!errorRecord) throw new NotFoundException(responseMessage.notFoundMessage('Sales'));
      const userId = req.userDetails.userId;
      const { pageType, fromPage, toPage, pageCount } = errorRecord.expenseFileUpload;
      const ocrProvider = errorRecord.company.organization.ocrProvider.actualValue;

      const UPLOADS_DIR = process.env.UPLOADS_DIR || 'uploads';
      const filePath = path.join(UPLOADS_DIR, 'reuploads');
      const file = await this.s3Service.downloadFileFromS3(
        process.env.AWS_S3_BUCKET_NAME,
        errorRecord.expenseFileUpload.fileName,
        filePath,
        errorRecord.expenseFileUpload.originalFileName,
      );

      await this.accomationOcrService.saveAccomationOcrJob(
        file,
        errorRecord.company.organization.id,
        companyId,
        userId,
        ocrProvider,
        req,
        errorRecord.expenseFileUploadId,
        null,
        null,
        null,
      );
      await this.expenseRepository.update({ id: errorRecord.id }, { processStatus: EExpenseProcessStatus.PROCESSING });
      const multiPageCount = pageType === EPageType.MULTI_PAGE ? toPage - fromPage + 1 : pageCount;
      await this.entityManager.query('CALL updateCreditAvailable(?, ?)', [companyId, multiPageCount]);
      CommonUtils.removeFile(file);
    } catch (error) {
      console.log(error);
      throw new ConflictException(responseMessage.errorOccurred('re-uploading Purchase/Expense'));
    }
  }

  async updateBulk(companyId: number, id: number, updateExpenseDto: UpdateBulkExpenseDto, req: ExtendedRequest) {
    if (updateExpenseDto.processStatus === EExpenseProcessStatus.UNDER_REVIEW || updateExpenseDto.processStatus === EExpenseProcessStatus.APPROVED) {
      /** Validate Expense Payload if user is moving invoice into push to review */
      this.expenseHelperService.validateExpensePayload(updateExpenseDto);
      /** Validate Expense Payload Calculation if user is moving invoice into push to review */
      this.expenseHelperService.validateExpenseCalculation(updateExpenseDto);
    }

    /** Update expense info */
    const updatedExpenseInfo = await this.expenseHelperService.updateExpense(companyId, id, updateExpenseDto, req);

    await Promise.all([
      /** Create Expense Ledger Mapping */
      this.expenseHelperService.createExpenseLedgerMapper(updatedExpenseInfo, companyId, req),

      /** Create Expense Item Ledger Mapping */
      this.expenseHelperService.createExpenseItemLedgerMapper(updatedExpenseInfo, companyId, req),
    ]);

    return updatedExpenseInfo;
  }

  async updateBulkItem(id: number, updateExpenseDto: UpdateExpenseDetailsDto) {
    try {
      const updatedExpenseInfo = await this.expenseHelperService.updateExpenseItem(id, updateExpenseDto);
      return updatedExpenseInfo;
    } catch (error) {
      console.log(error);
      throw new ConflictException(responseMessage.errorOccurred('Update'));
    }
  }

  async updateManyBulkItem(updateExpenseDto: UpdateManyExpenseDto) {
    if (!updateExpenseDto.id.length) throw new NotFoundException(responseMessage.notFoundMessage('id'));

    try {
      await this.expenseHelperService.calculateAndUpdateManyExpense(updateExpenseDto);
    } catch (error) {
      console.log(error);
      throw new ConflictException(responseMessage.errorOccurred('Update'));
    }
  }

  async setDefaultWithStatusAndMap(updateExpenseDto: SetDefaultAndMapManyExpenseDto, req: ExtendedRequest) {
    if (!updateExpenseDto.defaultInvoiceValue.length) throw new NotFoundException(responseMessage.notFoundMessage('default invoice value'));
    try {
      await this.expenseHelperService.calculateAndDetDefaultWithMap(updateExpenseDto, req);
    } catch (error) {
      throw error;
    }
  }
}

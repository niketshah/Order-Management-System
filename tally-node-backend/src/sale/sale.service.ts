import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  EAuditType,
  EAccomationOcrFileUploadModule,
  EInvoiceSource,
  EInvoiceType,
  EPageType,
  ESaleProcessStatus,
  ESaleType,
  ESrNoSequenceType,
  EEventType,
} from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CreditService } from 'src/credit/credit.service';
import { Company } from 'src/entities/company.entity';
import { CreateOcrFileUploadDTO } from 'src/accomation-ocr/dto/create-ocr-file-upload.dto';
import { AccomationOcrService } from 'src/accomation-ocr/accomation-ocr.service';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { GetAllSalesDto } from './dto/get-all-sales.dto';
import { Sale } from 'src/entities/sale.entity';
import { CommonConstants } from 'src/common/constants/common.constant';
import { S3Service } from 'src/common/service/s3.service';
import { DeleteSaleDto } from './dto/delete-sales.dto';
import { SaleFileUpload } from 'src/entities/saleFileUpload.entity';
import { UpdateSaleStatusDto } from './dto/update-sales-status.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { SaleHelperService } from './helper/sale.helper.service';
import { CreateSaleDto } from './dto/create-sales.dto';
import { SaleDetail } from 'src/entities/saleDetail.entity';
import { SaleAddItemDetail } from 'src/entities/saleAddItemDetail.entity';
import { SaleTdsDetails } from 'src/entities/saleTdsDetails.entity';
import { SaleTcsDetails } from 'src/entities/saleTcsDetails.entity';
import { SaleGstDetails } from 'src/entities/saleGstDetails.entity';
import { AuditLog } from 'src/entities/auditLog.entity';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import path, { extname } from 'path';
import { UpdateSaleDto } from './dto/update-sales.dto';
import moment from 'moment';
import { GetAllBulkSalesDto } from './dto/get-all-bulk-sales.dto';
import { UpdateSaleDetailsDto } from './dto/update-bulk-sale-item.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { UpdateBulkSaleDto } from './dto/update-bulk-sale.dto';
import { SetDefaultAndMapManySalesDto } from './dto/set-default-and-map-many-sales.dto';
import { UpdateManySalesDto } from './dto/update-many-sales.dto';
import { SrNoSequenceService } from 'src/sr-no-sequence/sr-no-sequence.service';
import { SQSUtils } from 'src/common/utilities/sqs.utils';

@Injectable()
export class SaleService {
  @InjectRepository(Company)
  private readonly companyRepository: Repository<Company>;
  @Inject(CreditService)
  private readonly creditService: CreditService;
  @Inject(AccomationOcrService)
  private readonly accomationOcrService: AccomationOcrService;
  @Inject(EntityManager)
  private readonly entityManager: EntityManager;
  @Inject(SrNoSequenceService)
  private readonly srNoSequenceService: SrNoSequenceService;
  @InjectRepository(Sale)
  private readonly saleRepository: Repository<Sale>;
  @InjectRepository(SaleFileUpload)
  private readonly saleFileUploadRepository: Repository<SaleFileUpload>;
  @Inject(S3Service)
  private readonly s3Service: S3Service;
  @Inject(DataSource)
  private readonly dataSource: DataSource;
  @Inject(SaleHelperService)
  private readonly saleHelperService: SaleHelperService;
  @Inject(AuditLogService)
  private readonly auditLogService: AuditLogService;

  async handleFile(file: Express.Multer.File, companyId: number, createOcrFileUploadDTO: CreateOcrFileUploadDTO, req: ExtendedRequest) {
    if (!file) throw new BadRequestException(responseMessage.requiredField('File'));
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    const company = await this.companyRepository.findOne({
      where: { id: companyId },
      relations: { userId: { organizationId: true }, organization: { ocrProvider: true } },
    });

    if (!company) throw new NotFoundException(responseMessage.notFoundMessage('Company'));

    const { pageType, invoiceType, pageCount, fromPage, toPage } = createOcrFileUploadDTO;
    try {
      const credit = await this.creditService.getBalance(req, companyId);
      const multiPageCount = pageType === EPageType.MULTI_PAGE ? toPage - fromPage + 1 : pageCount;

      if (credit < multiPageCount) throw new ConflictException(responseMessage.sufficientBalance());

      if (pageType === EPageType.SINGLE_PAGE)
        await this.accomationOcrService.uploadSinglePageOcr(EAccomationOcrFileUploadModule.SALE, file, company.organization, createOcrFileUploadDTO, req, company);
      else if (pageType === EPageType.MULTI_PAGE && invoiceType == EInvoiceType.MULTIPLE_INVOICE)
        await this.accomationOcrService.uploadMultiPageMultiBillOcr(EAccomationOcrFileUploadModule.SALE, file, company.organization, createOcrFileUploadDTO, req, company);
      else if (pageType === EPageType.MULTI_PAGE && invoiceType == EInvoiceType.SINGLE_INVOICE)
        await this.accomationOcrService.uploadMultiPageSingleBillOcr(EAccomationOcrFileUploadModule.SALE, file, company.organization, createOcrFileUploadDTO, req, company);

      await this.entityManager.query('CALL updateCreditAvailable(?, ?)', [companyId, multiPageCount]);
      return;
    } catch (error) {
      throw error;
    }
  }

  async findAllSale(getAllSaleDto: GetAllSalesDto) {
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
      } = getAllSaleDto;

      const queryBuilder = this.saleRepository
        .createQueryBuilder('sale')
        .where('sale.companyId = :companyId', { companyId: companyId })
        .andWhere('sale.source != :source', { source: EInvoiceSource.BULK })
        .leftJoinAndSelect('sale.saleFileUpload', 'saleFileUpload') // Keep the left join
        .leftJoinAndSelect('saleFileUpload.accomationOcrJob', 'accomationOcrJob') // Keep the left join with saleFileUpload.accomationOcrJob
        .leftJoinAndSelect('sale.createdByUser', 'createdByUser') // Keep the left join with user
        .select([
          'saleFileUpload.originalFileName',
          'saleFileUpload.fileName',
          'saleFileUpload.fileType',
          'accomationOcrJob.jobStatus',
          'accomationOcrJob.jobId',
          'sale.id',
          'sale.source',
          'sale.status',
          'sale.invoiceDate',
          'sale.invoiceNo',
          'sale.partyName',
          'sale.baseTotal',
          'sale.subTotal',
          'sale.CGST',
          'sale.SGST',
          'sale.IGST',
          'sale.grandTotal',
          'sale.TCS',
          'sale.TDS',
          'createdByUser.displayName',
          'sale.createdAt',
          'sale.updatedAt',
          'sale.processStatus',
          'sale.saleType',
          'sale.errorMsg',
          'sale.isDuplicate',
          'sale.documentId',
          'sale.srNo',
        ]);

      // Add conditions based on the type
      switch (type) {
        case 'inbox':
          queryBuilder.andWhere('sale.processStatus IN (:...statuses)', {
            statuses: CommonConstants.SALES_STATUS_TYPE.INBOX,
          });
          break;
        case 'review':
          queryBuilder.andWhere('sale.processStatus IN (:...statuses)', {
            statuses: CommonConstants.SALES_STATUS_TYPE.REVIEW,
          });
          break;
        case 'archive':
          queryBuilder.andWhere('sale.processStatus IN (:...statuses)', {
            statuses: CommonConstants.SALES_STATUS_TYPE.ARCHIVED,
          });
          break;
        default:
          break;
      }

      // Add search filters
      if (searchInvoiceNumber) {
        queryBuilder.andWhere('sale.invoiceNo LIKE :invoiceNo', {
          invoiceNo: `%${searchInvoiceNumber}%`,
        });
      }
      if (searchInvoiceFromDate || searchInvoiceToDate) {
        const fromDate1 = searchInvoiceFromDate ? moment(searchInvoiceFromDate).format('YYYY-MM-DD') : null;
        const toDate1 = searchInvoiceToDate ? moment(searchInvoiceToDate).format('YYYY-MM-DD') : null;
        if (fromDate1 && toDate1) {
          queryBuilder.andWhere('sale.invoiceDate BETWEEN :fromDate AND :toDate', { fromDate: fromDate1, toDate: toDate1 });
        } else if (fromDate1) {
          queryBuilder.andWhere('sale.invoiceDate >= :fromDate', { fromDate: fromDate1 });
        } else if (toDate1) {
          queryBuilder.andWhere('sale.invoiceDate <= :toDate', { toDate: toDate1 });
        }
      }
      if (searchPartyName) {
        queryBuilder.andWhere('sale.partyName LIKE :partyName', {
          partyName: `%${searchPartyName}%`,
        });
      }

      if (searchFromBaseTotal && searchToBaseTotal) {
        queryBuilder.andWhere('sale.baseTotal BETWEEN :fromBaseTotal AND :toBaseTotal', {
          fromBaseTotal: +searchFromBaseTotal,
          toBaseTotal: +searchToBaseTotal,
        });
      }
      if (searchFromSubTotal && searchToSubTotal) {
        queryBuilder.andWhere('sale.subTotal BETWEEN :fromSubTotal AND :toSubTotal', { fromSubTotal: +searchFromSubTotal, toSubTotal: +searchToSubTotal });
      }
      if (searchFromTcsTotal && searchToTcsTotal) {
        queryBuilder.andWhere('sale.TCS BETWEEN :fromTcsValue AND :toTcsValue', { fromTcsValue: +searchFromTcsTotal, toTcsValue: +searchToTcsTotal });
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
        const columnPrefix = ['originalFileName'].includes(sortBy) ? 'saleFileUpload' : 'sale';
        queryBuilder.orderBy(`${columnPrefix}.${sortBy}`, sortOrder);
      } else {
        // Default sorting if column is not recognized
        queryBuilder.orderBy('sale.id', 'DESC');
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
            originalFileName: item.saleFileUpload?.originalFileName || null,
            fileType: item.saleFileUpload?.fileType || null,
            jobId: null,
            jobStatus: null,
          };
          delete obj.saleFileUpload;
          if (item.saleFileUpload) {
            const url = await this.s3Service.getFilePathFromUrl(item.saleFileUpload.fileName, process.env.AWS_S3_BUCKET_NAME, 10000);
            obj.S3BucketFileLocation = url;
            if (item.saleFileUpload.accomationOcrJob) {
              obj.jobId = item.saleFileUpload.accomationOcrJob.jobId;
              obj.jobStatus = item.saleFileUpload.accomationOcrJob.jobStatus;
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

  async updateStatus(updateSaleStatusDto: UpdateSaleStatusDto, req: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      const { id, status, companyId } = updateSaleStatusDto;

      const userId = req.userDetails.userId;
      const ipAddress = CommonUtils.getIpFromReq(req);

      if (id.length > CommonConstants.MAX_ALLOWED_ENTRIES) throw new BadRequestException(responseMessage.maxEntries(CommonConstants.MAX_ALLOWED_ENTRIES));

      const saleList = await this.saleRepository.find({
        cache: false,
        where: { id: In(id), company: { id: companyId } },
        relations: { saleDetails: true, saleAddItemDetails: true, saleTdsDetails: true, saleTcsDetails: true, saleGstDetails: true },
      });
      if (saleList.length === 0) throw new BadRequestException(responseMessage.notFoundForGiven('Sales', 'IDs'));

      const updatedSale: Sale[] = [];
      const approvedSaleIds: number[] = [];

      for (const item of saleList) {
        if (status == ESaleProcessStatus.COMPLETED && item.processStatus == ESaleProcessStatus.APPROVED && !item.errorMsg)
          throw new BadRequestException('Approved entries can not be revert!');
        if (
          status == ESaleProcessStatus.UNDER_REVIEW ||
          (![ESaleProcessStatus.UNDER_REVIEW, ESaleProcessStatus.APPROVED].includes(item.processStatus) && ESaleProcessStatus.APPROVED === status)
        ) {
          this.saleHelperService.validateSalesPayload(item);
          this.saleHelperService.validateSalesCalculation(item);
          if (ESaleProcessStatus.APPROVED === status) {
            approvedSaleIds.push(item.id);
          }
        }

        item.processStatus = status;
        item.updatedBy = userId;
        item.updatedByIp = ipAddress;

        updatedSale.push(item);
      }

      try {
        await queryRunner.startTransaction();
        if (updatedSale.length > 0) {
          await queryRunner.manager
            .createQueryBuilder()
            .update(Sale)
            .set({ processStatus: status, updatedBy: userId, updatedByIp: ipAddress })
            .where('id IN (:...ids)', { ids: updatedSale.map(item => item.id) })
            .andWhere('companyId = :companyId', { companyId: +companyId }) // Ensure company ID matches
            .execute();
        }

        await queryRunner.commitTransaction();
        if (approvedSaleIds.length) {
          approvedSaleIds.forEach(id => {
            SQSUtils.createEvent({
              eventType: EEventType.APPROVED,
              refId: id,
              refName: this.saleRepository.metadata.tableName,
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

  async delete(deleteSaleDto: DeleteSaleDto, req: ExtendedRequest): Promise<void> {
    try {
      const { id, companyId } = deleteSaleDto;

      const sale = await this.saleRepository.find({
        cache: false,
        where: { id: In(id), company: { id: companyId } },
        select: { id: true, saleFileUploadId: true },
      });

      if (sale.length === 0) throw new NotFoundException(responseMessage.notFoundForGiven('Sale', 'IDs'));

      const saleId = [];
      const saleFileUploadId = [];

      sale.forEach(e => {
        saleId.push(e.id);
        if (e.saleFileUploadId) {
          saleFileUploadId.push(e.saleFileUploadId);
        }
      });

      await this.saleRepository.softDelete({ id: In(saleId) });

      if (saleFileUploadId.length) {
        await this.saleFileUploadRepository.softDelete({
          id: In(saleFileUploadId),
        });
      }

      sale.forEach(e => {
        SQSUtils.createEvent({
          eventType: EEventType.DELETED,
          refId: e.id,
          refName: this.saleRepository.metadata.tableName,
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

  async create(companyId: number, createSaleDto: CreateSaleDto, req: any) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    const { saleDetails, saleAddItemDetails, saleTdsDetails, saleTcsDetails, saleGstDetails, ...saleData } = createSaleDto; // Extract sale from DTO
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.startTransaction();

      // Save sale
      const newSale = new Sale();
      Object.assign(newSale, saleData);
      /** Mark duplicate sale if it is duplicate */
      const isDuplicateExpenseFound = await this.saleHelperService.checkDuplicateSale(companyId, newSale.invoiceNo, newSale.invoiceDate, newSale.partyName);
      if (isDuplicateExpenseFound) {
        newSale.processStatus = ESaleProcessStatus.DUPLICATE;
        newSale.isDuplicate = true;
      }
      newSale.companyId = companyId;
      newSale.srNo = await this.srNoSequenceService.getNextSrNo(companyId, ESrNoSequenceType.SALES);
      newSale.createdBy = req.userDetails.userId;
      newSale.createdByIp = CommonUtils.getIpFromReq(req);

      const savedSale = await queryRunner.manager.save(Sale, newSale);

      // Batch Insert SaleDetail
      if (saleDetails?.length > 0) {
        const saleDetailToInsert = saleDetails.map(item => {
          const newSaleDetail = new SaleDetail();
          Object.assign(newSaleDetail, item);
          newSaleDetail.saleId = savedSale.id;
          return newSaleDetail;
        });
        await queryRunner.manager.save(SaleDetail, saleDetailToInsert);
      }

      // Batch Insert SaleAddItemDetail
      if (saleAddItemDetails?.length > 0) {
        const saleAddItemDetailsToInsert = saleAddItemDetails.map(item => {
          const newSaleAddItemDetail = new SaleAddItemDetail();
          Object.assign(newSaleAddItemDetail, item);
          newSaleAddItemDetail.saleId = savedSale.id;
          return newSaleAddItemDetail;
        });
        await queryRunner.manager.save(SaleAddItemDetail, saleAddItemDetailsToInsert);
      }

      // Batch Insert saleTdsDetails
      if (saleTdsDetails.length > 0) {
        const saleTdsDetailsToInsert = saleTdsDetails.map(item => {
          const newSaleTdsDetails = new SaleTdsDetails();
          Object.assign(newSaleTdsDetails, item);
          newSaleTdsDetails.saleId = savedSale.id;
          return newSaleTdsDetails;
        });
        await queryRunner.manager.save(SaleTdsDetails, saleTdsDetailsToInsert);
      }

      // Batch Insert saleTcsDetails
      if (saleTcsDetails.length > 0) {
        const saleTcsDetailsToInsert = saleTcsDetails.map(item => {
          const newSaleTcsDetails = new SaleTcsDetails();
          Object.assign(newSaleTcsDetails, item);
          newSaleTcsDetails.saleId = savedSale.id;
          return newSaleTcsDetails;
        });
        await queryRunner.manager.save(SaleTcsDetails, saleTcsDetailsToInsert);
      }

      // Batch Insert GstDetails
      if (saleGstDetails?.length > 0) {
        const gstToInsert = saleGstDetails.map(item => {
          const newSaleGstDetails = new SaleGstDetails();
          Object.assign(newSaleGstDetails, item);
          newSaleGstDetails.saleId = savedSale.id;
          return newSaleGstDetails;
        });
        await queryRunner.manager.save(SaleGstDetails, gstToInsert);
      }

      await queryRunner.commitTransaction();

      await this.srNoSequenceService.updateSrNo(companyId, ESrNoSequenceType.SALES);

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.CREATE;
      newAuditLog.entityName = this.saleRepository.metadata.tableName;
      newAuditLog.p_key = savedSale.id;
      newAuditLog.newData = JSON.stringify({ ...savedSale });
      this.auditLogService.createAuditLog(newAuditLog);

      SQSUtils.createEvent({
        eventType: savedSale.processStatus === ESaleProcessStatus.CONVERTED_FROM_INVOICE ? EEventType.CONVERTED : EEventType.ADDED,
        refId: savedSale.id,
        refName: this.saleRepository.metadata.tableName,
        userId: req.userDetails.userId,
        userName: req.userDetails.userDisplayName,
        companyId: companyId,
      });
      return { ...savedSale };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findById(companyId: number, id: number, req: ExtendedRequest): Promise<Sale> {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

      const data = await this.saleRepository.findOne({
        where: { id, companyId },
        relations: { saleFileUpload: true, saleDetails: true, saleAddItemDetails: true, saleTdsDetails: true, saleTcsDetails: true, saleGstDetails: true },
      });
      if (!data) {
        throw new ConflictException(responseMessage.notFoundMessage('Sale'));
      }

      if (data.saleFileUpload) {
        data['path'] = await this.s3Service.getFilePathFromUrl(data.saleFileUpload.fileName, process.env.AWS_S3_BUCKET_NAME, 10000);
        data['fileExtension'] = extname(data.saleFileUpload.fileName);
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  async update(companyId: number, id: number, updateSaleDto: UpdateSaleDto, req: any): Promise<Sale> {
    if (updateSaleDto.processStatus === ESaleProcessStatus.UNDER_REVIEW || updateSaleDto.processStatus === ESaleProcessStatus.APPROVED) {
      this.saleHelperService.validateSalesPayload(updateSaleDto);

      this.saleHelperService.validateSalesCalculation(updateSaleDto);
    }

    const updatedSalesInfo = await this.saleHelperService.updateSale(companyId, id, updateSaleDto, req);

    await Promise.all([
      this.saleHelperService.createSaleLedgerMapper(updatedSalesInfo, companyId, req),

      this.saleHelperService.createSaleItemLedgerMapper(updatedSalesInfo, companyId, req),
    ]);

    SQSUtils.createEvent({
      eventType: updateSaleDto.processStatus === ESaleProcessStatus.APPROVED ? EEventType.APPROVED : EEventType.UPDATED,
      refId: id,
      refName: this.saleRepository.metadata.tableName,
      userId: req.userDetails.userId,
      userName: req.userDetails.userDisplayName,
      companyId: companyId,
    });
    return updatedSalesInfo;
  }

  async reUploadInvoice(companyId: number, id: number, req: any): Promise<void> {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
      const errorRecord = await this.saleRepository.findOne({
        where: { companyId, processStatus: ESaleProcessStatus.ERROR, id: id },
        relations: { saleFileUpload: true, company: { organization: { ocrProvider: true } } },
      });
      if (!errorRecord) throw new NotFoundException(responseMessage.notFoundMessage('Sales'));
      const userId = req.userDetails.userId;
      const { pageType, fromPage, toPage, pageCount } = errorRecord.saleFileUpload;
      const ocrProvider = errorRecord.company.organization.ocrProvider.actualValue;

      const UPLOADS_DIR = process.env.UPLOADS_DIR || 'uploads';
      const filePath = path.join(UPLOADS_DIR, 'reuploads');
      const file = await this.s3Service.downloadFileFromS3(
        process.env.AWS_S3_BUCKET_NAME,
        errorRecord.saleFileUpload.fileName,
        filePath,
        errorRecord.saleFileUpload.originalFileName,
      );

      await this.accomationOcrService.saveAccomationOcrJob(
        file,
        errorRecord.company.organization.id,
        companyId,
        userId,
        ocrProvider,
        req,
        null,
        errorRecord.saleFileUploadId,
        null,
        null,
      );
      await this.saleRepository.update({ id: errorRecord.id }, { processStatus: ESaleProcessStatus.PROCESSING });
      const multiPageCount = pageType === EPageType.MULTI_PAGE ? toPage - fromPage + 1 : pageCount;
      await this.entityManager.query('CALL updateCreditAvailable(?, ?)', [companyId, multiPageCount]);
      CommonUtils.removeFile(file);
    } catch (error) {
      console.log(error);
      throw new ConflictException(responseMessage.errorOccurred('re-uploading Sales'));
    }
  }

  async findAllBulkSales(getAllSalesDto: GetAllBulkSalesDto) {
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
        searchSaleName,
        searchSaleLedgerGUID,
        searchSGSTRate,
        searchTCSRate,
        searchTDSRate,
        searchTotalAmountFrom,
        searchTotalAmountTo,
        searchPartyName,
        salesType,
        searchAdditionalLedger,
        searchAdditionalLedgerGUID,
        searchStockLedger,
        searchStockLedgerGUID,
        sortBy,
        sortOrder,
        type,
        search,
      } = getAllSalesDto;

      const queryBuilder = this.saleRepository
        .createQueryBuilder('sale')
        .where('sale.companyId = :companyId', { companyId: companyId })
        .andWhere('sale.bulkFileId = :fileId', { fileId: fileId })
        .leftJoinAndSelect('sale.saleDetails', 'saleDetails')
        .leftJoinAndSelect('sale.saleTdsDetails', 'saleTdsDetails')
        .leftJoinAndSelect('sale.saleTcsDetails', 'saleTcsDetails')
        .select();

      // Add conditions based on the type
      switch (type) {
        case 'inbox':
          queryBuilder.andWhere('sale.processStatus IN (:...statuses)', {
            statuses: CommonConstants.SALES_STATUS_TYPE.INBOX,
          });
          break;
        case 'review':
          queryBuilder.andWhere('sale.processStatus IN (:...statuses)', {
            statuses: CommonConstants.SALES_STATUS_TYPE.REVIEW,
          });
          break;
        case 'archive':
          queryBuilder.andWhere('sale.processStatus IN (:...statuses)', {
            statuses: CommonConstants.SALES_STATUS_TYPE.ARCHIVED,
          });
          break;
        default:
          break;
      }

      // Add search filters
      if (searchInvoiceNumber) {
        queryBuilder.andWhere('sale.invoiceNo LIKE :invoiceNo', { invoiceNo: `%${searchInvoiceNumber}%` });
      }
      if (searchInvoiceDateFrom || searchInvoiceDateTo) {
        const fromDate1 = searchInvoiceDateFrom ? moment(searchInvoiceDateFrom).format('YYYY-MM-DD') : null;
        const toDate1 = searchInvoiceDateTo ? moment(searchInvoiceDateTo).format('YYYY-MM-DD') : null;
        if (fromDate1 && toDate1) {
          queryBuilder.andWhere('sale.invoiceDate BETWEEN :fromDate AND :toDate', { fromDate: fromDate1, toDate: toDate1 });
        } else if (fromDate1) {
          queryBuilder.andWhere('sale.invoiceDate >= :fromDate', { fromDate: fromDate1 });
        } else if (toDate1) {
          queryBuilder.andWhere('sale.invoiceDate <= :toDate', { toDate: toDate1 });
        }
      }
      if (searchPartyName) {
        queryBuilder.andWhere('sale.partyName LIKE :partyName', { partyName: `%${searchPartyName}%` });
      }

      if (searchNarration) {
        queryBuilder.andWhere('sale.narration LIKE :narration', { narration: `%${searchNarration}%` });
      }

      if (searchPartyGSTIN) {
        queryBuilder.andWhere('sale.partyGSTINFromOCR LIKE :searchPartyGSTIN', { searchPartyGSTIN: `%${searchPartyGSTIN}%` });
      }

      if (searchPartyLedgerGUID) {
        queryBuilder.andWhere('sale.partyLedgerGUID LIKE :searchPartyLedgerGUID', { searchPartyLedgerGUID: searchPartyLedgerGUID });
      }

      if (searchBaseAmountFrom && searchBaseAmountTo) {
        queryBuilder.andWhere('sale.baseTotal BETWEEN :fromBaseTotal AND :toBaseTotal', { fromBaseTotal: +searchBaseAmountFrom, toBaseTotal: +searchBaseAmountTo });
      }
      if (searchTotalAmountFrom && searchTotalAmountTo) {
        queryBuilder.andWhere('sale.grandTotal BETWEEN :fromSubTotal AND :toSubTotal', { fromSubTotal: +searchTotalAmountFrom, toSubTotal: +searchTotalAmountTo });
      }

      if (searchSGSTRate) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('sale_detail', 'ed').where('ed.saleId = sale.saleId').andWhere('ed.SGSTRate = :sgstRate').getQuery();
            return `EXISTS ${subQuery}`;
          },
          { sgstRate: searchSGSTRate },
        );
      }

      if (searchCGSTRate) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('sale_detail', 'ed').where('ed.saleId = sale.id').andWhere('ed.CGSTRate = :cgstRate').getQuery();
            return `EXISTS ${subQuery}`;
          },
          { cgstRate: searchCGSTRate },
        );
      }

      if (searchIGSTRate) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('sale_detail', 'ed').where('ed.saleId = sale.id').andWhere('ed.IGSTRate = :igstRate').getQuery();
            return `EXISTS ${subQuery}`;
          },
          { igstRate: searchIGSTRate },
        );
      }

      if (searchTDSRate) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('sale_tds_detail', 'ed').where('ed.saleId = sale.id').andWhere('ed.rate = :tds').getQuery();
            return `EXISTS ${subQuery}`;
          },
          { tds: searchTDSRate },
        );
      }

      if (searchTCSRate) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('sale_tcs_detail', 'ed').where('ed.saleId = sale.id').andWhere('ed.rate = :tcs').getQuery();
            return `EXISTS ${subQuery}`;
          },
          { tcs: searchTCSRate },
        );
      }

      if (searchSaleName) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('sale_detail', 'ed').where('ed.saleId = sale.id').andWhere('ed.saleName LIKE :saleName').getQuery();
            return `EXISTS ${subQuery}`;
          },
          { saleName: `%${searchSaleName}%` },
        );
      }

      if (searchAdditionalLedger || searchAdditionalLedgerGUID) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('sale_detail', 'ed').where('ed.saleId = sale.id');
            if (searchAdditionalLedger) {
              subQuery.andWhere('ed.saleLedger LIKE :saleLedger');
            }
            if (searchAdditionalLedgerGUID) {
              subQuery.andWhere('ed.saleLedgerGUID = :saleLedgerGUID');
            }
            return `EXISTS ${subQuery.getQuery()}`;
          },
          { saleLedger: `%${searchAdditionalLedger}%`, saleLedgerGUID: searchAdditionalLedgerGUID },
        );
      }

      if (searchStockLedger || searchStockLedgerGUID) {
        queryBuilder.andWhere(
          qb => {
            const subQuery = qb.subQuery().select('ed.id').from('sale_detail', 'ed').where('ed.saleId = sale.id');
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

      if (searchSaleLedgerGUID) {
        if (salesType !== ESaleType.WITH_ITEM) {
          queryBuilder.andWhere(
            qb => {
              const subQuery = qb.subQuery().select('ed.id').from('sale_detail', 'ed').where('ed.saleId = sale.id').andWhere('ed.saleLedgerGUID = :saleLedgerGUID').getQuery();
              return `EXISTS ${subQuery}`;
            },
            { saleLedgerGUID: searchSaleLedgerGUID },
          );
        } else {
          queryBuilder.andWhere('sale.saleLedgerGUID = :saleLedgerGUID', { saleLedgerGUID: searchSaleLedgerGUID });
        }
      }
      if (search) {
        const lowerSearch = `%${search.toLowerCase()}%`;
        queryBuilder.andWhere(`(LOWER(sale.invoiceNo) LIKE :search OR LOWER(sale.partyName) LIKE :search)`, {
          search: lowerSearch,
        });
      }

      const sortableColumns = ['originalFileName', 'invoiceDate', 'invoiceNo', 'total', 'partyName', 'baseTotal', 'subTotal', 'CGST', 'SGST', 'IGST', 'TCS', 'createdAt'];
      if (sortableColumns.includes(sortBy)) {
        const columnPrefix = ['originalFileName'].includes(sortBy) ? 'saleFileUpload' : 'sale';
        queryBuilder.orderBy(`${columnPrefix}.${sortBy}`, sortOrder);
      } else {
        // Default sorting if column is not recognized
        queryBuilder.orderBy('sale.id', 'ASC');
      }

      // Pagination
      if (page && limit) {
        queryBuilder.skip((+page - 1) * +limit).take(+limit);
      }

      const [data, totalCount] = await queryBuilder.getManyAndCount();

      const saleTdsTcsDetail: Partial<SaleTdsDetails | SaleTcsDetails> = {
        ledger: null,
        ledgerGUID: null,
        assessableValue: 0,
        rate: 0,
        amount: 0,
      };

      const mappedData = data.map(item => ({
        ...item,
        saleTdsDetails: { ...saleTdsTcsDetail, ...item.saleTdsDetails[0] },
        saleTcsDetails: { ...saleTdsTcsDetail, ...item.saleTcsDetails[0] },
      }));
      return { data: mappedData, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async updateBulkItem(id: number, updateExpenseDto: UpdateSaleDetailsDto) {
    try {
      const updatedExpenseInfo = await this.saleHelperService.updateSaleItem(id, updateExpenseDto);
      return updatedExpenseInfo;
    } catch (error) {
      console.log(error);
      throw new ConflictException(responseMessage.errorOccurred('Update'));
    }
  }

  async updateBulk(companyId: number, id: number, updateSaleDto: UpdateBulkSaleDto, req: ExtendedRequest) {
    if (updateSaleDto.processStatus === ESaleProcessStatus.UNDER_REVIEW || updateSaleDto.processStatus === ESaleProcessStatus.APPROVED) {
      /** Validate Sale Payload if user is moving invoice into push to review */
      this.saleHelperService.validateSalesPayload(updateSaleDto);
      /** Validate Sale Payload Calculation if user is moving invoice into push to review */
      this.saleHelperService.validateSalesCalculation(updateSaleDto);
    }

    /** Update Sale info */
    const updatedExpenseInfo = await this.saleHelperService.updateSale(companyId, id, updateSaleDto, req);

    await Promise.all([
      /** Create Sale Ledger Mapping */
      this.saleHelperService.createSaleLedgerMapper(updatedExpenseInfo, companyId, req),

      /** Create Sale Item Ledger Mapping */
      this.saleHelperService.createSaleItemLedgerMapper(updatedExpenseInfo, companyId, req),
    ]);

    return updatedExpenseInfo;
  }

  async setDefaultWithStatusAndMap(updateSalesDto: SetDefaultAndMapManySalesDto, req: ExtendedRequest) {
    if (!updateSalesDto.defaultInvoiceValue.length) throw new NotFoundException(responseMessage.notFoundMessage('default invoice value'));
    try {
      await this.saleHelperService.calculateAndDetDefaultWithMap(updateSalesDto, req);
    } catch (error) {
      throw error;
    }
  }

  async updateManyBulkItem(updateSalesDto: UpdateManySalesDto) {
    if (!updateSalesDto.id.length) throw new NotFoundException(responseMessage.notFoundMessage('id'));

    try {
      await this.saleHelperService.calculateAndUpdateManyExpense(updateSalesDto);
    } catch (error) {
      console.log(error);
      throw new ConflictException(responseMessage.errorOccurred('Update'));
    }
  }
}

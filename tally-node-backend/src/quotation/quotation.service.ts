import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Quotation } from 'src/entities/quotation.entity';
import { DataSource, In, IsNull, Repository } from 'typeorm';
import { CreateQuotationDto } from './dto/create-quotations.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { EAuditType, EEventType, EFileUploadModule, EQuotationProcessStatus } from 'src/common/utilities/db.utils';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { AuditLog } from 'src/entities/auditLog.entity';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { QuotationItemDetail } from 'src/entities/quotationItemDetail.entity';
import { QuotationAddItemDetail } from 'src/entities/quotationAddItemDetail.entity';
import moment from 'moment';
import { UpdateQuotationDto } from './dto/update-quotation.dto';
import { QuotationHelperService } from './helper/quotation.helper.service';
import { GetAllQuotationsDto } from './dto/get-all-quotations.dto';
import { DeleteQuotationDto } from './dto/delete-quotations.dto';
import { QuotationNoSequence } from 'src/entities/quotationNoSequence.entity';
import { QuotationSetupService } from 'src/quotation-setup/quotation-setup.service';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { InvoiceService } from 'src/invoice/invoice.service';
import { LookupMasterDataConstant } from 'src/common/constants/lookup-master-data.constant';
import { DownloadQuotationDto } from './dto/download-quotation.dto';
import { QuotationSetupSeriesDto } from 'src/quotation-setup/dto/create-quotation-setup.dto';
import { CompanyConfigService } from 'src/company-config/company-config.service';
import { Files } from 'src/entities/file.entity';
import { S3Service } from 'src/common/service/s3.service';
import { SQSUtils } from 'src/common/utilities/sqs.utils';

@Injectable()
export class QuotationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly auditLogService: AuditLogService,
    private readonly quotationHelperService: QuotationHelperService,
    private readonly quotationSetupService: QuotationSetupService,
    private readonly invoiceService: InvoiceService,
    private readonly companyConfigService: CompanyConfigService,
    private readonly s3Service: S3Service,

    @InjectRepository(Files)
    private readonly filesRepository: Repository<Files>,

    @InjectRepository(Quotation)
    private readonly quotationRepository: Repository<Quotation>,

    @InjectRepository(QuotationNoSequence)
    private readonly quotationNoSequenceRepository: Repository<QuotationNoSequence>,
  ) {}

  async create(companyId: number, createQuotationDto: CreateQuotationDto, req: any) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    this.quotationHelperService.validateQuotationPayload(createQuotationDto);

    const { quotationItemDetails, quotationAddItemDetails, ...quotationData } = createQuotationDto;
    if (quotationData.quotationDate) {
      quotationData.quotationDate = moment(quotationData.quotationDate).format('YYYY-MM-DD HH:mm:ss');
    }
    if (quotationData.validUpto) {
      quotationData.validUpto = moment(quotationData.validUpto).format('YYYY-MM-DD HH:mm:ss');
    }

    // 4. Get the next quotation number using your function
    const { nextQuotationNo, quotationNoDigit, isNewSequence, subSeriesName } = await this.getQuotationNoSequence(companyId, quotationData.seriesName);

    if (nextQuotationNo !== quotationData.quotationNo) {
      throw new BadRequestException(responseMessage.invalidField(`billNo (expected : ${nextQuotationNo})`));
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.startTransaction();

      // Save Quotation
      const newQuotation = new Quotation();
      Object.assign(newQuotation, quotationData);
      newQuotation.companyId = companyId;
      newQuotation.quotationNoDigit = quotationNoDigit;
      newQuotation.processStatus = EQuotationProcessStatus.SAVED;
      newQuotation.createdBy = req.userDetails.userId;
      newQuotation.createdByIp = CommonUtils.getIpFromReq(req);

      const savedQuotation = await queryRunner.manager.save(Quotation, newQuotation);

      // Batch Insert QuotationItemDetail
      if (quotationItemDetails?.length > 0) {
        const quotationDetailToInsert = quotationItemDetails.map(item => {
          const newQuotationItemDetail = new QuotationItemDetail();
          Object.assign(newQuotationItemDetail, item);
          newQuotationItemDetail.quotationId = savedQuotation.id;
          return newQuotationItemDetail;
        });
        await queryRunner.manager.save(QuotationItemDetail, quotationDetailToInsert);
      }

      // Batch Insert QuotationAddItemDetail
      if (quotationAddItemDetails?.length > 0) {
        const quotationAddItemDetailsToInsert = quotationAddItemDetails.map(item => {
          const newQuotationAddItemDetail = new QuotationAddItemDetail();
          Object.assign(newQuotationAddItemDetail, item);
          newQuotationAddItemDetail.quotationId = savedQuotation.id;
          return newQuotationAddItemDetail;
        });
        await queryRunner.manager.save(QuotationAddItemDetail, quotationAddItemDetailsToInsert);
      }

      if (isNewSequence) {
        const newQuotationNoSequence = new QuotationNoSequence();
        newQuotationNoSequence.lastQuotationNo = quotationNoDigit;
        newQuotationNoSequence.companyId = companyId;
        newQuotationNoSequence.seriesName = quotationData.seriesName ? quotationData.seriesName : null;
        newQuotationNoSequence.subSeriesName = subSeriesName ? subSeriesName : null;
        await queryRunner.manager.save(QuotationNoSequence, newQuotationNoSequence);
      } else {
        await queryRunner.manager.increment(
          QuotationNoSequence,
          {
            companyId,
            seriesName: quotationData.seriesName ? quotationData.seriesName : IsNull(),
            subSeriesName: subSeriesName ? subSeriesName : IsNull(),
          },
          'lastQuotationNo',
          1,
        );
      }
      await queryRunner.manager.update(Quotation, { id: savedQuotation.id }, { originalQuotationId: savedQuotation.id });
      await queryRunner.commitTransaction();

      SQSUtils.createEvent({
        eventType: savedQuotation.clonedFromQuotationId ? EEventType.CLONE : EEventType.ADDED,
        refId: savedQuotation.id,
        refName: this.quotationRepository.metadata.tableName,
        userId: req.userDetails.userId,
        userName: req.userDetails.userDisplayName,
        companyId: companyId,
      });
      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.CREATE;
      newAuditLog.entityName = this.quotationRepository.metadata.tableName;
      newAuditLog.p_key = savedQuotation.id;
      newAuditLog.newData = JSON.stringify({ ...savedQuotation });
      this.auditLogService.createAuditLog(newAuditLog);

      return { ...savedQuotation };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async update(companyId: number, id: number, updateQuotationDto: UpdateQuotationDto, req: ExtendedRequest): Promise<Quotation> {
    const updatedQuotationInfo = await this.quotationHelperService.updateQuotation(companyId, id, updateQuotationDto, req);
    SQSUtils.createEvent({
      eventType: EEventType.UPDATED,
      refId: updatedQuotationInfo.id,
      refName: this.quotationRepository.metadata.tableName,
      userId: req.userDetails.userId,
      userName: req.userDetails.userDisplayName,
      companyId: companyId,
    });
    return updatedQuotationInfo;
  }

  async findById(companyId: number, id: number): Promise<Quotation> {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

      const data = await this.quotationRepository.findOne({
        where: { id, companyId },
        relations: {
          quotationItemDetails: true,
          quotationAddItemDetails: true,
        },
      });
      if (!data) {
        throw new ConflictException(responseMessage.notFoundMessage('Quotation'));
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  async findAllQuotation(getAllQuotationsDto: GetAllQuotationsDto) {
    try {
      const {
        companyId,
        page,
        limit,
        searchQuotationNumber,
        searchQuotationFromDate,
        searchQuotationToDate,
        searchPartyName,
        searchFromBaseTotal,
        searchToBaseTotal,
        searchFromSubTotal,
        searchToSubTotal,
        processStatus,
        sortBy,
        sortOrder,
      } = getAllQuotationsDto;

      const queryBuilder = this.quotationRepository
        .createQueryBuilder('quotation')
        .where('quotation.companyId = :companyId AND quotation.isLatest = true', { companyId: companyId })
        .leftJoinAndSelect('quotation.createdByUser', 'createdByUser') // Keep the left join with user
        .select([
          'quotation.id',
          'quotation.status',
          'quotation.quotationNo',
          'quotation.prefix',
          'quotation.suffix',
          'quotation.quotationDate',
          'quotation.partyName',
          'quotation.version',
          'quotation.baseTotal',
          'quotation.subTotal',
          'quotation.CGST',
          'quotation.SGST',
          'quotation.IGST',
          'quotation.gstSubTotal',
          'quotation.grandTotal',
          'quotation.processStatus',
          'quotation.quotationType',
          'quotation.invoiceId',
          'quotation.originalQuotationId',
          'quotation.clonedFromQuotationId',
          'createdByUser.displayName',
          'quotation.createdAt',
          'quotation.updatedAt',
        ]);

      // Add search filters
      if (searchQuotationNumber) {
        queryBuilder.andWhere('quotation.quotationNo LIKE :quotationNo', {
          quotationNo: `%${searchQuotationNumber}%`,
        });
      }
      if (searchQuotationFromDate || searchQuotationToDate) {
        const fromDate1 = searchQuotationFromDate ? moment(searchQuotationFromDate).format('YYYY-MM-DD') : null;
        const toDate1 = searchQuotationToDate ? moment(searchQuotationToDate).format('YYYY-MM-DD') : null;
        if (fromDate1 && toDate1) {
          queryBuilder.andWhere('quotation.quotationDate BETWEEN :fromDate AND :toDate', { fromDate: fromDate1, toDate: toDate1 });
        } else if (fromDate1) {
          queryBuilder.andWhere('quotation.quotationDate >= :fromDate', { fromDate: fromDate1 });
        } else if (toDate1) {
          queryBuilder.andWhere('quotation.quotationDate <= :toDate', { toDate: toDate1 });
        }
      }
      if (searchPartyName) {
        queryBuilder.andWhere('quotation.partyName LIKE :partyName', {
          partyName: `%${searchPartyName}%`,
        });
      }

      if (searchFromBaseTotal && searchToBaseTotal) {
        queryBuilder.andWhere('quotation.baseTotal BETWEEN :fromBaseTotal AND :toBaseTotal', {
          fromBaseTotal: +searchFromBaseTotal,
          toBaseTotal: +searchToBaseTotal,
        });
      }
      if (searchFromSubTotal && searchToSubTotal) {
        queryBuilder.andWhere('quotation.subTotal BETWEEN :fromSubTotal AND :toSubTotal', { fromSubTotal: +searchFromSubTotal, toSubTotal: +searchToSubTotal });
      }

      if (processStatus) {
        queryBuilder.andWhere('quotation.processStatus = :processStatus', { processStatus: processStatus });
      }

      const sortableColumns = ['originalFileName', 'quotationDate', 'quotationNo', 'partyName', 'baseTotal', 'subTotal', 'gstSubTotal', 'processStatus', 'grandTotal', 'createdAt'];
      if (sortableColumns.includes(sortBy)) {
        queryBuilder.orderBy(`quotation.${sortBy}`, sortOrder);
      } else {
        // Default sorting if column is not recognized
        queryBuilder.orderBy('quotation.updatedAt', 'DESC');
      }

      // Pagination
      if (page && limit) {
        queryBuilder.skip((+page - 1) * +limit).take(+limit);
      }

      const [data, totalCount] = await queryBuilder.getManyAndCount();
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async delete(deleteQuotationDto: DeleteQuotationDto, req: ExtendedRequest): Promise<void> {
    try {
      const { id, companyId } = deleteQuotationDto;

      const quotation = await this.quotationRepository.find({
        cache: false,
        where: { id: In(id), company: { id: companyId } },
        select: { id: true },
      });

      if (quotation.length === 0) throw new NotFoundException(responseMessage.notFoundForGiven('Quotation', 'IDs'));

      await this.quotationRepository.softDelete({ id: In(quotation.map(e => e.id)) });
      quotation.forEach(e => {
        SQSUtils.createEvent({
          eventType: EEventType.DELETED,
          refId: e.id,
          refName: this.quotationRepository.metadata.tableName,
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

  async getQuotationNoSequence(
    companyId: number,
    seriesName: string,
  ): Promise<{ nextQuotationNo: string; quotationNoDigit: number; isNewSequence: boolean; subSeriesName: string | null; prefix: string; suffix: string }> {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    let nextQuotationNo = 1;
    let subSeriesName = null;
    let quotationSetupSeries: QuotationSetupSeriesDto | null = null;

    if (seriesName) {
      const quotationSetup = await this.quotationSetupService.getQuotationSetup(companyId);
      quotationSetupSeries = quotationSetup.series.find(e => e.seriesName === seriesName);
      if (!quotationSetupSeries) {
        throw new NotFoundException(responseMessage.notFoundMessage('Quotation Series'));
      }
      switch (quotationSetupSeries.resetSeries) {
        case LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.QUOTATION_SERIES_RESET_TYPE.MONTHLY:
          subSeriesName = moment().format('YYYY-MM');
          break;
        case LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.QUOTATION_SERIES_RESET_TYPE.YEARLY:
          subSeriesName = moment().format('YYYY');
          break;
        default:
          break;
      }
    }

    const quotationNoSequence = await this.quotationNoSequenceRepository.findOne({
      where: {
        companyId,
        seriesName: seriesName ? seriesName : IsNull(),
        subSeriesName: subSeriesName ? subSeriesName : IsNull(),
      },
    });

    if (quotationNoSequence) {
      nextQuotationNo = quotationNoSequence.lastQuotationNo + 1;
    } else if (quotationSetupSeries) {
      nextQuotationNo = quotationSetupSeries.srNo;
    }
    if (subSeriesName) {
      quotationSetupSeries.prefix = this.quotationHelperService.replaceQuotationSeriesPlaceholder(quotationSetupSeries.prefix);
      quotationSetupSeries.suffix = this.quotationHelperService.replaceQuotationSeriesPlaceholder(quotationSetupSeries.suffix);
    }
    return {
      nextQuotationNo: quotationSetupSeries ? `${quotationSetupSeries.prefix || ''}${nextQuotationNo}${quotationSetupSeries.suffix || ''}` : nextQuotationNo.toString(),
      quotationNoDigit: nextQuotationNo,
      isNewSequence: !quotationNoSequence,
      subSeriesName,
      prefix: quotationSetupSeries?.prefix || '',
      suffix: quotationSetupSeries?.suffix || '',
    };
  }

  async cloneQuotation(companyId: number, quotationId: number, req: ExtendedRequest) {
    // 1. Fetch original quotation with item details
    const quotationInfo = await this.findById(companyId, quotationId);
    if (!quotationInfo) throw new BadRequestException(responseMessage.notFoundMessage('Quotation'));

    // 2. Prepare item details (remove fields that should not be cloned)
    const quotationItemDetails =
      quotationInfo.quotationItemDetails?.map(item => {
        const { id, quotationId, createdAt, updatedAt, ...rest } = item;
        return { ...rest };
      }) || [];

    const quotationAddItemDetails =
      quotationInfo.quotationAddItemDetails?.map(item => {
        const { id, quotationId, createdAt, updatedAt, ...rest } = item;
        return { ...rest };
      }) || [];

    // 3. Build the DTO (exclude unwanted fields)
    const { id, createdAt, updatedAt, deletedAt, version, invoiceId, quotationItemDetails: _qid, quotationAddItemDetails: _qaid, ...quotationData } = quotationInfo;

    // 4. Get the next quotation number using your function
    const { nextQuotationNo } = await this.getQuotationNoSequence(companyId, quotationData.seriesName);

    // 5. Prepare the DTO
    const createQuotationDto: CreateQuotationDto = {
      ...quotationData,
      quotationNo: nextQuotationNo,
      quotationDate: quotationData.quotationDate ? moment(quotationData.quotationDate, 'YYYY-MM-DD').format('YYYY-MM-DD HH:mm:ss') : null,
      validUpto: quotationData.validUpto ? moment(quotationData.validUpto, 'YYYY-MM-DD').format('YYYY-MM-DD HH:mm:ss') : quotationData.validUpto,
      quotationItemDetails,
      quotationAddItemDetails,
      clonedFromQuotationId: quotationId,
    };

    // 6. Call the create method
    return this.create(companyId, createQuotationDto, req);
  }

  async convertQuotationToInvoice(quotationId: number, companyId: number, req: ExtendedRequest) {
    if (!quotationId) {
      throw new BadRequestException(responseMessage.requiredField('quotationId'));
    }

    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    const quotationInfo = await this.quotationRepository.findOne({
      where: { id: quotationId, companyId },
      relations: {
        quotationItemDetails: true,
        quotationAddItemDetails: true,
        company: { cityId: { state: true } },
      },
    });

    if (!quotationInfo) {
      throw new ConflictException(responseMessage.notFoundMessage('Quotation'));
    }

    const createInvoiceDto = await this.quotationHelperService.convertQuotationToInvoice(quotationInfo);
    if (createInvoiceDto.voucherType && createInvoiceDto.voucherNumberSerial) {
      const billNoSequence = await this.invoiceService.getBillNoSequence({
        companyId,
        voucherNumberSerial: createInvoiceDto.voucherNumberSerial,
        voucherTypeGUID: createInvoiceDto.voucherTypeGUID,
      });
      createInvoiceDto.billNo = billNoSequence.nextBillNo;
    }
    const isCreatedFromEInvoice = await this.invoiceService.create(companyId, createInvoiceDto, req, true);
    if (!isCreatedFromEInvoice.id) {
      throw new InternalServerErrorException(responseMessage.errorOccurred('converting invoice into sale'));
    }
    await this.quotationRepository.update({ id: quotationId }, { invoiceId: isCreatedFromEInvoice.id, processStatus: EQuotationProcessStatus.INVOICE_GENERATED });
    return;
  }

  async downloadQuotation(companyId: number, quotationId: number): Promise<{ data: DownloadQuotationDto; quotationTemplateFileName: string; isLandscape: boolean }> {
    if (!quotationId) {
      throw new BadRequestException(responseMessage.requiredField('quotationId'));
    }
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    const quotationInfo = await this.quotationRepository.findOne({
      where: { id: quotationId, companyId },
      relations: {
        quotationItemDetails: true,
        quotationAddItemDetails: true,
        company: { cityId: { state: true } },
      },
    });

    if (!quotationInfo) {
      throw new ConflictException(responseMessage.notFoundMessage('Quotation'));
    }
    const quotationSetupInfo = await this.quotationSetupService.getQuotationSetup(companyId);
    let quotationSeriesInfo: QuotationSetupSeriesDto | null = null;
    let quotationTemplateFileName = 'portrait-quotation';
    let isLandscape = false;

    if (quotationSetupInfo) {
      if (quotationInfo.seriesName && quotationSetupInfo.series?.length) {
        quotationSeriesInfo = quotationSetupInfo.series.find(e => e.seriesName === quotationInfo.seriesName);
      }

      switch (quotationSetupInfo.template) {
        case LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.QUOTATION_TEMPLATE_TYPE.PORTRAIT:
          quotationTemplateFileName = 'portrait-quotation';
          break;
        case LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.QUOTATION_TEMPLATE_TYPE.ACCO_TEMP:
          quotationTemplateFileName = 'acco_temp';
          break;
        case LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.QUOTATION_TEMPLATE_TYPE.LANDSCAPE:
          quotationTemplateFileName = 'landscape-quotation';
          isLandscape = true;
          break;
        default:
          break;
      }
    }

    const companyConfig = await this.companyConfigService.getCompanyConfig(companyId);
    const companyAssets = await this.filesRepository.findOne({ where: { refId: companyId, moduleName: EFileUploadModule.COMPANY } });

    const gstRateSummaries: { [key: number]: any } = {};

    const totals = {
      totalQty: 0,
      totalTaxableAmt: 0,
      totalCGstRate: 0,
      totalSGstRate: 0,
      totalIGstRate: 0,
      totalCGstAmount: 0,
      totalSGstAmount: 0,
      totalIGstAmount: 0,
      totalAmounts: 0,
    };
    const data: DownloadQuotationDto = {
      ...quotationInfo,
      grandTotalInWord: CommonUtils.convertNumberToWords(quotationInfo.grandTotal),

      quotationItemDetails: quotationInfo.quotationItemDetails.map((e, index) => {
        totals.totalQty += +e.quantity;
        totals.totalTaxableAmt += +e.amount;
        totals.totalCGstRate += +e.CGSTRate;
        totals.totalSGstRate += +e.SGSTRate;
        totals.totalIGstRate += +e.IGSTRate;
        totals.totalCGstAmount += +e.CGSTAmount;
        totals.totalSGstAmount += +e.SGSTAmount;
        totals.totalIGstAmount += +e.IGSTAmount;
        totals.totalAmounts += +e.amount + +e.CGSTAmount + +e.SGSTAmount + +e.IGSTAmount;
        // Calculate total GST rate
        const totalGSTRate = e.GSTRate;

        // // Update gstRateSummaries
        if (!gstRateSummaries[totalGSTRate]) {
          gstRateSummaries[totalGSTRate] = {
            totalGst: totalGSTRate,
            totalTaxableAmt: +e.amount,
            totalCGST: +e.CGSTRate,
            totalSGST: +e.SGSTRate,
            totalIGST: +e.IGSTRate,
            totalCGSTAmt: +e.CGSTAmount,
            totalSGSTAmt: +e.SGSTAmount,
            totalIGSTAmt: +e.IGSTAmount,
            totalAmount: +e.subTotal,
          };
        } else {
          // Accumulate values instead of overwriting
          gstRateSummaries[totalGSTRate].totalTaxableAmt += +e.amount;
          gstRateSummaries[totalGSTRate].totalCGST += +e.CGSTRate;
          gstRateSummaries[totalGSTRate].totalSGST += +e.SGSTRate;
          gstRateSummaries[totalGSTRate].totalIGST += +e.IGSTRate;
          gstRateSummaries[totalGSTRate].totalCGSTAmt += +e.CGSTAmount;
          gstRateSummaries[totalGSTRate].totalSGSTAmt += +e.SGSTAmount;
          gstRateSummaries[totalGSTRate].totalIGSTAmt += +e.IGSTAmount;
          gstRateSummaries[totalGSTRate].totalAmount +=
            gstRateSummaries[totalGSTRate].totalTaxableAmt +
            gstRateSummaries[totalGSTRate].totalCGSTAmt +
            gstRateSummaries[totalGSTRate].totalSGSTAmt +
            gstRateSummaries[totalGSTRate].totalIGSTAmt;
        }

        return {
          index: index + 1,
          itemNameGUID: e.itemNameGUID,
          itemName: e.itemName,
          description: e.description,
          hsnSacCode: e.hsnSacCode,
          stockItemUnit: e.stockItemUnit,
          quantity: e.quantity,
          rate: e.rate,
          discount: e.discount,
          amount: e.amount,
          CGSTAmount: e.CGSTAmount,
          SGSTAmount: e.SGSTAmount,
          IGSTAmount: e.IGSTAmount,
          CGSTRate: e.CGSTRate,
          SGSTRate: e.SGSTRate,
          IGSTRate: e.IGSTRate,
          subTotal: e.subTotal,
          GSTRate: e.GSTRate,
          GSTAmount: e.GSTAmount,
        };
      }),

      quotationAddItemDetails: quotationInfo.quotationAddItemDetails.map((e, i) => ({ ...e, index: i + 1 })),
      companyGSTIN: quotationSeriesInfo?.companyGSTIN || quotationInfo.company?.gstNumber,
      companyAdd: quotationSeriesInfo?.address1
        ? CommonUtils.formateAddress(quotationSeriesInfo.address1, quotationSeriesInfo.address2, quotationSeriesInfo.address3, quotationSeriesInfo.address4, '')
        : CommonUtils.formateAddress(
            quotationInfo.company?.address,
            quotationInfo.company?.locality,
            quotationInfo.company?.cityId?.name,
            quotationInfo.company?.cityId?.state?.name,
            '',
          ),
      companyEmail: quotationSeriesInfo?.email,
      companyPhone: quotationSeriesInfo?.phoneNo,
      companyTermsAndCondition: quotationSeriesInfo?.termsAndCondition,
      quotationDate: quotationInfo.quotationDate ? moment(quotationInfo.quotationDate, 'YYYY-MM-DD').format('DD-MM-YYYY') : null,
      validUpto: quotationInfo.validUpto ? moment(quotationInfo.validUpto, 'YYYY-MM-DD').format('DD-MM-YYYY') : null,
      acHolderName: companyConfig?.acHolderName || '',
      bankName: companyConfig?.bankName || '',
      accountNo: companyConfig?.accountNo || '',
      branchName: companyConfig?.branchName || '',
      branchIfsc: companyConfig?.branchIfsc || '',
      totalQty: totals.totalQty,
      totalTaxableAmt: totals.totalTaxableAmt,
      totalCGstAmount: totals.totalCGstAmount,
      totalSGstAmount: totals.totalSGstAmount,
      totalIGstAmount: totals.totalIGstAmount,
      totalAmounts: totals.totalAmounts,
      gstRateSummaries: gstRateSummaries,
      companyLogo: companyAssets?.filePath ? await this.s3Service.getFilePathFromUrl(companyAssets?.filePath, process.env.AWS_S3_BUCKET_NAME, 10000) : '',
    };

    if (quotationInfo.processStatus === EQuotationProcessStatus.SAVED) {
      await this.quotationRepository.update({ id: quotationId }, { processStatus: EQuotationProcessStatus.DOWNLOADED });
    }

    return { quotationTemplateFileName, data, isLandscape };
  }
}

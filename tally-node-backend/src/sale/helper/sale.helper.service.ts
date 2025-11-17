import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import moment from 'moment';
import { CommonUtils } from 'src/common/utilities/common.utils';
import {
  EAuditType,
  ECompanyGstLedgerMappingModuleType,
  ECompanyLedgerMappingModuleType,
  EEventType,
  EGstType,
  EInvoiceSource,
  EItemGSTMapType,
  ESaleProcessStatus,
  ESaleType,
  ESrNoSequenceType,
} from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { Company } from 'src/entities/company.entity';
import { Sale } from 'src/entities/sale.entity';
import { SaleFileUpload } from 'src/entities/saleFileUpload.entity';
import { CreateOcrFileUploadDTO } from 'src/accomation-ocr/dto/create-ocr-file-upload.dto';
import { DataSource, EntityTarget, In, ObjectLiteral, QueryRunner, Repository } from 'typeorm';
import { CreateSaleDetailsDto, CreateSaleDto } from '../dto/create-sales.dto';
import { UpdateSaleDto } from '../dto/update-sales.dto';
import { SaleDetail } from 'src/entities/saleDetail.entity';
import { SaleAddItemDetail } from 'src/entities/saleAddItemDetail.entity';
import { SaleTdsDetails } from 'src/entities/saleTdsDetails.entity';
import { SaleTcsDetails } from 'src/entities/saleTcsDetails.entity';
import { SaleGstDetails } from 'src/entities/saleGstDetails.entity';
import { AuditLog } from 'src/entities/auditLog.entity';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { SaleLedgerMapping } from 'src/entities/saleLedgerMapping.entity';
import { SaleItemLedgerMapping } from 'src/entities/saleItemLedgerMapping.entity';
import { CalculationValidationUtils } from 'src/common/utilities/calculationValidation.utils';
import { CompanyLedgerMapping } from 'src/entities/companyLedgerMapping.entity';
import { CompanyGstLedgerMapping } from 'src/entities/companyGstLedgerMapping.entity';
import { LookupMasterDataConstant } from 'src/common/constants/lookup-master-data.constant';
import { IResponseData } from 'src/common/models/accomationOcr.model';
import { UpdateSaleDetailsDto } from '../dto/update-bulk-sale-item.dto';
import { DefaultInvoiceValueDto, SetDefaultAndMapManySalesDto } from '../dto/set-default-and-map-many-sales.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { UpdateManySalesDto } from '../dto/update-many-sales.dto';
import { OrganizationInvoiceUpload } from 'src/entities/organizationInvoiceUpload.entity';
import { SrNoSequenceService } from 'src/sr-no-sequence/sr-no-sequence.service';
import { SQSUtils } from 'src/common/utilities/sqs.utils';

@Injectable()
export class SaleHelperService {
  @InjectRepository(Sale)
  private readonly saleRepository: Repository<Sale>;
  @InjectRepository(SaleDetail)
  private readonly saleDetailsRepository: Repository<SaleDetail>;
  @InjectRepository(SaleFileUpload)
  private readonly saleFileUploadRepository: Repository<SaleFileUpload>;
  @Inject(DataSource)
  private readonly dataSource: DataSource;
  @Inject(AuditLogService)
  private readonly auditLogService: AuditLogService;
  @Inject(SrNoSequenceService)
  private readonly srNoSequenceService: SrNoSequenceService;
  @InjectRepository(SaleLedgerMapping)
  private readonly saleLedgerMappingRepository: Repository<SaleLedgerMapping>;
  @InjectRepository(CompanyLedgerMapping)
  private readonly companyLedgerMappingRepository: Repository<CompanyLedgerMapping>;
  @InjectRepository(CompanyGstLedgerMapping)
  private readonly companyGstLedgerMappingRepository: Repository<CompanyGstLedgerMapping>;
  @InjectRepository(SaleItemLedgerMapping)
  private readonly saleItemLedgerMappingRepository: Repository<SaleItemLedgerMapping>;
  @InjectRepository(Company)
  private readonly companyRepository: Repository<Company>;

  async saveSaleFileUpload(fileS3Path: string, file: Express.Multer.File, createOcrFileUploadDTO: CreateOcrFileUploadDTO, company: Company, req: any) {
    const userIpAddress = CommonUtils.getIpFromReq(req);

    const newSaleFileUpload = new SaleFileUpload();
    newSaleFileUpload.fileName = fileS3Path;
    newSaleFileUpload.originalFileName = file.originalname;
    newSaleFileUpload.fileType = createOcrFileUploadDTO.fileType;
    newSaleFileUpload.pageType = createOcrFileUploadDTO.pageType;
    newSaleFileUpload.invoiceType = createOcrFileUploadDTO.invoiceType;
    newSaleFileUpload.pageCount = createOcrFileUploadDTO.pageCount;
    newSaleFileUpload.fromPage = createOcrFileUploadDTO.fromPage;
    newSaleFileUpload.toPage = createOcrFileUploadDTO.toPage;
    newSaleFileUpload.company = company;
    newSaleFileUpload.createdBy = req.userDetails.userId;
    newSaleFileUpload.documentId = `${company.id}${new Date().getTime()}`;
    newSaleFileUpload.createdByIp = userIpAddress;

    const savedSaleFileInfo = await this.saleFileUploadRepository.save(newSaleFileUpload);

    const newSale = new Sale();
    newSale.company = company;
    newSale.processStatus = ESaleProcessStatus.PROCESSING;
    newSale.createdBy = req.userDetails.userId;
    newSale.source = EInvoiceSource.OCR;
    newSale.saleFileUpload = savedSaleFileInfo;
    newSale.srNo = await this.srNoSequenceService.getNextSrNo(company.id, ESrNoSequenceType.SALES);
    newSale.createdByIp = userIpAddress;
    const savedSaleInfo = await this.saleRepository.save(newSale);

    await this.srNoSequenceService.updateSrNo(company.id, ESrNoSequenceType.SALES);

    SQSUtils.createEvent({
      eventType: EEventType.UPLOADED,
      refId: newSale.id,
      refName: this.saleRepository.metadata.tableName,
      userId: req.userDetails.userId,
      userName: req.userDetails.userDisplayName,
      companyId: company.id,
    });
    return { savedSaleFileInfo, savedSaleInfo };
  }

  async saveSaleFileUploadFromOrganizationUpload(organizationUpload: OrganizationInvoiceUpload, company: Company) {
    const newSaleFileUpload = new SaleFileUpload();
    newSaleFileUpload.fileName = organizationUpload.fileName;
    newSaleFileUpload.originalFileName = organizationUpload.originalFileName;
    newSaleFileUpload.fileType = organizationUpload.fileType;
    newSaleFileUpload.pageType = organizationUpload.pageType;
    newSaleFileUpload.invoiceType = organizationUpload.invoiceType;
    newSaleFileUpload.pageCount = organizationUpload.pageCount;
    newSaleFileUpload.fromPage = organizationUpload.fromPage;
    newSaleFileUpload.toPage = organizationUpload.toPage;
    newSaleFileUpload.company = company;
    newSaleFileUpload.createdBy = organizationUpload.createdBy;
    newSaleFileUpload.documentId = `${company.id}${new Date().getTime()}`;
    newSaleFileUpload.createdByIp = organizationUpload.createdByIp;
    newSaleFileUpload.accomationOcrJob = organizationUpload.accomationOcrJob;

    const savedSaleFileInfo = await this.saleFileUploadRepository.save(newSaleFileUpload);

    const newSale = new Sale();
    newSale.company = company;
    newSale.processStatus = ESaleProcessStatus.PROCESSING;
    newSale.createdBy = organizationUpload.createdBy.id;
    newSale.source = EInvoiceSource.OCR;
    newSale.saleFileUpload = savedSaleFileInfo;
    newSale.srNo = await this.srNoSequenceService.getNextSrNo(company.id, ESrNoSequenceType.SALES);
    newSale.createdByIp = organizationUpload.createdByIp;
    const savedSaleInfo = await this.saleRepository.save(newSale);

    await this.srNoSequenceService.updateSrNo(company.id, ESrNoSequenceType.SALES);

    return { savedSaleFileInfo, savedSaleInfo };
  }

  async setSaleErrorStatus(savedSaleInfo: Sale) {
    savedSaleInfo.processStatus = ESaleProcessStatus.ERROR;
    return this.saleRepository.save(savedSaleInfo);
  }

  async processBillFromAccomationOcrJob(saleFileUploadId: number, parsedData: any, isError: boolean, req: any) {
    const sale = await this.saleRepository.findOne({
      where: { saleFileUploadId },
    });

    if (sale) {
      if (isError) {
        sale.processStatus = ESaleProcessStatus.ERROR;
        this.saleRepository.save(sale);
      } else if (parsedData) {
        const saleDto = await this.convertAccomationResponseToSale(sale.companyId, parsedData);

        await this.updateSale(sale.companyId, sale.id, saleDto, req);
      }
    }
  }

  async convertAccomationResponseToSale(companyId: number, accomationOcrResponse: IResponseData): Promise<CreateSaleDto> {
    try {
      const saleDto: CreateSaleDto = {} as CreateSaleDto;
      const company = await this.companyRepository.findOne({ where: { id: companyId }, relations: { cityId: { state: true } } });
      saleDto.processStatus = ESaleProcessStatus.UPLOADED;
      saleDto.voucherDate = CommonUtils.validateAndFormatDate(accomationOcrResponse?.invoice_details?.invoice_date);
      saleDto.invoiceDate = CommonUtils.validateAndFormatDate(accomationOcrResponse?.invoice_details?.invoice_date);
      saleDto.invoiceNo = accomationOcrResponse?.invoice_details?.invoice_number;
      saleDto.voucherNumber = accomationOcrResponse?.invoice_details?.invoice_number;
      saleDto.partyName = accomationOcrResponse?.buyer_details?.buyer_name;
      saleDto.partyGSTINFromOCR = accomationOcrResponse?.buyer_details?.buyer_gst ?? null;
      const partyNameStrip = CommonUtils.stripToLowerText(saleDto.partyName) ?? null;
      await this.setSaleLedgerMapper(companyId, saleDto.partyGSTINFromOCR, partyNameStrip, saleDto);
      const gstType = CommonUtils.getGstTypeForOcrResponse({
        company,
        companyGstRegistrationType: saleDto.companyGstRegistrationType,
        gstRegistrationNumber: saleDto.gstRegistrationNumber,
        gstRegistrationState: saleDto.gstRegistrationState,
        partyGSTINFromMapper: saleDto.partyGSTIN,
        partyGSTINFromOCR: saleDto.partyGSTINFromOCR,
        partyState: saleDto.state,
      });
      saleDto.subTotal = 0;
      saleDto.CGST = 0;
      saleDto.SGST = 0;
      saleDto.IGST = 0;
      saleDto.addItemSubTotal = 0;
      saleDto.addItemBaseTotal = 0;

      saleDto.saleDetails = [];

      const gstRateGroups: { [key: string]: CreateSaleDetailsDto[] } = {};
      if (accomationOcrResponse?.item_details?.length) {
        if (!saleDto.saleType && accomationOcrResponse.item_details.some(x => x.item_quantity && Number(x.item_quantity) > 0)) {
          saleDto.saleType = ESaleType.WITH_ITEM;
        }
        saleDto.itemBaseTotal = 0;
        saleDto.itemSubTotal = 0;
        saleDto.itemCGST = 0;
        saleDto.itemSGST = 0;
        saleDto.itemIGST = 0;
        const isOneItem = accomationOcrResponse?.item_details?.length == 1;
        const isTotalSGstAmount = accomationOcrResponse?.order_details?.total_sgst;
        const isTotalCGstAmount = accomationOcrResponse?.order_details?.total_cgst;
        const isTotalIGstAmount = accomationOcrResponse?.order_details?.total_igst;

        const itemNames = new Set();

        accomationOcrResponse.item_details.forEach(item => itemNames.add(item.item_name));

        const existingItemLedgerMappingList = await this.saleItemLedgerMappingRepository.find({
          where: { itemName: In([...itemNames]), companyId },
        });

        for (const item of accomationOcrResponse.item_details) {
          const createSaleDetailsDto: CreateSaleDetailsDto = {
            saleName: item.item_name,
            saleLedger: null,
            saleLedgerGUID: null,
            stockItemLedger: null,
            stockItemLedgerGUID: null,
            stockItemUnit: null,
            description: item.item_description || item.item_name,
            hsnSacCode: item.item_hsn_sac_code,
            quantity: CommonUtils.extractNumericValues(item.item_quantity, 4) || 0,
            rate: CommonUtils.extractNumericValues(item.item_rate) || 0,
            discount: CommonUtils.extractNumericValues(item.discount_product_wise_percentage) || 0,
            amount: CommonUtils.extractNumericValues(item.item_value) || 0,
            GSTRate: CommonUtils.extractNumericValues(item.gst_rate) || 0,
            CGSTRate: CommonUtils.extractNumericValues(item.cgst_rate) || 0,
            CGSTAmount: isOneItem && isTotalCGstAmount ? CommonUtils.extractNumericValues(isTotalCGstAmount) : CommonUtils.extractNumericValues(item.cgst_amount) || 0,
            SGSTRate: CommonUtils.extractNumericValues(item.sgst_rate) || 0,
            SGSTAmount: isOneItem && isTotalSGstAmount ? CommonUtils.extractNumericValues(isTotalSGstAmount) : CommonUtils.extractNumericValues(item.sgst_amount) || 0,
            IGSTRate: CommonUtils.extractNumericValues(item.igst_rate) || 0,
            IGSTAmount: isOneItem && isTotalIGstAmount ? CommonUtils.extractNumericValues(isTotalIGstAmount) : CommonUtils.extractNumericValues(item.igst_amount) || 0,
            isRcmApplicable: false,
            taxabilityType: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TAXABILITY_TYPE_CD.TAXABLE,
            subTotal: 0,
          };
          this.setSaleAndGstItemLedgerMapper(existingItemLedgerMappingList, createSaleDetailsDto, saleDto.saleType, !!gstType);
          if (gstType === EGstType.S_CGST && (createSaleDetailsDto.GSTRate || item.gst_rate)) {
            createSaleDetailsDto.CGSTRate = (createSaleDetailsDto.GSTRate || CommonUtils.extractNumericValues(item.gst_rate)) / 2 || 0;
            createSaleDetailsDto.SGSTRate = (createSaleDetailsDto.GSTRate || CommonUtils.extractNumericValues(item.gst_rate)) / 2 || 0;
            createSaleDetailsDto.IGSTRate = 0;
            createSaleDetailsDto.IGSTAmount = 0;
          }

          if (gstType === EGstType.IGST && (item.gst_rate || createSaleDetailsDto.GSTRate)) {
            createSaleDetailsDto.CGSTRate = 0;
            createSaleDetailsDto.CGSTAmount = 0;
            createSaleDetailsDto.SGSTRate = 0;
            createSaleDetailsDto.SGSTAmount = 0;
            createSaleDetailsDto.IGSTRate = createSaleDetailsDto.GSTRate || CommonUtils.extractNumericValues(item.gst_rate) || 0;
          }

          if (createSaleDetailsDto.quantity && createSaleDetailsDto.amount && !createSaleDetailsDto.rate) {
            createSaleDetailsDto.rate = createSaleDetailsDto.amount / (createSaleDetailsDto.quantity * (1 - createSaleDetailsDto.discount / 100));
          }

          /** if quantity and rate found from OCR but amount not found from OCR then calculate it  */
          if (createSaleDetailsDto.quantity && createSaleDetailsDto.rate) {
            createSaleDetailsDto.amount = createSaleDetailsDto.quantity * createSaleDetailsDto.rate * (1 - createSaleDetailsDto.discount / 100);
          }

          /** If CGSTAmount and amount found from OCR but CGSTRate not found from OCR then calculate it */
          if (createSaleDetailsDto.CGSTAmount && createSaleDetailsDto.amount && !createSaleDetailsDto.CGSTRate) {
            createSaleDetailsDto.CGSTRate = CommonUtils.toFixedNumber((createSaleDetailsDto.CGSTAmount / createSaleDetailsDto.amount) * 100);
          }

          /** If SGSTAmount and amount found from OCR but SGSTRate not found from OCR then calculate it */
          if (createSaleDetailsDto.SGSTAmount && createSaleDetailsDto.amount && !createSaleDetailsDto.SGSTRate) {
            createSaleDetailsDto.SGSTRate = CommonUtils.toFixedNumber((createSaleDetailsDto.SGSTAmount / createSaleDetailsDto.amount) * 100);
          }

          /** If IGSTAmount and amount found from OCR but IGSTRate not found from OCR then calculate it */
          if (createSaleDetailsDto.IGSTAmount && createSaleDetailsDto.amount && !createSaleDetailsDto.IGSTRate) {
            createSaleDetailsDto.IGSTRate = CommonUtils.toFixedNumber((createSaleDetailsDto.IGSTAmount / createSaleDetailsDto.amount) * 100);
          }

          /** If CGSTRate and amount found from OCR but CGSTAmount not found from OCR then calculate it */
          if (createSaleDetailsDto.CGSTRate && createSaleDetailsDto.amount && !createSaleDetailsDto.CGSTAmount) {
            createSaleDetailsDto.CGSTAmount = CommonUtils.toFixedNumber((createSaleDetailsDto.amount * createSaleDetailsDto.CGSTRate) / 100);
          }

          /** If SGSTRate and amount found from OCR but SGSTAmount not found from OCR then calculate it */
          if (createSaleDetailsDto.SGSTRate && createSaleDetailsDto.amount && !createSaleDetailsDto.SGSTAmount) {
            createSaleDetailsDto.SGSTAmount = CommonUtils.toFixedNumber((createSaleDetailsDto.amount * createSaleDetailsDto.SGSTRate) / 100);
          }

          /** If IGSTRate and amount found from OCR but IGSTAmount not found from OCR then calculate it */
          if (createSaleDetailsDto.IGSTRate && createSaleDetailsDto.amount && !createSaleDetailsDto.IGSTAmount) {
            createSaleDetailsDto.IGSTAmount = CommonUtils.toFixedNumber((createSaleDetailsDto.amount * createSaleDetailsDto.IGSTRate) / 100);
          }

          /** Calculate item's subTotal */
          createSaleDetailsDto.subTotal = createSaleDetailsDto.amount + createSaleDetailsDto.CGSTAmount + createSaleDetailsDto.SGSTAmount + createSaleDetailsDto.IGSTAmount;

          saleDto.saleDetails.push(createSaleDetailsDto);

          /** Calculate All Item's SubTotal */
          saleDto.itemCGST += createSaleDetailsDto.CGSTAmount;
          saleDto.itemSGST += createSaleDetailsDto.SGSTAmount;
          saleDto.itemIGST += createSaleDetailsDto.IGSTAmount;
          saleDto.itemBaseTotal += createSaleDetailsDto.amount;
          saleDto.itemSubTotal += saleDto.itemBaseTotal + saleDto.itemCGST + saleDto.itemSGST + saleDto.itemIGST;

          /** Map Gst Rate */
          const itemGstRate = CommonUtils.toFixedNumber(createSaleDetailsDto.CGSTRate + createSaleDetailsDto.SGSTRate + createSaleDetailsDto.IGSTRate);
          if (itemGstRate) {
            if (gstRateGroups[itemGstRate]) {
              gstRateGroups[itemGstRate].push(createSaleDetailsDto);
            } else {
              gstRateGroups[itemGstRate] = [createSaleDetailsDto];
            }
          }
        }
      }

      /** Add Gst Details */
      saleDto.saleGstDetails = [];
      const gstRateGroupKeys = Object.keys(gstRateGroups);
      const gstLedgers = await this.companyGstLedgerMappingRepository.find({
        where: { companyId, gstRate: In(gstRateGroupKeys), moduleType: ECompanyGstLedgerMappingModuleType.SALES },
      });

      try {
        if (gstRateGroupKeys.length) {
          gstRateGroupKeys?.forEach(key => {
            const gstItems = gstRateGroups[key];
            const IGST = Number(key);
            const CS_Gst = IGST / 2;
            let groupItemCGST = 0;
            let groupItemSGST = 0;
            let groupItemIGST = 0;
            gstItems.forEach(item => {
              groupItemCGST += item.CGSTAmount;
              groupItemSGST += item.SGSTAmount;
              groupItemIGST += item.IGSTAmount;
              saleDto.CGST += item.CGSTAmount;
              saleDto.SGST += item.SGSTAmount;
              saleDto.IGST += item.IGSTAmount;
            });
            const mappedLedger = gstLedgers.find(x => x.gstRate == Number(key));
            saleDto.saleGstDetails.push({
              CGSTAmount: groupItemCGST,
              SGSTAmount: groupItemSGST,
              IGSTAmount: groupItemIGST,
              CGSTLedger: groupItemCGST ? (mappedLedger?.CGSTLedger ?? null) : null,
              SGSTLedger: groupItemSGST ? (mappedLedger?.SGSTLedger ?? null) : null,
              IGSTLedger: groupItemIGST ? (mappedLedger?.IGSTLedger ?? null) : null,
              CGSTLedgerGUID: groupItemCGST ? (mappedLedger?.CGSTLedgerGUID ?? null) : null,
              SGSTLedgerGUID: groupItemSGST ? (mappedLedger?.SGSTLedgerGUID ?? null) : null,
              IGSTLedgerGUID: groupItemIGST ? (mappedLedger?.IGSTLedgerGUID ?? null) : null,
              CGSTRate: CS_Gst ?? 0,
              SGSTRate: CS_Gst ?? 0,
              IGSTRate: IGST ?? 0,
              subTotal: groupItemCGST + groupItemSGST + groupItemIGST,
            });
          });
        }
      } catch (error) {
        throw error;
      }

      saleDto.baseTotal = CommonUtils.toFixedNumber(saleDto.itemBaseTotal);
      saleDto.subTotal = CommonUtils.toFixedNumber(saleDto.itemBaseTotal + saleDto.addItemBaseTotal);
      const tcsAssessableValue = saleDto.baseTotal + saleDto.itemCGST + saleDto.itemSGST + saleDto.itemIGST;
      const tdsAssessableValue = saleDto.baseTotal;

      saleDto.TDS = 0;
      saleDto?.saleTdsDetails?.forEach(x => {
        x.assessableValue = tdsAssessableValue;
        x.amount = Math.round((tdsAssessableValue * x.rate) / 100);
        saleDto.TDS += x.amount || 0;
      });

      saleDto.TCS = 0;
      saleDto?.saleTcsDetails?.forEach(x => {
        x.assessableValue = tcsAssessableValue;
        x.amount = Math.round((tcsAssessableValue * x.rate) / 100);
        saleDto.TCS += x.amount || 0;
      });
      saleDto.grandTotal = CommonUtils.toFixedNumber(saleDto.subTotal + saleDto.CGST + saleDto.SGST + saleDto.IGST + saleDto.TCS || 0);
      const isDuplicateSaleFound = await this.checkDuplicateSale(companyId, saleDto.invoiceNo, saleDto.invoiceDate, saleDto.partyName);
      if (isDuplicateSaleFound) {
        saleDto.processStatus = ESaleProcessStatus.DUPLICATE;
        saleDto.isDuplicate = true;
      }

      const roundGrandTotal = CommonUtils.toFixedNumber(Math.round(saleDto.grandTotal));
      const roundOfAmount = CommonUtils.toFixedNumber(roundGrandTotal - saleDto.grandTotal);
      saleDto.grandTotal = roundGrandTotal;
      saleDto.roundOfAmount = roundOfAmount;

      return saleDto;
    } catch (error) {
      throw error;
    }
  }

  async updateSale(companyId: number, id: number, updateSaleDto: UpdateSaleDto, req: any) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { saleDetails, saleAddItemDetails, saleTdsDetails, saleTcsDetails, saleGstDetails, ...updateData } = updateSaleDto;

      if (updateData.invoiceDate) {
        updateData.invoiceDate = moment(updateData.invoiceDate).format('YYYY-MM-DD HH:mm:ss');
      }
      const sale = await this.saleRepository.findOne({
        where: { id, companyId },
        relations: {
          saleDetails: true,
          saleAddItemDetails: true,
          saleTdsDetails: true,
          saleTcsDetails: true,
          saleGstDetails: true,
        },
      });

      if (!sale) {
        throw new NotFoundException(`Sale Invoice with ID ${id} not found.`);
      }

      const oldSale = Object.assign({}, sale);

      Object.assign(sale, updateData);
      sale.processStatus = updateData.processStatus ? updateData.processStatus : ESaleProcessStatus.SAVED;
      sale.updatedByIp = CommonUtils.getIpFromReq(req);
      sale.updatedBy = req.userDetails.userId;

      await queryRunner.startTransaction();

      const updatedSale = await queryRunner.manager.save(Sale, sale);

      if (saleDetails) {
        updatedSale.saleDetails = await this.processSaleEntity(sale.saleDetails, saleDetails, SaleDetail, updatedSale.id, queryRunner, req);
      }

      if (saleAddItemDetails) {
        updatedSale.saleAddItemDetails = await this.processSaleEntity(sale.saleAddItemDetails, saleAddItemDetails, SaleAddItemDetail, updatedSale.id, queryRunner, req);
      }

      if (saleTdsDetails) {
        updatedSale.saleTdsDetails = await this.processSaleEntity(sale.saleTdsDetails, saleTdsDetails, SaleTdsDetails, updatedSale.id, queryRunner, req);
      }

      if (saleTcsDetails) {
        updatedSale.saleTcsDetails = await this.processSaleEntity(sale.saleTcsDetails, saleTcsDetails, SaleTcsDetails, updatedSale.id, queryRunner, req);
      }

      if (saleGstDetails) {
        updatedSale.saleGstDetails = await this.processSaleEntity(sale.saleGstDetails, saleGstDetails, SaleGstDetails, updatedSale.id, queryRunner, req);
      }

      await queryRunner.commitTransaction();

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.UPDATE;
      newAuditLog.entityName = this.saleRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(updatedSale);
      newAuditLog.oldData = JSON.stringify(oldSale);
      this.auditLogService.createAuditLog(newAuditLog);

      return updatedSale;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error updating sale:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async processSaleEntity(existingEntities = [], newEntities = [], entityClass: EntityTarget<ObjectLiteral>, saleId: number, queryRunner: QueryRunner, req: any) {
    const userIpAddress = CommonUtils.getIpFromReq(req);
    const toUpdate = newEntities.filter(ne => existingEntities.some(ee => ee.id === ne.id));
    const toAdd = newEntities.filter(ne => !existingEntities.some(ee => ee.id === ne.id));
    const toDelete = existingEntities.filter(ee => !newEntities.some(ne => ne.id === ee.id));

    let latestEntities = [];

    // Delete removed entities
    if (toDelete.length > 0) {
      await queryRunner.manager.delete(
        entityClass,
        toDelete.map(ee => ee.id),
      );
    }

    // Update existing entities
    for (const entity of toUpdate) {
      const existingEntity = existingEntities.find(ee => ee.id === entity.id);
      Object.assign(existingEntity, entity);
      existingEntity.updatedByIp = userIpAddress;
      latestEntities.push(existingEntity);
    }

    // Add new entities
    if (toAdd.length > 0) {
      const entitiesToInsert = toAdd.map(item => ({
        ...item,
        saleId: saleId,
        createdByIp: userIpAddress,
      }));
      latestEntities.push(...entitiesToInsert);
    }

    if (latestEntities.length) {
      latestEntities = await queryRunner.manager.save(entityClass, latestEntities);
    }

    return latestEntities;
  }

  async checkDuplicateSale(companyId: number, invoiceNo: string, invoiceDate: string, partyName: string): Promise<boolean> {
    if (invoiceNo && invoiceDate && partyName) {
      const duplicateInvoiceInfo = await this.saleRepository.findOne({
        where: {
          companyId: companyId,
          invoiceNo: invoiceNo,
          invoiceDate: invoiceDate,
          partyName: partyName,
        },
        select: { id: true },
      });
      return !!duplicateInvoiceInfo;
    }
    return false;
  }

  async setSaleLedgerMapper(companyId: number, partyGSTINFromOCR: string, partyNameStrip: string | null, saleDto: CreateSaleDto) {
    let saleLedgerMapperInfo: SaleLedgerMapping = null;
    if (partyGSTINFromOCR && partyGSTINFromOCR.trim() !== '') {
      saleLedgerMapperInfo = await this.saleLedgerMappingRepository.findOne({
        where: { partyGSTINFromOCR, companyId },
      });
    }
    if (!saleLedgerMapperInfo && partyNameStrip) {
      saleLedgerMapperInfo = await this.saleLedgerMappingRepository.findOne({
        where: { partyNameStrip, companyId },
      });
    }
    const companyLedgerMapping = await this.companyLedgerMappingRepository.findOne({ where: { companyId, moduleType: ECompanyLedgerMappingModuleType.SALES } });
    if (saleLedgerMapperInfo) {
      //   saleDto.partyName = saleLedgerMapperInfo.partyName;
      saleDto.partyGSTIN = saleLedgerMapperInfo.partyGSTIN;
      saleDto.partyMailingAddress = saleLedgerMapperInfo.partyMailingAddress;
      saleDto.partyAddressLine1 = saleLedgerMapperInfo.partyAddressLine1;
      saleDto.partyAddressLine2 = saleLedgerMapperInfo.partyAddressLine2;
      saleDto.partyAddressLine3 = saleLedgerMapperInfo.partyAddressLine3;
      saleDto.partyAddressLine4 = saleLedgerMapperInfo.partyAddressLine4;
      saleDto.partyAddressLine5 = saleLedgerMapperInfo.partyAddressLine5;
      saleDto.state = saleLedgerMapperInfo.state;
      saleDto.partyPinCode = saleLedgerMapperInfo.partyPinCode;
      saleDto.partyCountry = saleLedgerMapperInfo.partyCountry;
      saleDto.partyGstRegistrationType = saleLedgerMapperInfo.partyGstRegistrationType;
      saleDto.companyGstRegistrationType = saleLedgerMapperInfo.companyGstRegistrationType;
      saleDto.saleType = saleLedgerMapperInfo.saleType;
      saleDto.saleLedger = saleLedgerMapperInfo.saleLedger;
      saleDto.saleLedgerGUID = saleLedgerMapperInfo.saleLedgerGUID;
      saleDto.partyLedger = saleLedgerMapperInfo.partyLedger;
      saleDto.partyLedgerGUID = saleLedgerMapperInfo.partyLedgerGUID;
      saleDto.costCenter = saleLedgerMapperInfo.costCenter;
      saleDto.costCenterGUID = saleLedgerMapperInfo.costCenterGUID;
      saleDto.gstRegistration = saleLedgerMapperInfo.gstRegistration;
      saleDto.gstRegistrationNumber = saleLedgerMapperInfo.gstRegistrationNumber;
      saleDto.gstRegistrationPOS = saleLedgerMapperInfo.gstRegistrationPOS;
      saleDto.gstRegistrationState = saleLedgerMapperInfo.gstRegistrationState;
      saleDto.gstRegistrationGUID = saleLedgerMapperInfo.gstRegistrationGUID;
      saleDto.voucherType = saleLedgerMapperInfo.voucherType;
      saleDto.voucherTypeGUID = saleLedgerMapperInfo.voucherTypeGUID;
      saleDto.voucherNumberSerial = saleLedgerMapperInfo.voucherNumberSerial;

      saleDto.saleTdsDetails = [];
      if (saleLedgerMapperInfo?.tdsLedgers?.length) {
        saleLedgerMapperInfo.tdsLedgers.forEach(tdsItem => {
          saleDto.saleTdsDetails.push({
            ledger: tdsItem.ledger,
            ledgerGUID: tdsItem.ledgerGUID,
            assessableValue: 0,
            rate: tdsItem.rate,
            amount: 0,
          });
        });
      }
      saleDto.saleTcsDetails = [];
      if (saleLedgerMapperInfo?.tcsLedgers?.length) {
        saleLedgerMapperInfo.tcsLedgers.forEach(tcsItem => {
          saleDto.saleTcsDetails.push({
            ledger: tcsItem.ledger,
            ledgerGUID: tcsItem.ledgerGUID,
            assessableValue: 0,
            rate: tcsItem.rate,
            amount: 0,
          });
        });
      }
    }
    if (companyLedgerMapping?.roundOfLedgerGUID && companyLedgerMapping?.roundOfLedger) {
      saleDto.roundOfLedger = companyLedgerMapping.roundOfLedger;
      saleDto.roundOfLedgerGUID = companyLedgerMapping.roundOfLedgerGUID;
    }
    const gstLedgers = saleLedgerMapperInfo?.gstLedgers ?? [];
    return { saleDto, gstLedgers };
  }

  setSaleAndGstItemLedgerMapper(saleMappedItems: SaleItemLedgerMapping[], saleItemDto: CreateSaleDetailsDto, saleType: ESaleType, isBothPartyRegistered: boolean) {
    if (saleMappedItems.length) {
      const itemMapper = saleMappedItems.find(e => e.itemName === saleItemDto.saleName);
      if (itemMapper) {
        saleItemDto.saleLedger = itemMapper.ledger;
        saleItemDto.saleLedgerGUID = itemMapper.ledgerGUID;
        saleItemDto.GSTRate = itemMapper.gstRate;
        if (ESaleType.WITH_ITEM === saleType) {
          saleItemDto.stockItemLedger = itemMapper.stockItemLedger;
          saleItemDto.stockItemLedgerGUID = itemMapper.stockItemLedgerGUID;
          saleItemDto.stockItemUnit = itemMapper.stockItemUnit;
        }
        if (ESaleType.WITHOUT_ITEM != saleType) {
          saleItemDto.isRcmApplicable = itemMapper.isRcmApplicable;
          saleItemDto.taxabilityType = itemMapper.taxabilityType;
        }
        if (!isBothPartyRegistered && itemMapper.gstType) {
          if (itemMapper.gstType === EItemGSTMapType.I_GST) {
            saleItemDto.IGSTRate = CommonUtils.toFixedNumber(itemMapper.gstRate);
          } else {
            saleItemDto.SGSTRate = CommonUtils.toFixedNumber(itemMapper.gstRate / 2);
            saleItemDto.CGSTRate = CommonUtils.toFixedNumber(itemMapper.gstRate / 2);
          }
        }
      }
    }
  }

  validateSalesPayload(createSaleDto: CreateSaleDto) {
    if (!createSaleDto.voucherType) throw new BadRequestException(responseMessage.requiredField('voucherType'));
    if (!createSaleDto.voucherDate) throw new BadRequestException(responseMessage.requiredField('voucherDate'));
    if (!createSaleDto.invoiceDate) throw new BadRequestException(responseMessage.requiredField('invoiceDate'));
    if (!createSaleDto.invoiceNo) throw new BadRequestException(responseMessage.requiredField('invoiceNo'));
    // if (!createSaleDto.voucherNumberSerial) throw new BadRequestException(responseMessage.requiredField('voucherNumberSerial'));
    if (!createSaleDto.partyLedger) throw new BadRequestException(responseMessage.requiredField('partyLedger'));
    if (!createSaleDto.partyLedgerGUID) throw new BadRequestException(responseMessage.requiredField('partyLedgerGUID'));
    // if (!createSaleDto.costCenter) throw new BadRequestException(responseMessage.requiredField('costCenter'));
    // if (!createSaleDto.costCenterGUID) throw new BadRequestException(responseMessage.requiredField('costCenterGUID'));
    if (ESaleType.WITH_ITEM === createSaleDto.saleType) {
      if (!createSaleDto.saleLedger) throw new BadRequestException(responseMessage.requiredField('sales ledger'));
      if (!createSaleDto.saleLedgerGUID) throw new BadRequestException(responseMessage.requiredField('sales ledger'));
    }
    if (!createSaleDto.saleLedgerGUID) if (!createSaleDto.saleDetails?.length) throw new BadRequestException(responseMessage.requiredField('At lease one item'));

    createSaleDto.saleDetails.forEach((item, i) => {
      if (ESaleType.WITH_ITEM === createSaleDto.saleType) {
        if (!item.stockItemLedger) throw new BadRequestException(responseMessage.requiredField(`item ${i} stockItemLedger`));
        if (!item.stockItemLedgerGUID) throw new BadRequestException(responseMessage.requiredField(`item ${i} stockItemLedgerGUID`));
        if (!item.quantity) throw new BadRequestException(responseMessage.requiredField(`item ${i} quantity`));
        if (!item.rate) throw new BadRequestException(responseMessage.requiredField(`item ${i} rate`));
      } else {
        if (!item.saleLedger) throw new BadRequestException(responseMessage.requiredField(`item ${i} salesLedger`));
        if (!item.saleLedgerGUID) throw new BadRequestException(responseMessage.requiredField(`item ${i} salesLedgerGUID`));
      }
      if (ESaleType.WITHOUT_ITEM !== createSaleDto.saleType) {
        if (!item.taxabilityType) throw new BadRequestException(responseMessage.requiredField(`item ${i} TaxabilityType`));
      }
      if (!item.amount) throw new BadRequestException(responseMessage.requiredField(`item ${i} amount`));
      if (item.SGSTRate && !item.SGSTAmount) throw new BadRequestException(responseMessage.requiredField(`item ${i} SGSTAmount`));
      if (item.SGSTAmount && !item.SGSTRate) throw new BadRequestException(responseMessage.requiredField(`item ${i} SGSTRate`));
      if (item.CGSTRate && !item.CGSTAmount) throw new BadRequestException(responseMessage.requiredField(`item ${i} CGSTAmount`));
      if (item.CGSTAmount && !item.CGSTRate) throw new BadRequestException(responseMessage.requiredField(`item ${i} CGSTRate`));
      if (item.IGSTRate && !item.IGSTAmount) throw new BadRequestException(responseMessage.requiredField(`item ${i} IGSTAmount`));
      if (item.IGSTAmount && !item.IGSTRate) throw new BadRequestException(responseMessage.requiredField(`item ${i} IGSTRate`));
    });

    createSaleDto.saleAddItemDetails?.forEach((item, i) => {
      if (!item.amount) throw new BadRequestException(responseMessage.requiredField(`add item ${i} amount`));
      if (item.SGSTRate && !item.SGSTAmount) throw new BadRequestException(responseMessage.requiredField(`add item ${i} SGSTAmount`));
      if (item.SGSTAmount && !item.SGSTRate) throw new BadRequestException(responseMessage.requiredField(`add item ${i} SGSTRate`));
      if (item.CGSTRate && !item.CGSTAmount) throw new BadRequestException(responseMessage.requiredField(`add item ${i} CGSTAmount`));
      if (item.CGSTAmount && !item.CGSTRate) throw new BadRequestException(responseMessage.requiredField(`add item ${i} CGSTRate`));
      if (item.IGSTRate && !item.IGSTAmount) throw new BadRequestException(responseMessage.requiredField(`add item ${i} IGSTAmount`));
      if (item.IGSTAmount && !item.IGSTRate) throw new BadRequestException(responseMessage.requiredField(`add item ${i} IGSTRate`));
    });

    createSaleDto.saleGstDetails?.forEach((item, i) => {
      if (item.CGSTAmount && (!item.CGSTLedgerGUID || !item.CGSTLedger)) throw new BadRequestException(responseMessage.requiredField(`gst item ${i} cgst ledger`));
      if (item.SGSTAmount && (!item.SGSTLedgerGUID || !item.SGSTLedger)) throw new BadRequestException(responseMessage.requiredField(`gst item ${i} sgst ledger`));
      if (item.IGSTAmount && (!item.IGSTLedgerGUID || !item.IGSTLedger)) throw new BadRequestException(responseMessage.requiredField(`gst item ${i} igst ledger`));
    });

    createSaleDto.saleTdsDetails?.forEach((item, i) => {
      if (item.amount && (!item.ledgerGUID || !item.ledger)) throw new BadRequestException(responseMessage.requiredField(`tds item ${i} ledger`));
    });

    createSaleDto.saleTcsDetails?.forEach((item, i) => {
      if (item.amount && (!item.ledgerGUID || !item.ledger)) throw new BadRequestException(responseMessage.requiredField(`tcs item ${i} ledger`));
    });

    if (!createSaleDto.grandTotal) throw new BadRequestException(responseMessage.requiredField('grandTotal'));
    if (!createSaleDto.baseTotal) throw new BadRequestException(responseMessage.requiredField('baseTotal'));
    if (!createSaleDto.subTotal) throw new BadRequestException(responseMessage.requiredField('subTotal'));

    if (createSaleDto.CGST && createSaleDto.CGST < 0) throw new BadRequestException(responseMessage.amountCanNotBeNegative('CGST'));
    if (createSaleDto.SGST && createSaleDto.SGST < 0) throw new BadRequestException(responseMessage.amountCanNotBeNegative('SGST'));
    if (createSaleDto.IGST && createSaleDto.IGST < 0) throw new BadRequestException(responseMessage.amountCanNotBeNegative('IGST'));
    if (createSaleDto.TCS && createSaleDto.TCS < 0) throw new BadRequestException(responseMessage.amountCanNotBeNegative('TCS'));
  }

  validateSalesCalculation(createSaleDto: CreateSaleDto) {
    const totalValidationItems: { cGstAmt: number; sGstAmt: number; iGstAmt: number; amount: number }[] = [];

    createSaleDto.saleDetails.forEach((item, i) => {
      /** Validate amount based on qty rate discount */
      if (ESaleType.WITH_ITEM === createSaleDto.saleType) {
        CalculationValidationUtils.validateQtyRateDiscAmt({
          outputAmt: item.amount,
          qty: item.quantity,
          rate: item.rate,
          discount: item.discount,
          errorField: `Amount of item ${i}`,
        });
      }

      /** Validate item CGST */
      // CalculationValidationUtils.validateRateAmt({ outputAmt: item.CGSTAmount, amt: item.amount, rate: item.CGSTRate, errorField: `CGSTAmount of item ${i}` });

      /** Validate item SGST */
      // CalculationValidationUtils.validateRateAmt({ outputAmt: item.SGSTAmount, amt: item.amount, rate: item.SGSTRate, errorField: `SGSTAmount of item ${i}` });

      /** Validate item IGST */
      // CalculationValidationUtils.validateRateAmt({ outputAmt: item.IGSTAmount, amt: item.amount, rate: item.IGSTRate, errorField: `IGSTAmount of item ${i}` });

      totalValidationItems.push({ cGstAmt: item.CGSTAmount, sGstAmt: item.SGSTAmount, iGstAmt: item.IGSTAmount, amount: item.amount });
    });

    /** Validate item Sub Total */
    CalculationValidationUtils.validateTotal({
      items: totalValidationItems,
      subSGstAmt: createSaleDto.itemSGST,
      subCGstAmt: createSaleDto.itemCGST,
      subIGstAmt: createSaleDto.itemIGST,
      baseTotalAmt: createSaleDto.itemBaseTotal,
      subTotalAmt: createSaleDto.itemSubTotal,
      errorField: 'Item',
    });

    /** Sales Additional Item's Validation */
    const totalValidationAddItems: { cGstAmt: number; sGstAmt: number; iGstAmt: number; amount: number }[] = [];

    createSaleDto.saleAddItemDetails.forEach((addItem, i) => {
      /** Validate Add item CGST */
      // CalculationValidationUtils.validateRateAmt({ outputAmt: addItem.CGSTAmount, amt: addItem.amount, rate: addItem.CGSTRate, errorField: `CGSTAmount of add item ${i}` });

      /** Validate Add item SGST */
      // CalculationValidationUtils.validateRateAmt({ outputAmt: addItem.SGSTAmount, amt: addItem.amount, rate: addItem.SGSTRate, errorField: `SGSTAmount of add item ${i}` });

      /** Validate Add item IGST */
      // CalculationValidationUtils.validateRateAmt({ outputAmt: addItem.IGSTAmount, amt: addItem.amount, rate: addItem.IGSTRate, errorField: `IGSTAmount of add item ${i}` });

      totalValidationAddItems.push({ cGstAmt: addItem.CGSTAmount, sGstAmt: addItem.SGSTAmount, iGstAmt: addItem.IGSTAmount, amount: addItem.amount });
    });

    /** Validate Add item Sub Total */
    CalculationValidationUtils.validateTotal({
      items: totalValidationAddItems,
      subSGstAmt: createSaleDto.addItemSGST,
      subCGstAmt: createSaleDto.addItemCGST,
      subIGstAmt: createSaleDto.addItemIGST,
      baseTotalAmt: createSaleDto.addItemBaseTotal,
      subTotalAmt: createSaleDto.addItemSubTotal,
      errorField: 'Add Item',
    });

    /** Sales TDS Amount Validation */
    createSaleDto.saleTdsDetails.forEach((tds, i) => {
      CalculationValidationUtils.validateRateAmtWithRoundOff({ outputAmt: tds.amount, amt: tds.assessableValue, rate: tds.rate, errorField: `amount of tds item ${i}` });
    });

    /** Sales TCS Amount Validation */
    createSaleDto.saleTcsDetails.forEach((tcs, i) => {
      CalculationValidationUtils.validateRateAmtWithRoundOff({ outputAmt: tcs.amount, amt: tcs.assessableValue, rate: tcs.rate, errorField: `amount of tcs item ${i}` });
    });

    // const requiredGrandTotal = createSaleDto.itemBaseTotal + createSaleDto.addItemBaseTotal + createSaleDto.CGST + createSaleDto.SGST + createSaleDto.IGST + createSaleDto.TCS;
    // const requiredRoundGrandTotal = CommonUtils.toFixedNumber(Math.round(requiredGrandTotal));

    // if (requiredRoundGrandTotal !== createSaleDto.grandTotal) {
    //   throw new BadRequestException(responseMessage.invalidField('grand total'));
    // }
  }

  async createSaleLedgerMapper(salesInfo: Sale, companyId: number, req: any) {
    if (salesInfo.partyName || salesInfo.partyGSTINFromOCR) {
      const partyNameStrip = CommonUtils.stripToLowerText(salesInfo.partyName) ?? null;
      let salesLedgerMappingInfo = await this.saleLedgerMappingRepository.findOne({
        where: [
          { companyId, partyGSTINFromOCR: salesInfo.partyGSTINFromOCR },
          { companyId, partyNameStrip },
        ],
      });
      let companyLedgers = await this.companyLedgerMappingRepository.findOne({ where: { companyId, moduleType: ECompanyLedgerMappingModuleType.SALES } });
      if (!companyLedgers) {
        companyLedgers = new CompanyLedgerMapping();
        companyLedgers.companyId = companyId;
        companyLedgers.moduleType = ECompanyLedgerMappingModuleType.SALES;
      }
      if (salesInfo.roundOfLedger && salesInfo.roundOfLedgerGUID && companyLedgers.roundOfLedgerGUID !== salesInfo.roundOfLedgerGUID) {
        companyLedgers.roundOfLedger = salesInfo.roundOfLedger;
        companyLedgers.roundOfLedgerGUID = salesInfo.roundOfLedgerGUID;
        await this.companyLedgerMappingRepository.save(companyLedgers);
      }

      if (salesLedgerMappingInfo) {
        salesLedgerMappingInfo.updatedByIp = CommonUtils.getIpFromReq(req);
      } else {
        salesLedgerMappingInfo = new SaleLedgerMapping();
        salesLedgerMappingInfo.companyId = companyId;
        salesLedgerMappingInfo.createdByIp = CommonUtils.getIpFromReq(req);
        salesLedgerMappingInfo.partyGSTINFromOCR = salesInfo.partyGSTINFromOCR;
        salesLedgerMappingInfo.partyNameStrip = partyNameStrip;
      }
      salesLedgerMappingInfo.partyName = salesInfo.partyName;
      salesLedgerMappingInfo.partyMailingAddress = salesInfo.partyMailingAddress;
      salesLedgerMappingInfo.partyAddressLine1 = salesInfo.partyAddressLine1;
      salesLedgerMappingInfo.partyAddressLine2 = salesInfo.partyAddressLine2;
      salesLedgerMappingInfo.partyAddressLine3 = salesInfo.partyAddressLine3;
      salesLedgerMappingInfo.partyAddressLine4 = salesInfo.partyAddressLine4;
      salesLedgerMappingInfo.partyAddressLine5 = salesInfo.partyAddressLine5;
      salesLedgerMappingInfo.state = salesInfo.state;
      salesLedgerMappingInfo.partyPinCode = salesInfo.partyPinCode;
      salesLedgerMappingInfo.partyCountry = salesInfo.partyCountry;
      salesLedgerMappingInfo.partyGSTIN = salesInfo.partyGSTIN;
      salesLedgerMappingInfo.saleType = salesInfo.saleType;
      salesLedgerMappingInfo.saleLedger = salesInfo.saleLedger;
      salesLedgerMappingInfo.saleLedgerGUID = salesInfo.saleLedgerGUID;
      salesLedgerMappingInfo.partyLedger = salesInfo.partyLedger;
      salesLedgerMappingInfo.partyLedgerGUID = salesInfo.partyLedgerGUID;
      salesLedgerMappingInfo.costCenter = salesInfo.costCenter;
      salesLedgerMappingInfo.costCenterGUID = salesInfo.costCenterGUID;
      salesLedgerMappingInfo.gstRegistration = salesInfo.gstRegistration;
      salesLedgerMappingInfo.partyGstRegistrationType = salesInfo.partyGstRegistrationType;
      salesLedgerMappingInfo.companyGstRegistrationType = salesInfo.companyGstRegistrationType;
      salesLedgerMappingInfo.gstRegistrationNumber = salesInfo.gstRegistrationNumber;
      salesLedgerMappingInfo.gstRegistrationPOS = salesInfo.gstRegistrationPOS;
      salesLedgerMappingInfo.gstRegistrationState = salesInfo.gstRegistrationState;
      salesLedgerMappingInfo.gstRegistrationGUID = salesInfo.gstRegistrationGUID;
      salesLedgerMappingInfo.voucherType = salesInfo.voucherType;
      salesLedgerMappingInfo.voucherTypeGUID = salesInfo.voucherTypeGUID;
      salesLedgerMappingInfo.voucherNumberSerial = salesInfo.voucherNumberSerial;
      salesLedgerMappingInfo.tdsLedgers = [];
      salesLedgerMappingInfo.tcsLedgers = [];

      /** Add tdsLedger mapping as a json */
      if (salesInfo.saleTdsDetails?.length) {
        salesInfo.saleTdsDetails.forEach(tdsItem => {
          if (tdsItem.ledger && tdsItem.ledgerGUID && tdsItem.rate) {
            salesLedgerMappingInfo.tdsLedgers.push({ ledger: tdsItem.ledger, ledgerGUID: tdsItem.ledgerGUID, rate: tdsItem.rate });
          }
        });
      }

      if (salesInfo.saleTcsDetails?.length) {
        salesInfo.saleTcsDetails.forEach(tcsItem => {
          if (tcsItem.ledger && tcsItem.ledgerGUID && tcsItem.rate) {
            salesLedgerMappingInfo.tcsLedgers.push({ ledger: tcsItem.ledger, ledgerGUID: tcsItem.ledgerGUID, rate: tcsItem.rate });
          }
        });
      }

      if (salesInfo.saleGstDetails?.length) {
        /** this is old mapping (party wise)*/
        if (salesLedgerMappingInfo?.gstLedgers?.length) {
          salesInfo.saleGstDetails.forEach(incoming => {
            const itemIndex = salesLedgerMappingInfo?.gstLedgers?.findIndex(
              x => x.CGSTRate == incoming.CGSTRate || x.SGSTRate == incoming.SGSTRate || x.IGSTRate == incoming.IGSTRate,
            );
            if (itemIndex >= 0) {
              let target = salesLedgerMappingInfo.gstLedgers[itemIndex];
              target = {
                CGSTLedger: incoming?.CGSTLedger ? incoming.CGSTLedger : target.CGSTLedger,
                SGSTLedger: incoming?.SGSTLedger ? incoming.SGSTLedger : target.SGSTLedger,
                IGSTLedger: incoming?.IGSTLedger ? incoming.IGSTLedger : target.IGSTLedger,
                CGSTLedgerGUID: incoming?.CGSTLedgerGUID ? incoming.CGSTLedgerGUID : target.CGSTLedgerGUID,
                SGSTLedgerGUID: incoming?.SGSTLedgerGUID ? incoming.SGSTLedgerGUID : target.SGSTLedgerGUID,
                IGSTLedgerGUID: incoming?.IGSTLedgerGUID ? incoming.IGSTLedgerGUID : target.IGSTLedgerGUID,
                CGSTRate: incoming?.CGSTRate ? incoming.CGSTRate : target.CGSTRate,
                SGSTRate: incoming?.SGSTRate ? incoming.SGSTRate : target.SGSTRate,
                IGSTRate: incoming?.IGSTRate ? incoming.IGSTRate : target.IGSTRate,
              };
              salesLedgerMappingInfo.gstLedgers[itemIndex] = target;
            } else {
              salesLedgerMappingInfo.gstLedgers.push({
                CGSTLedger: incoming.CGSTLedger,
                SGSTLedger: incoming.SGSTLedger,
                IGSTLedger: incoming.IGSTLedger,
                CGSTLedgerGUID: incoming.CGSTLedgerGUID,
                SGSTLedgerGUID: incoming.SGSTLedgerGUID,
                IGSTLedgerGUID: incoming.IGSTLedgerGUID,
                CGSTRate: incoming.CGSTRate,
                SGSTRate: incoming.SGSTRate,
                IGSTRate: incoming.IGSTRate,
              });
            }
          });
        } else {
          salesLedgerMappingInfo.gstLedgers = salesInfo.saleGstDetails
            .filter(x => x.SGSTAmount || x.CGSTAmount || x.IGSTAmount)
            .map(x => ({
              CGSTLedger: x.CGSTLedger,
              CGSTLedgerGUID: x.CGSTLedgerGUID,
              CGSTRate: x.CGSTRate,
              SGSTLedger: x.SGSTLedger,
              SGSTLedgerGUID: x.SGSTLedgerGUID,
              SGSTRate: x.SGSTRate,
              IGSTLedger: x.IGSTLedger,
              IGSTLedgerGUID: x.IGSTLedgerGUID,
              IGSTRate: x.IGSTRate,
            }));
        }

        /** this is company wise gst mapping */
        const gstRates = salesInfo.saleGstDetails.map(e => (+e.IGSTRate ? +e.IGSTRate : (+e.CGSTRate || 0) + (+e.SGSTRate || 0)));
        const gstLedgers = await this.companyGstLedgerMappingRepository.find({ where: { companyId, gstRate: In(gstRates), moduleType: ECompanyGstLedgerMappingModuleType.SALES } });

        const companyGstLedgers: CompanyGstLedgerMapping[] = [];

        salesInfo.saleGstDetails.forEach(sgd => {
          const gstRate = +sgd.IGSTRate ? +sgd.IGSTRate : (+sgd.CGSTRate || 0) + (+sgd.SGSTRate || 0);
          let companyGstLedgerMappingInfo = gstLedgers.find(e => e.gstRate == gstRate);
          if (!companyGstLedgerMappingInfo) {
            companyGstLedgerMappingInfo = new CompanyGstLedgerMapping();
          }
          companyGstLedgerMappingInfo.gstRate = gstRate;
          companyGstLedgerMappingInfo.companyId = companyId;
          companyGstLedgerMappingInfo.moduleType = ECompanyGstLedgerMappingModuleType.SALES;
          if (sgd.CGSTLedgerGUID) {
            companyGstLedgerMappingInfo.CGSTLedger = sgd.CGSTLedger;
            companyGstLedgerMappingInfo.CGSTLedgerGUID = sgd.CGSTLedgerGUID;
          }
          if (sgd.SGSTLedgerGUID) {
            companyGstLedgerMappingInfo.SGSTLedger = sgd.SGSTLedger;
            companyGstLedgerMappingInfo.SGSTLedgerGUID = sgd.SGSTLedgerGUID;
          }
          if (sgd.IGSTLedgerGUID) {
            companyGstLedgerMappingInfo.IGSTLedger = sgd.IGSTLedger;
            companyGstLedgerMappingInfo.IGSTLedgerGUID = sgd.IGSTLedgerGUID;
          }
          companyGstLedgers.push(companyGstLedgerMappingInfo);
        });
        if (companyGstLedgers.length) {
          await this.companyGstLedgerMappingRepository.save(companyGstLedgers);
        }
      }

      if (salesInfo.source == EInvoiceSource.BULK && salesInfo.saleDetails?.length) {
        /** this is old mapping (party wise)*/
        if (salesLedgerMappingInfo?.gstLedgers?.length) {
          salesInfo.saleDetails.forEach(incoming => {
            const itemIndex = salesLedgerMappingInfo?.gstLedgers?.findIndex(
              x => x.CGSTRate == incoming.CGSTRate || x.SGSTRate == incoming.SGSTRate || x.IGSTRate == incoming.IGSTRate,
            );
            if (itemIndex >= 0) {
              let target = salesLedgerMappingInfo.gstLedgers[itemIndex];
              target = {
                CGSTLedger: incoming?.CGSTLedger ? incoming.CGSTLedger : target.CGSTLedger,
                SGSTLedger: incoming?.SGSTLedger ? incoming.SGSTLedger : target.SGSTLedger,
                IGSTLedger: incoming?.IGSTLedger ? incoming.IGSTLedger : target.IGSTLedger,
                CGSTLedgerGUID: incoming?.CGSTLedgerGUID ? incoming.CGSTLedgerGUID : target.CGSTLedgerGUID,
                SGSTLedgerGUID: incoming?.SGSTLedgerGUID ? incoming.SGSTLedgerGUID : target.SGSTLedgerGUID,
                IGSTLedgerGUID: incoming?.IGSTLedgerGUID ? incoming.IGSTLedgerGUID : target.IGSTLedgerGUID,
                CGSTRate: incoming?.CGSTRate ? incoming.CGSTRate : target.CGSTRate,
                SGSTRate: incoming?.SGSTRate ? incoming.SGSTRate : target.SGSTRate,
                IGSTRate: incoming?.IGSTRate ? incoming.IGSTRate : target.IGSTRate,
              };
              salesLedgerMappingInfo.gstLedgers[itemIndex] = target;
            } else {
              salesLedgerMappingInfo.gstLedgers.push({
                CGSTLedger: incoming.CGSTLedger,
                SGSTLedger: incoming.SGSTLedger,
                IGSTLedger: incoming.IGSTLedger,
                CGSTLedgerGUID: incoming.CGSTLedgerGUID,
                SGSTLedgerGUID: incoming.SGSTLedgerGUID,
                IGSTLedgerGUID: incoming.IGSTLedgerGUID,
                CGSTRate: incoming.CGSTRate,
                SGSTRate: incoming.SGSTRate,
                IGSTRate: incoming.IGSTRate,
              });
            }
          });
        } else {
          salesLedgerMappingInfo.gstLedgers = salesInfo.saleDetails
            .filter(x => x.SGSTAmount || x.CGSTAmount || x.IGSTAmount)
            .map(x => ({
              CGSTLedger: x.CGSTLedger,
              CGSTLedgerGUID: x.CGSTLedgerGUID,
              CGSTRate: x.CGSTRate,
              SGSTLedger: x.SGSTLedger,
              SGSTLedgerGUID: x.SGSTLedgerGUID,
              SGSTRate: x.SGSTRate,
              IGSTLedger: x.IGSTLedger,
              IGSTLedgerGUID: x.IGSTLedgerGUID,
              IGSTRate: x.IGSTRate,
            }));
        }

        /** this is company wise gst mapping */
        const gstRates = salesInfo.saleDetails.map(e => (+e.IGSTRate ? +e.IGSTRate : (+e.CGSTRate || 0) + (+e.SGSTRate || 0)));
        const gstLedgers = await this.companyGstLedgerMappingRepository.find({
          where: { companyId, gstRate: In(gstRates), moduleType: ECompanyGstLedgerMappingModuleType.SALES },
        });

        const companyGstLedgers: CompanyGstLedgerMapping[] = [];

        salesInfo.saleDetails.forEach(sgd => {
          const gstRate = +sgd.IGSTRate ? +sgd.IGSTRate : (+sgd.CGSTRate || 0) + (+sgd.SGSTRate || 0);
          let companyGstLedgerMappingInfo = gstLedgers.find(e => e.gstRate == gstRate);
          const alreadyAdded = companyGstLedgers.find(e => e.gstRate == gstRate);
          if (alreadyAdded || (!sgd.CGSTLedgerGUID && !sgd.SGSTLedgerGUID && !sgd.IGSTLedgerGUID)) {
            return;
          }
          if (!companyGstLedgerMappingInfo) {
            companyGstLedgerMappingInfo = new CompanyGstLedgerMapping();
          }
          companyGstLedgerMappingInfo.gstRate = gstRate;
          companyGstLedgerMappingInfo.companyId = companyId;
          companyGstLedgerMappingInfo.moduleType = ECompanyGstLedgerMappingModuleType.SALES;
          if (sgd.CGSTLedgerGUID) {
            companyGstLedgerMappingInfo.CGSTLedger = sgd.CGSTLedger;
            companyGstLedgerMappingInfo.CGSTLedgerGUID = sgd.CGSTLedgerGUID;
          }
          if (sgd.SGSTLedgerGUID) {
            companyGstLedgerMappingInfo.SGSTLedger = sgd.SGSTLedger;
            companyGstLedgerMappingInfo.SGSTLedgerGUID = sgd.SGSTLedgerGUID;
          }
          if (sgd.IGSTLedgerGUID) {
            companyGstLedgerMappingInfo.IGSTLedger = sgd.IGSTLedger;
            companyGstLedgerMappingInfo.IGSTLedgerGUID = sgd.IGSTLedgerGUID;
          }
          companyGstLedgers.push(companyGstLedgerMappingInfo);
        });
        if (companyGstLedgers.length) {
          await this.companyGstLedgerMappingRepository.save(companyGstLedgers);
        }
      }

      await this.saleLedgerMappingRepository.save(salesLedgerMappingInfo);
    }
  }

  async createSaleItemLedgerMapper(salesInfo: Sale, companyId: number, req: any) {
    const itemNames: {
      [key: string]: {
        ledgerGUID: string;
        ledger: string;
        stockItemLedgerGUID: string;
        stockItemLedger: string;
        stockItemUnit: string;
        isRcmApplicable: boolean;
        taxabilityType: string;
        gstRate: number;
        gstType: EItemGSTMapType;
      };
    } = {};

    /** Map ledger into itemNames from salesDetails*/
    if (salesInfo.saleDetails?.length) {
      salesInfo.saleDetails.forEach(item => {
        if (item.saleName) {
          itemNames[item.saleName] = {
            ledger: item.saleLedger,
            ledgerGUID: item.saleLedgerGUID,
            stockItemLedger: item.stockItemLedger,
            stockItemLedgerGUID: item.stockItemLedgerGUID,
            stockItemUnit: item.stockItemUnit,
            isRcmApplicable: item.isRcmApplicable,
            taxabilityType: item.taxabilityType,
            gstRate: item.CGSTRate + item.SGSTRate + item.IGSTRate,
            gstType: item.IGSTRate ? EItemGSTMapType.I_GST : EItemGSTMapType.C_S_GST,
          };
        }
      });
    }

    /** Map ledger into itemNames from salesAddItemDetails*/
    if (salesInfo.saleAddItemDetails?.length) {
      salesInfo.saleAddItemDetails.forEach(item => {
        if (item.additionalItemName) {
          itemNames[item.additionalItemName] = {
            ledger: item.ledgerName,
            ledgerGUID: item.ledgerNameGUID,
            stockItemLedger: null,
            stockItemLedgerGUID: null,
            stockItemUnit: null,
            isRcmApplicable: false,
            taxabilityType: null,
            gstRate: item.CGSTRate + item.SGSTRate + item.IGSTRate,
            gstType: item.IGSTRate ? EItemGSTMapType.I_GST : EItemGSTMapType.C_S_GST,
          };
        }
      });
    }

    /** If there is at least one item then save or update that item ledger mapping */
    const itemNameKey = Object.keys(itemNames);
    if (itemNameKey.length) {
      /** Find existing mapping with all itemName */
      const existingItemLedgerMappingList = await this.saleItemLedgerMappingRepository.find({ where: { itemName: In(itemNameKey), companyId } });

      const newItemLedgerMappings: SaleItemLedgerMapping[] = [];

      /**If mapping already exist then update it's ledger other wise create new mapping */
      itemNameKey.forEach(item => {
        let salesItemLedgerMapping = existingItemLedgerMappingList.find(ex => ex.itemName === item);
        if (salesItemLedgerMapping) {
          salesItemLedgerMapping.updatedByIp = CommonUtils.getIpFromReq(req);
        } else {
          salesItemLedgerMapping = new SaleItemLedgerMapping();
          salesItemLedgerMapping.companyId = companyId;
          salesItemLedgerMapping.createdByIp = CommonUtils.getIpFromReq(req);
        }
        salesItemLedgerMapping.itemName = item;
        salesItemLedgerMapping.ledger = itemNames[item].ledger;
        salesItemLedgerMapping.ledgerGUID = itemNames[item].ledgerGUID;
        salesItemLedgerMapping.stockItemLedger = itemNames[item].stockItemLedger;
        salesItemLedgerMapping.stockItemLedgerGUID = itemNames[item].stockItemLedgerGUID;
        salesItemLedgerMapping.stockItemUnit = itemNames[item].stockItemUnit;
        salesItemLedgerMapping.isRcmApplicable = itemNames[item].isRcmApplicable;
        salesItemLedgerMapping.taxabilityType = itemNames[item].taxabilityType;
        salesItemLedgerMapping.gstRate = itemNames[item].gstRate;
        salesItemLedgerMapping.gstType = itemNames[item].gstType;
        newItemLedgerMappings.push(salesItemLedgerMapping);
      });

      /** Save Ledger Mapping */
      await this.saleItemLedgerMappingRepository.save(newItemLedgerMappings);
    }
  }

  async updateSaleItem(id: number, updateSaleDto: UpdateSaleDetailsDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const saleItem = await this.saleDetailsRepository.findOne({
        where: { saleId: id, id: updateSaleDto.id },
      });

      if (!saleItem) {
        throw new NotFoundException(`Sale Item Invoice with ID ${updateSaleDto.id} not found.`);
      }
      const oldItem = saleItem;
      Object.assign(saleItem, updateSaleDto);

      /** Start Transaction */
      await queryRunner.startTransaction();

      const updatedExpenseItem = await queryRunner.manager.save(SaleDetail, saleItem);

      await queryRunner.commitTransaction();

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.UPDATE;
      newAuditLog.entityName = this.saleRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(updatedExpenseItem);
      newAuditLog.oldData = JSON.stringify(oldItem);
      this.auditLogService.createAuditLog(newAuditLog);

      return updatedExpenseItem;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error updating Sale:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async calculateAndDetDefaultWithMap(updateSalesDto: SetDefaultAndMapManySalesDto, req: ExtendedRequest) {
    const ids = updateSalesDto.defaultInvoiceValue.map(e => e.id);
    const sales = await this.saleRepository.find({
      where: { id: In(ids), companyId: updateSalesDto.companyId },
      relations: { saleDetails: true, saleTcsDetails: true, saleTdsDetails: true, company: true },
    });
    const companyGstMap = await this.companyGstLedgerMappingRepository.find({ where: { companyId: updateSalesDto.companyId } });

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      for (const defaultVal of updateSalesDto.defaultInvoiceValue) {
        await this.calculateMapAndSetDefaultValues(
          sales.find(e => e.id === defaultVal.id),
          defaultVal,
          companyGstMap,
          updateSalesDto.companyId,
          req,
        );
      }
      await queryRunner.manager.save(Sale, sales);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async calculateMapAndSetDefaultValues(sale: Sale, updateDto: DefaultInvoiceValueDto, companyMap: CompanyGstLedgerMapping[], companyId: number, req: ExtendedRequest) {
    if (updateDto.processStatus == ESaleProcessStatus.SAVED && sale.processStatus == ESaleProcessStatus.APPROVED && !sale.errorMsg)
      throw new BadRequestException('Approved entries can not be revert!');
    if (updateDto.voucherType && updateDto.voucherTypeGUID && (!sale.voucherType || !sale.voucherTypeGUID)) {
      sale.voucherType = updateDto.voucherType;
      sale.voucherTypeGUID = updateDto.voucherTypeGUID;
    }

    if (updateDto.voucherNumberSerial && !sale.voucherNumberSerial) {
      sale.voucherNumberSerial = updateDto.voucherNumberSerial;
    }

    if (updateDto.gstRegistration && updateDto.gstRegistrationGUID && (!sale.gstRegistration || !sale.gstRegistrationGUID)) {
      sale.gstRegistration = updateDto.gstRegistration;
      sale.gstRegistrationGUID = updateDto.gstRegistrationGUID;
      sale.gstRegistrationNumber = updateDto.gstRegistrationNumber;
      sale.gstRegistrationState = updateDto.gstRegistrationState;
      sale.companyGstRegistrationType = updateDto.companyGstRegistrationType;
    }

    sale.processStatus = updateDto.processStatus;
    sale.partyLedger = updateDto.partyLedger;
    sale.partyLedgerGUID = updateDto.partyLedgerGUID;
    sale.gstRegistrationPOS = updateDto.gstRegistrationPOS;
    sale.partyMailingAddress = updateDto.partyMailingAddress;
    sale.partyAddressLine1 = updateDto.partyAddressLine1;
    sale.partyAddressLine2 = updateDto.partyAddressLine2;
    sale.partyAddressLine3 = updateDto.partyAddressLine3;
    sale.partyAddressLine4 = updateDto.partyAddressLine4;
    sale.partyAddressLine5 = updateDto.partyAddressLine5;
    sale.state = updateDto.state;
    sale.partyPinCode = updateDto.partyPinCode;

    sale.partyCountry = updateDto.partyCountry;
    sale.partyGstRegistrationType = updateDto.partyGstRegistrationType;
    sale.partyGSTIN = updateDto.partyGSTIN;
    sale.consigneeLedger = updateDto.consigneeLedger;
    sale.consigneeLedgerGUID = updateDto.consigneeLedgerGUID;
    sale.consigneeMailingAddress = updateDto.consigneeMailingAddress;
    sale.consigneeAddressLine1 = updateDto.consigneeAddressLine1;
    sale.consigneeAddressLine2 = updateDto.consigneeAddressLine2;
    sale.consigneeAddressLine3 = updateDto.consigneeAddressLine3;
    sale.consigneeAddressLine4 = updateDto.consigneeAddressLine4;
    sale.consigneeAddressLine5 = updateDto.consigneeAddressLine5;
    sale.consigneeState = updateDto.consigneeState;
    sale.consigneeCountry = updateDto.consigneeCountry;
    sale.consigneeGSTIN = updateDto.consigneeGSTIN;

    sale.saleDetails.forEach(item => {
      this.mapCompanyGstLedger(item, companyMap);
      if (updateDto.defaultItemValue?.length) {
        const updateDefaultItemValue = updateDto.defaultItemValue.find(e => e.id === item.id);
        if (updateDefaultItemValue) {
          item.saleLedger = updateDefaultItemValue.saleLedger;
          item.saleLedgerGUID = updateDefaultItemValue.saleLedgerGUID;
          item.stockItemLedger = updateDefaultItemValue.stockItemLedger;
          item.stockItemLedgerGUID = updateDefaultItemValue.stockItemLedgerGUID;
          item.stockItemUnit = updateDefaultItemValue.stockItemUnit;
        }
      }
    });

    await Promise.all([
      /** Create sale Ledger Mapping */
      this.createSaleLedgerMapper(sale, companyId, req),

      /** Create sale Item Ledger Mapping */
      this.createSaleItemLedgerMapper(sale, companyId, req),
    ]);
  }

  private mapCompanyGstLedger(value: SaleDetail, companyMap: CompanyGstLedgerMapping[]): SaleDetail {
    if (companyMap?.length) {
      const gstRate = value.IGSTRate ? value.IGSTRate : (value.CGSTRate ?? 0) + (value.SGSTRate ?? 0);
      const gstLedgerMapper = companyMap.find(e => e.gstRate === gstRate);
      if (gstLedgerMapper) {
        if (value.IGSTAmount && !value.IGSTLedgerGUID && gstLedgerMapper.IGSTLedgerGUID) {
          value.IGSTLedgerGUID = gstLedgerMapper.IGSTLedgerGUID;
          value.IGSTLedger = gstLedgerMapper.IGSTLedger;
        }
        if (value.CGSTAmount && !value.CGSTLedgerGUID && gstLedgerMapper.CGSTLedgerGUID) {
          value.CGSTLedgerGUID = gstLedgerMapper.CGSTLedgerGUID;
          value.CGSTLedger = gstLedgerMapper.CGSTLedger;
        }
        if (value.SGSTAmount && !value.SGSTLedgerGUID && gstLedgerMapper.SGSTLedgerGUID) {
          value.SGSTLedgerGUID = gstLedgerMapper.SGSTLedgerGUID;
          value.SGSTLedger = gstLedgerMapper.SGSTLedger;
        }
      }
    }
    return value;
  }

  async calculateAndUpdateManyExpense(updateSalesDto: UpdateManySalesDto) {
    const sales = await this.saleRepository.find({
      where: { id: In(updateSalesDto.id), companyId: updateSalesDto.companyId },
      relations: { saleDetails: true, saleTcsDetails: true, saleTdsDetails: true, company: true },
    });

    sales.forEach(sale => {
      this.calculateAndUpdateSale(sale, updateSalesDto);
    });

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.startTransaction();
      await queryRunner.manager.save(Sale, sales);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  calculateAndUpdateSale(sale: Sale, updateDto: UpdateManySalesDto) {
    if (updateDto.voucherType && updateDto.voucherTypeGUID) {
      sale.voucherType = updateDto.voucherType;
      sale.voucherTypeGUID = updateDto.voucherTypeGUID;
    }

    if (updateDto.voucherNumberSerial) {
      sale.voucherNumberSerial = updateDto.voucherNumberSerial;
    }

    if (updateDto.gstRegistration && updateDto.gstRegistrationGUID) {
      sale.gstRegistration = updateDto.gstRegistration;
      sale.gstRegistrationGUID = updateDto.gstRegistrationGUID;
      sale.gstRegistrationNumber = updateDto.gstRegistrationNumber;
      sale.gstRegistrationPOS = updateDto.gstRegistrationPOS;
      sale.gstRegistrationState = updateDto.gstRegistrationState;
      sale.companyGstRegistrationType = updateDto.companyGstRegistrationType;
    }

    if (updateDto.costCenter && updateDto.costCenterGUID) {
      sale.costCenter = updateDto.costCenter;
      sale.costCenterGUID = updateDto.costCenterGUID;
    }

    if (updateDto.partyLedger && updateDto.partyLedgerGUID) {
      sale.partyLedger = updateDto.partyLedger;
      sale.partyLedgerGUID = updateDto.partyLedgerGUID;
      sale.partyMailingAddress = updateDto.partyMailingAddress;
      sale.partyAddressLine1 = updateDto.partyAddressLine1;
      sale.partyAddressLine2 = updateDto.partyAddressLine2;
      sale.partyAddressLine3 = updateDto.partyAddressLine3;
      sale.partyAddressLine4 = updateDto.partyAddressLine4;
      sale.partyAddressLine5 = updateDto.partyAddressLine5;
      sale.state = updateDto.state;
      sale.partyPinCode = updateDto.partyPinCode;
      sale.partyCountry = updateDto.partyCountry;
      sale.partyGstRegistrationType = updateDto.partyGstRegistrationType;
      sale.partyGSTIN = updateDto.partyGSTIN;
    }

    if (updateDto.consigneeLedger && updateDto.consigneeLedgerGUID) {
      sale.consigneeLedger = updateDto.consigneeLedger;
      sale.consigneeLedgerGUID = updateDto.consigneeLedgerGUID;
      sale.consigneeMailingAddress = updateDto.consigneeMailingAddress;
      sale.consigneeAddressLine1 = updateDto.consigneeAddressLine1;
      sale.consigneeAddressLine2 = updateDto.consigneeAddressLine2;
      sale.consigneeAddressLine3 = updateDto.consigneeAddressLine3;
      sale.consigneeAddressLine4 = updateDto.consigneeAddressLine4;
      sale.consigneeAddressLine5 = updateDto.consigneeAddressLine5;
      sale.consigneeState = updateDto.consigneeState;
      sale.consigneeCountry = updateDto.consigneeCountry;
      sale.consigneeGSTIN = updateDto.consigneeGSTIN;
    }

    if (updateDto.roundOfLedger && updateDto.roundOfLedgerGUID) {
      sale.roundOfLedger = updateDto.roundOfLedger;
      sale.roundOfLedgerGUID = updateDto.roundOfLedgerGUID;
    }

    if (updateDto.narration) {
      sale.narration = updateDto.narration;
    }

    if (updateDto.saleLedger && updateDto.saleLedgerGUID && sale.saleType === ESaleType.WITH_ITEM) {
      sale.saleLedger = updateDto.saleLedger;
      sale.saleLedgerGUID = updateDto.saleLedgerGUID;
    }

    if (
      updateDto.GSTRate ||
      (updateDto.CGSTLedger && updateDto.CGSTLedgerGUID) ||
      (updateDto.SGSTLedger && updateDto.SGSTLedgerGUID) ||
      (updateDto.IGSTLedger && updateDto.IGSTLedgerGUID) ||
      (updateDto.stockLedger && updateDto.stockLedgerGUID) ||
      (updateDto.additionalItemLedger && updateDto.additionalItemLedger) ||
      (updateDto.saleLedger && updateDto.saleLedgerGUID)
    ) {
      sale.saleDetails.forEach(item => {
        item.GSTRate = updateDto.GSTRate ? updateDto.GSTRate : item.GSTRate;
        item.CGSTLedger = updateDto.CGSTLedger ? updateDto.CGSTLedger : item.CGSTLedger;
        item.CGSTLedgerGUID = updateDto.CGSTLedgerGUID ? updateDto.CGSTLedgerGUID : item.CGSTLedgerGUID;
        item.SGSTLedger = updateDto.SGSTLedger ? updateDto.SGSTLedger : item.SGSTLedger;
        item.SGSTLedgerGUID = updateDto.SGSTLedgerGUID ? updateDto.SGSTLedgerGUID : item.SGSTLedgerGUID;
        item.IGSTLedger = updateDto.IGSTLedger ? updateDto.IGSTLedger : item.IGSTLedger;
        item.IGSTLedgerGUID = updateDto.IGSTLedgerGUID ? updateDto.IGSTLedgerGUID : item.IGSTLedgerGUID;
        item.saleLedger = sale.saleType !== ESaleType.WITH_ITEM && updateDto.saleLedger ? updateDto.saleLedger : item.saleLedger;
        item.saleLedgerGUID = sale.saleType !== ESaleType.WITH_ITEM && updateDto.saleLedgerGUID ? updateDto.saleLedgerGUID : item.saleLedgerGUID;
        item.stockItemLedger = item.quantity && updateDto.stockLedger ? updateDto.stockLedger : item.stockItemLedger;
        item.stockItemLedgerGUID = item.quantity && updateDto.stockLedgerGUID ? updateDto.stockLedgerGUID : item.stockItemLedgerGUID;
        item.stockItemUnit = item.quantity && updateDto.stockItemUnit ? updateDto.stockItemUnit : item.stockItemUnit;
        item.saleLedger = !item.quantity && updateDto.additionalItemLedger ? updateDto.additionalItemLedger : item.saleLedger;
        item.saleLedgerGUID = !item.quantity && updateDto.additionalItemLedgerGUID ? updateDto.additionalItemLedgerGUID : item.saleLedgerGUID;
      });
    }

    if (updateDto.TCSRate || (updateDto.TCSLedger && updateDto.TCSLedgerGUID)) {
      sale.saleTcsDetails.forEach(tcs => {
        tcs.rate = updateDto.TCSRate ? updateDto.TCSRate : tcs.rate;
        tcs.ledger = updateDto.TCSLedger ? updateDto.TCSLedger : tcs.ledger;
        tcs.ledgerGUID = updateDto.TCSLedgerGUID ? updateDto.TCSLedgerGUID : tcs.ledgerGUID;
      });
    }
    if (updateDto.TDSRate || (updateDto.TDSLedger && updateDto.TDSLedgerGUID)) {
      sale.saleTdsDetails.forEach(tds => {
        tds.rate = updateDto.TDSRate ? updateDto.TDSRate : tds.rate;
        tds.ledger = updateDto.TDSLedger ? updateDto.TDSLedger : tds.ledger;
        tds.ledgerGUID = updateDto.TDSLedgerGUID ? updateDto.TDSLedgerGUID : tds.ledgerGUID;
      });
    }

    this.runCalculation(sale);
  }

  runCalculation(sale: Sale) {
    const gstType = this.getGSTType(sale);
    const itemTotals = {
      itemBaseTotal: 0,
      itemCGST: 0,
      itemSGST: 0,
      itemIGST: 0,
      itemSubTotal: 0,
      CGST: 0,
      SGST: 0,
      IGST: 0,
    };
    sale.saleDetails.forEach(item => {
      let amount = item.amount ?? 0;
      const gstRate = item.GSTRate ?? 0;
      const CGSTRate = gstRate ? gstRate / 2 : 0;
      const SGSTRate = gstRate ? gstRate / 2 : 0;
      const IGSTRate = gstRate ?? 0;

      if (item.quantity && item.rate && sale.saleType === ESaleType.WITH_ITEM) {
        amount = CommonUtils.toFixedNumber(item.quantity * item.rate * (1 - (item.discount ?? 0) / 100));
      }

      if (gstType === EGstType.S_CGST && item.GSTRate) {
        item.CGSTRate = CommonUtils.toFixedNumber(CGSTRate) || 0;
        item.SGSTRate = CommonUtils.toFixedNumber(SGSTRate) || 0;
        item.IGSTRate = 0;
      }
      if (gstType === EGstType.IGST && item.GSTRate) {
        item.CGSTRate = 0;
        item.SGSTRate = 0;
        item.IGSTRate = CommonUtils.toFixedNumber(IGSTRate) || 0;
      }

      const CGSTAmount = CommonUtils.toFixedNumber((amount * item.CGSTRate) / 100);
      const SGSTAmount = CommonUtils.toFixedNumber((amount * item.SGSTRate) / 100);
      const IGSTAmount = CommonUtils.toFixedNumber((amount * item.IGSTRate) / 100);
      const subTotal = CommonUtils.toFixedNumber(amount + CGSTAmount + SGSTAmount + IGSTAmount);
      itemTotals.itemBaseTotal += CommonUtils.toFixedNumber(amount);
      itemTotals.itemCGST += CGSTAmount;
      itemTotals.itemSGST += SGSTAmount;
      itemTotals.itemIGST += IGSTAmount;
      itemTotals.itemSubTotal += subTotal;

      item.CGSTAmount = CGSTAmount;
      item.SGSTAmount = SGSTAmount;
      item.IGSTAmount = IGSTAmount;
      item.subTotal = CommonUtils.toFixedNumber(subTotal);
      item.amount = CommonUtils.toFixedNumber(amount);
    });
    itemTotals.itemBaseTotal = CommonUtils.toFixedNumber(itemTotals.itemBaseTotal);
    itemTotals.itemCGST = CommonUtils.toFixedNumber(itemTotals.itemCGST);
    itemTotals.itemSGST = CommonUtils.toFixedNumber(itemTotals.itemSGST);
    itemTotals.itemIGST = CommonUtils.toFixedNumber(itemTotals.itemIGST);
    itemTotals.CGST = CommonUtils.toFixedNumber(itemTotals.itemCGST);
    itemTotals.SGST = CommonUtils.toFixedNumber(itemTotals.itemSGST);
    itemTotals.IGST = CommonUtils.toFixedNumber(itemTotals.itemIGST);
    itemTotals.itemSubTotal = CommonUtils.toFixedNumber(itemTotals.itemSubTotal);
    Object.assign(sale, itemTotals);
    sale.baseTotal = itemTotals.itemBaseTotal;

    const tdsAssessableValue = sale.baseTotal;
    const tcsAssessableValue = (sale?.baseTotal ?? 0) + (sale.gstSubTotal ?? 0);

    let totalTCS = 0;
    sale.saleTcsDetails.forEach(tcs => {
      const tcsAmount = Math.round(CommonUtils.toFixedNumber(((tcsAssessableValue ?? 0) * (tcs?.rate ?? 0)) / 100));
      totalTCS += tcsAmount;
      tcs.amount = tcsAmount;
    });
    totalTCS = CommonUtils.toFixedNumber(totalTCS);
    sale.TCS = totalTCS;

    let totalTDS = 0;
    sale.saleTdsDetails.forEach(tds => {
      const tdsAmount = Math.round(CommonUtils.toFixedNumber(((tdsAssessableValue ?? 0) * (tds?.rate ?? 0)) / 100));
      totalTDS += tdsAmount;
      tds.amount = tdsAmount;
    });
    totalTDS = CommonUtils.toFixedNumber(totalTDS);
    sale.TDS = totalTDS;

    const grandTotal = (sale.itemBaseTotal ?? 0) + (sale.CGST ?? 0) + (sale.SGST ?? 0) + (sale.IGST ?? 0) + (sale.TCS ?? 0);
    const roundGrandTotal = CommonUtils.toFixedNumber(Math.round(grandTotal));
    const roundOfAmount = CommonUtils.toFixedNumber(roundGrandTotal - grandTotal);
    sale.subTotal = CommonUtils.toFixedNumber(sale.itemBaseTotal);
    sale.roundOfAmount = roundOfAmount;
    sale.grandTotal = roundGrandTotal;
  }

  getGSTType(sale: Sale): EGstType | null {
    const stateId = sale.company.gstNumber ? sale.company.gstNumber.substring(0, 2) : null;
    const partyStateId = sale.partyGSTIN?.trim()?.substring(0, 2) ?? null;
    const ocrPartyStateId = sale.partyGSTINFromOCR?.trim()?.substring(0, 2) ?? null;
    const isBothPartyRegistered = !!stateId && (!!partyStateId || !!ocrPartyStateId);
    const isSameState = stateId === (partyStateId || ocrPartyStateId);

    if (isBothPartyRegistered && isSameState) {
      return EGstType.S_CGST;
    } else if (isBothPartyRegistered && !isSameState) {
      return EGstType.IGST;
    } else {
      return null;
    }
  }
}

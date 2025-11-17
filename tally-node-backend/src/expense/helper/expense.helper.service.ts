import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CommonUtils } from 'src/common/utilities/common.utils';
import {
  EAuditType,
  ECompanyGstLedgerMappingModuleType,
  ECompanyLedgerMappingModuleType,
  EEventType,
  EExpenseProcessStatus,
  EExpenseType,
  EGstType,
  EInvoiceSource,
  EItemGSTMapType,
  ESrNoSequenceType,
} from 'src/common/utilities/db.utils';
import { Company } from 'src/entities/company.entity';
import { Expense } from 'src/entities/expense.entity';
import { ExpenseFileUpload } from 'src/entities/expenseFileUpload.entity';
import { CreateOcrFileUploadDTO } from 'src/accomation-ocr/dto/create-ocr-file-upload.dto';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import { CreateExpenseDetailsDto, CreateExpenseDto } from '../dto/create-expense.dto';
import { UpdateExpenseDto } from '../dto/update-expense.dto';
import { ExpenseDetail } from 'src/entities/expenseDetail.entity';
import { ExpenseAddItemDetail } from 'src/entities/expenseAddItemDetail.entity';
import { ExpenseTdsDetails } from 'src/entities/expenseTdsDetails.entity';
import { ExpenseGstDetails } from 'src/entities/expenseGstDetails.entity';
import { AuditLog } from 'src/entities/auditLog.entity';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExpenseTcsDetails } from 'src/entities/expenseTcsDetails.entity';
import { CalculationValidationUtils } from 'src/common/utilities/calculationValidation.utils';
import { ExpenseLedgerMapping } from 'src/entities/expenseLedgerMapping.entity';
import { ExpenseItemLedgerMapping } from 'src/entities/expenseItemLedgerMapping.entity';
import moment from 'moment';
import { IResponseData } from 'src/common/models/accomationOcr.model';
import { CompanyLedgerMapping } from 'src/entities/companyLedgerMapping.entity';
import { CompanyGstLedgerMapping } from 'src/entities/companyGstLedgerMapping.entity';
import { LookupMasterDataConstant } from 'src/common/constants/lookup-master-data.constant';
import { UpdateExpenseDetailsDto } from '../dto/update-bulk-expense.dto';
import { UpdateManyExpenseDto } from '../dto/update-many-expenses.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { DefaultInvoiceValueDto, SetDefaultAndMapManyExpenseDto } from '../dto/set-default-and-map-many-expenses.dto';
import { OrganizationInvoiceUpload } from 'src/entities/organizationInvoiceUpload.entity';
import { SrNoSequenceService } from 'src/sr-no-sequence/sr-no-sequence.service';
import { ExpenseApproval } from 'src/entities/expenseApproval.entity';
import { AccomationOcrJob } from 'src/entities/accomationOcrJob.entity';
import { SQSUtils } from 'src/common/utilities/sqs.utils';

@Injectable()
export class ExpenseHelperService {
  constructor(
    private dataSource: DataSource,
    private readonly auditLogService: AuditLogService,
    private readonly srNoSequenceService: SrNoSequenceService,

    @InjectRepository(ExpenseFileUpload)
    private readonly expenseFileUploadRepository: Repository<ExpenseFileUpload>,

    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,

    @InjectRepository(ExpenseDetail)
    private readonly expenseDetailsRepository: Repository<ExpenseDetail>,

    @InjectRepository(CompanyLedgerMapping)
    private readonly companyLedgerMappingRepository: Repository<CompanyLedgerMapping>,

    @InjectRepository(CompanyGstLedgerMapping)
    private readonly companyGstLedgerMappingRepository: Repository<CompanyGstLedgerMapping>,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,

    @InjectRepository(ExpenseLedgerMapping)
    private readonly expenseLedgerMappingRepository: Repository<ExpenseLedgerMapping>,

    @InjectRepository(ExpenseItemLedgerMapping)
    private readonly expenseItemLedgerMappingRepository: Repository<ExpenseItemLedgerMapping>,

    @InjectRepository(AccomationOcrJob)
    private readonly accomationOcrJobRepository: Repository<AccomationOcrJob>,
  ) {}

  /**
   * this method is help to create expense file upload entity and save it into ExpenseFileUpload table it will called from accomation job hook when user upload file
   * @param fileS3Path
   * @param file
   * @param createOcrFileUploadDTO
   * @param company
   * @param req
   * @returns
   */
  async saveExpenseFileUpload(fileS3Path: string, file: Express.Multer.File, createOcrFileUploadDTO: CreateOcrFileUploadDTO, company: Company, req: any) {
    const userIpAddress = CommonUtils.getIpFromReq(req);

    const newExpenseFileUpload = new ExpenseFileUpload();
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

    const savedExpenseFileInfo = await this.expenseFileUploadRepository.save(newExpenseFileUpload);

    // Step 3: Save expense in Expense Table with process status PROCESSING
    const newExpense = new Expense();
    newExpense.company = company;
    newExpense.processStatus = EExpenseProcessStatus.PROCESSING;
    newExpense.createdBy = req.userDetails.userId;
    newExpense.source = EInvoiceSource.OCR;
    newExpense.expenseFileUpload = savedExpenseFileInfo;
    newExpense.srNo = await this.srNoSequenceService.getNextSrNo(company.id, ESrNoSequenceType.EXPENSE);
    newExpense.createdByIp = userIpAddress;
    const savedExpenseInfo = await this.expenseRepository.save(newExpense);

    await this.srNoSequenceService.updateSrNo(company.id, ESrNoSequenceType.EXPENSE);

    SQSUtils.createEvent({
      eventType: EEventType.UPLOADED,
      refId: newExpense.id,
      refName: this.expenseRepository.metadata.tableName,
      userId: req.userDetails.userId,
      userName: req.userDetails.userDisplayName,
      companyId: company.id,
    });

    return { savedExpenseFileInfo, savedExpenseInfo };
  }

  async saveExpenseFileUploadFromOrganization(organizationUpload: OrganizationInvoiceUpload, company: Company) {
    const newExpenseFileUpload = new ExpenseFileUpload();
    newExpenseFileUpload.fileName = organizationUpload.fileName;
    newExpenseFileUpload.originalFileName = organizationUpload.originalFileName;
    newExpenseFileUpload.fileType = organizationUpload.fileType;
    newExpenseFileUpload.pageType = organizationUpload.pageType;
    newExpenseFileUpload.invoiceType = organizationUpload.invoiceType;
    newExpenseFileUpload.pageCount = organizationUpload.pageCount;
    newExpenseFileUpload.fromPage = organizationUpload.fromPage;
    newExpenseFileUpload.toPage = organizationUpload.toPage;
    newExpenseFileUpload.company = company;
    newExpenseFileUpload.createdBy = organizationUpload.createdBy;
    newExpenseFileUpload.documentId = `${company.id}${new Date().getTime()}`;
    newExpenseFileUpload.createdByIp = organizationUpload.createdByIp;
    newExpenseFileUpload.accomationOcrJob = organizationUpload.accomationOcrJob;

    const savedExpenseFileInfo = await this.expenseFileUploadRepository.save(newExpenseFileUpload);

    // Step 3: Save expense in Expense Table with process status PROCESSING
    const newExpense = new Expense();
    newExpense.company = company;
    newExpense.processStatus = EExpenseProcessStatus.PROCESSING;
    newExpense.createdBy = organizationUpload.createdBy.id;
    newExpense.source = EInvoiceSource.OCR;
    newExpense.expenseFileUpload = savedExpenseFileInfo;
    newExpense.srNo = await this.srNoSequenceService.getNextSrNo(company.id, ESrNoSequenceType.EXPENSE);
    newExpense.createdByIp = organizationUpload.createdByIp;
    const savedExpenseInfo = await this.expenseRepository.save(newExpense);

    await this.srNoSequenceService.updateSrNo(company.id, ESrNoSequenceType.EXPENSE);
    return { savedExpenseFileInfo, savedExpenseInfo };
  }

  /**
   * this method is help to set processStatus=error it will called from accomation job hook when user upload file
   * @param savedExpenseInfo
   * @returns
   */
  async setExpenseErrorStatus(savedExpenseInfo: Expense) {
    savedExpenseInfo.processStatus = EExpenseProcessStatus.ERROR;
    return this.expenseRepository.save(savedExpenseInfo);
  }

  /**
   * this method convert accomation response into CreateExpenseDto and it will called from accomation job hook when user upload file
   * @param companyId
   * @param ocrResponse
   * @returns
   */
  async convertOcrResponseToExpense(companyId: number, ocrResponse: IResponseData): Promise<CreateExpenseDto> {
    const expenseDto: CreateExpenseDto = {} as CreateExpenseDto;
    const company = await this.companyRepository.findOne({ where: { id: companyId }, relations: { cityId: { state: true } } });
    expenseDto.processStatus = EExpenseProcessStatus.UPLOADED;
    expenseDto.voucherDate = CommonUtils.validateAndFormatDate(ocrResponse?.invoice_details?.invoice_date);
    expenseDto.invoiceDate = CommonUtils.validateAndFormatDate(ocrResponse?.invoice_details?.invoice_date);
    expenseDto.invoiceNo = ocrResponse?.invoice_details?.invoice_number;
    expenseDto.voucherNumber = ocrResponse?.invoice_details?.invoice_number;
    expenseDto.partyName = ocrResponse?.seller_details?.seller_name;
    expenseDto.partyGSTINFromOCR = ocrResponse?.seller_details?.seller_gst ?? null;
    const partyNameStrip = CommonUtils.stripToLowerText(expenseDto.partyName) ?? null;
    /** Map ledger Data from previous expense */
    await this.setExpenseLedgerMapper(companyId, expenseDto.partyGSTINFromOCR, partyNameStrip, expenseDto);
    const gstType = CommonUtils.getGstTypeForOcrResponse({
      company,
      companyGstRegistrationType: expenseDto.companyGstRegistrationType,
      gstRegistrationNumber: expenseDto.gstRegistrationNumber,
      gstRegistrationState: expenseDto.gstRegistrationState,
      partyGSTINFromMapper: expenseDto.partyGSTIN,
      partyGSTINFromOCR: expenseDto.partyGSTINFromOCR,
      partyState: expenseDto.state,
    });
    expenseDto.subTotal = 0;
    expenseDto.CGST = 0;
    expenseDto.SGST = 0;
    expenseDto.IGST = 0;
    expenseDto.addItemSubTotal = 0;
    expenseDto.addItemBaseTotal = 0;

    expenseDto.expenseDetails = [];

    const gstRateGroups: { [key: string]: CreateExpenseDetailsDto[] } = {};
    if (ocrResponse?.item_details?.length) {
      if (!expenseDto.expenseType && ocrResponse.item_details.some(x => x.item_quantity && Number(x.item_quantity) > 0)) {
        expenseDto.expenseType = EExpenseType.WITH_ITEM;
      }
      expenseDto.itemBaseTotal = 0;
      expenseDto.itemSubTotal = 0;
      expenseDto.itemCGST = 0;
      expenseDto.itemSGST = 0;
      expenseDto.itemIGST = 0;
      const isOneItem = ocrResponse?.item_details?.length == 1;
      const isTotalSGstAmount = ocrResponse?.order_details?.total_sgst;
      const isTotalCGstAmount = ocrResponse?.order_details?.total_cgst;
      const isTotalIGstAmount = ocrResponse?.order_details?.total_igst;
      const itemNames = new Set();

      ocrResponse.item_details.forEach(item => itemNames.add(item.item_name));

      const existingItemLedgerMappingList = await this.expenseItemLedgerMappingRepository.find({
        where: { itemName: In([...itemNames]), companyId },
      });
      for (const item of ocrResponse.item_details) {
        const createExpenseDetailsDto: CreateExpenseDetailsDto = {
          purchaseExpenseName: item.item_name,
          purchaseExpenseLedger: null,
          purchaseExpenseLedgerGUID: null,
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
          isItcInEligible: false,
          isRcmApplicable: false,
          taxabilityType: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TAXABILITY_TYPE_CD.TAXABLE,
          subTotal: 0,
        };
        this.setExpenseAndGstItemLedgerMapper(existingItemLedgerMappingList, createExpenseDetailsDto, expenseDto.expenseType, !!gstType);

        if (gstType === EGstType.S_CGST && (item.gst_rate || createExpenseDetailsDto.GSTRate)) {
          createExpenseDetailsDto.CGSTRate = (createExpenseDetailsDto.GSTRate || CommonUtils.extractNumericValues(item.gst_rate)) / 2 || 0;
          createExpenseDetailsDto.SGSTRate = (createExpenseDetailsDto.GSTRate || CommonUtils.extractNumericValues(item.gst_rate)) / 2 || 0;
          createExpenseDetailsDto.IGSTRate = 0;
          createExpenseDetailsDto.IGSTAmount = 0;
        }
        if (gstType === EGstType.IGST && (item.gst_rate || createExpenseDetailsDto.GSTRate)) {
          createExpenseDetailsDto.CGSTRate = 0;
          createExpenseDetailsDto.CGSTAmount = 0;
          createExpenseDetailsDto.SGSTRate = 0;
          createExpenseDetailsDto.SGSTAmount = 0;
          createExpenseDetailsDto.IGSTRate = createExpenseDetailsDto.GSTRate || CommonUtils.extractNumericValues(item.gst_rate) || 0;
        }
        /** if quantity and amount found from OCR but rate not found from OCR then calculate it  */
        if (createExpenseDetailsDto.quantity && createExpenseDetailsDto.amount && !createExpenseDetailsDto.rate) {
          createExpenseDetailsDto.rate = createExpenseDetailsDto.amount / (createExpenseDetailsDto.quantity * (1 - createExpenseDetailsDto.discount / 100));
        }

        /** if quantity and rate found from OCR but amount not found from OCR then calculate it  */
        if (createExpenseDetailsDto.quantity && createExpenseDetailsDto.rate && !createExpenseDetailsDto.amount) {
          createExpenseDetailsDto.amount = createExpenseDetailsDto.quantity * createExpenseDetailsDto.rate * (1 - createExpenseDetailsDto.discount / 100);
        }

        /** If CGSTAmount and amount found from OCR but CGSTRate not found from OCR then calculate it */
        if (createExpenseDetailsDto.CGSTAmount && createExpenseDetailsDto.amount && !createExpenseDetailsDto.CGSTRate) {
          createExpenseDetailsDto.CGSTRate = CommonUtils.toFixedNumber((createExpenseDetailsDto.CGSTAmount / createExpenseDetailsDto.amount) * 100);
        }

        /** If SGSTAmount and amount found from OCR but SGSTRate not found from OCR then calculate it */
        if (createExpenseDetailsDto.SGSTAmount && createExpenseDetailsDto.amount && !createExpenseDetailsDto.SGSTRate) {
          createExpenseDetailsDto.SGSTRate = CommonUtils.toFixedNumber((createExpenseDetailsDto.SGSTAmount / createExpenseDetailsDto.amount) * 100);
        }

        /** If IGSTAmount and amount found from OCR but IGSTRate not found from OCR then calculate it */
        if (createExpenseDetailsDto.IGSTAmount && createExpenseDetailsDto.amount && !createExpenseDetailsDto.IGSTRate) {
          createExpenseDetailsDto.IGSTRate = CommonUtils.toFixedNumber((createExpenseDetailsDto.IGSTAmount / createExpenseDetailsDto.amount) * 100);
        }

        /** If CGSTRate and amount found from OCR but CGSTAmount not found from OCR then calculate it */
        if (createExpenseDetailsDto.CGSTRate && createExpenseDetailsDto.amount && !createExpenseDetailsDto.CGSTAmount) {
          createExpenseDetailsDto.CGSTAmount = CommonUtils.toFixedNumber((createExpenseDetailsDto.amount * createExpenseDetailsDto.CGSTRate) / 100);
        }

        /** If SGSTRate and amount found from OCR but SGSTAmount not found from OCR then calculate it */
        if (createExpenseDetailsDto.SGSTRate && createExpenseDetailsDto.amount && !createExpenseDetailsDto.SGSTAmount) {
          createExpenseDetailsDto.SGSTAmount = CommonUtils.toFixedNumber((createExpenseDetailsDto.amount * createExpenseDetailsDto.SGSTRate) / 100);
        }

        /** If IGSTRate and amount found from OCR but IGSTAmount not found from OCR then calculate it */
        if (createExpenseDetailsDto.IGSTRate && createExpenseDetailsDto.amount && !createExpenseDetailsDto.IGSTAmount) {
          createExpenseDetailsDto.IGSTAmount = CommonUtils.toFixedNumber((createExpenseDetailsDto.amount * createExpenseDetailsDto.IGSTRate) / 100);
        }

        /** Calculate item's subTotal */
        createExpenseDetailsDto.subTotal =
          createExpenseDetailsDto.amount + createExpenseDetailsDto.CGSTAmount + createExpenseDetailsDto.SGSTAmount + createExpenseDetailsDto.IGSTAmount;

        expenseDto.expenseDetails.push(createExpenseDetailsDto);

        /** Calculate All Item's SubTotal */
        expenseDto.itemCGST += createExpenseDetailsDto.CGSTAmount;
        expenseDto.itemSGST += createExpenseDetailsDto.SGSTAmount;
        expenseDto.itemIGST += createExpenseDetailsDto.IGSTAmount;
        expenseDto.itemBaseTotal += createExpenseDetailsDto.amount;
        expenseDto.itemSubTotal += expenseDto.itemBaseTotal + expenseDto.itemCGST + expenseDto.itemSGST + expenseDto.itemIGST;

        /** Map Gst Rate */
        const itemGstRate = CommonUtils.toFixedNumber(createExpenseDetailsDto.CGSTRate + createExpenseDetailsDto.SGSTRate + createExpenseDetailsDto.IGSTRate);
        if (itemGstRate) {
          if (gstRateGroups[itemGstRate]) {
            gstRateGroups[itemGstRate].push(createExpenseDetailsDto);
          } else {
            gstRateGroups[itemGstRate] = [createExpenseDetailsDto];
          }
        }
      }
    }

    /** Add Gst Details */
    expenseDto.expenseGstDetails = [];
    const gstRateGroupKeys = Object.keys(gstRateGroups);
    const gstLedgers = await this.companyGstLedgerMappingRepository.find({
      where: { companyId, gstRate: In(gstRateGroupKeys), moduleType: ECompanyGstLedgerMappingModuleType.EXPENSE },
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
            expenseDto.CGST += item.CGSTAmount;
            expenseDto.SGST += item.SGSTAmount;
            expenseDto.IGST += item.IGSTAmount;
          });
          const mappedLedger = gstLedgers.find(x => x.gstRate == Number(key));
          expenseDto.expenseGstDetails.push({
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

    expenseDto.baseTotal = CommonUtils.toFixedNumber(expenseDto.itemBaseTotal);
    expenseDto.subTotal = CommonUtils.toFixedNumber(expenseDto.itemBaseTotal + expenseDto.addItemBaseTotal);
    const tcsAssessableValue = expenseDto.baseTotal + expenseDto.itemCGST + expenseDto.itemSGST + expenseDto.itemIGST;
    const tdsAssessableValue = expenseDto.baseTotal;
    expenseDto.TDS = 0;
    expenseDto?.expenseTdsDetails?.forEach(x => {
      x.assessableValue = tdsAssessableValue;
      x.amount = Math.round((tdsAssessableValue * x.rate) / 100);
      expenseDto.TDS += x.amount || 0;
    });

    expenseDto.TCS = 0;
    expenseDto?.expenseTcsDetails?.forEach(x => {
      x.assessableValue = tcsAssessableValue;
      x.amount = Math.round((tcsAssessableValue * x.rate) / 100);
      expenseDto.TCS += x.amount || 0;
    });

    expenseDto.grandTotal = CommonUtils.toFixedNumber(expenseDto.subTotal + expenseDto.CGST + expenseDto.SGST + expenseDto.IGST + expenseDto.TCS || 0);

    /** Mark duplicate expense if it is duplicate */
    const isDuplicateExpenseFound = await this.checkDuplicateExpense(companyId, expenseDto.invoiceNo, expenseDto.invoiceDate, expenseDto.partyName);
    if (isDuplicateExpenseFound) {
      expenseDto.processStatus = EExpenseProcessStatus.DUPLICATE;
      expenseDto.isDuplicate = true;
    }

    const roundGrandTotal = CommonUtils.toFixedNumber(Math.round(expenseDto.grandTotal));
    const roundOfAmount = CommonUtils.toFixedNumber(roundGrandTotal - expenseDto.grandTotal);
    expenseDto.grandTotal = roundGrandTotal;
    expenseDto.roundOfAmount = roundOfAmount;

    return expenseDto;
  }

  /**
   * @description this method is calling from accomation OCR Job Webhook and will convert parsedData into our Expense Payload.
   * @param expenseFileUploadId
   * @param parsedData data which we got from accomation OCR
   * @returns
   */
  async processInvoiceFromAccomationOcrJob(expenseFileUploadId: number, parsedData: any, isError: boolean, req: any) {
    /** File Expense by expenseFileUploadId*/
    const expense = await this.expenseRepository.findOne({ where: { expenseFileUploadId } });

    /** if we found expense then we need to update our data based on parsedData*/
    if (expense) {
      if (isError) {
        /** update processStatus to error if there is any error while fetching data from ocr */
        expense.processStatus = EExpenseProcessStatus.ERROR;
        this.expenseRepository.save(expense);
      } else if (parsedData) {
        /** Save ParsedData into Expense File Upload */

        /** Convert OCR Payload to Expense Payload */
        const expenseDto = await this.convertOcrResponseToExpense(expense.companyId, parsedData);

        /** Update Expense */
        await this.updateExpense(expense.companyId, expense.id, expenseDto, req);
      }
    }
    return;
  }

  /**
   * this method is a common function which will update existing expense
   * it will call from expense update api and accomation job hook when user upload file
   * @param companyId
   * @param id
   * @param updateExpenseDto
   * @param req
   * @returns
   */
  async updateExpense(companyId: number, id: number, updateExpenseDto: UpdateExpenseDto, req: any) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { expenseDetails, expenseAddItemDetails, expenseTdsDetails, expenseTcsDetails, expenseGstDetails, ...updateData } = updateExpenseDto;

      if (updateData.invoiceDate) {
        updateData.invoiceDate = moment(updateData.invoiceDate).format('YYYY-MM-DD HH:mm:ss');
      }
      // Fetch the existing expense and related entities
      const expense = await this.expenseRepository.findOne({
        where: { id, companyId },
        relations: { expenseDetails: true, expenseAddItemDetails: true, expenseTdsDetails: true, expenseTcsDetails: true, expenseGstDetails: true },
      });

      if (!expense) {
        throw new NotFoundException(`Purchase/Expense Invoice with ID ${id} not found.`);
      }

      // Store old data for audit logging
      const oldExpense = Object.assign({}, expense);

      // Update main expense data
      Object.assign(expense, updateData);
      expense.processStatus = updateData.processStatus ? updateData.processStatus : EExpenseProcessStatus.SAVED;
      expense.updatedByIp = CommonUtils.getIpFromReq(req);
      expense.updatedBy = req.userDetails.userId;

      /** Start Transaction */
      await queryRunner.startTransaction();

      const updatedExpense = await queryRunner.manager.save(Expense, expense);

      // Update related entities
      if (expenseDetails) {
        updatedExpense.expenseDetails = await this.processExpenseEntity(expense.expenseDetails, expenseDetails, ExpenseDetail, updatedExpense.id, queryRunner, req);
      }

      if (expenseAddItemDetails) {
        updatedExpense.expenseAddItemDetails = await this.processExpenseEntity(
          expense.expenseAddItemDetails,
          expenseAddItemDetails,
          ExpenseAddItemDetail,
          updatedExpense.id,
          queryRunner,
          req,
        );
      }

      if (expenseTdsDetails) {
        updatedExpense.expenseTdsDetails = await this.processExpenseEntity(expense.expenseTdsDetails, expenseTdsDetails, ExpenseTdsDetails, updatedExpense.id, queryRunner, req);
      }

      if (expenseTcsDetails) {
        updatedExpense.expenseTcsDetails = await this.processExpenseEntity(expense.expenseTcsDetails, expenseTcsDetails, ExpenseTcsDetails, updatedExpense.id, queryRunner, req);
      }

      if (expenseGstDetails) {
        updatedExpense.expenseGstDetails = await this.processExpenseEntity(expense.expenseGstDetails, expenseGstDetails, ExpenseGstDetails, updatedExpense.id, queryRunner, req);
      }

      await queryRunner.commitTransaction();

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.UPDATE;
      newAuditLog.entityName = this.expenseRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(updatedExpense);
      newAuditLog.oldData = JSON.stringify(oldExpense);
      this.auditLogService.createAuditLog(newAuditLog);

      return updatedExpense;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error updating expense:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async updateExpenseItem(id: number, updateExpenseDto: UpdateExpenseDetailsDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const expenseItem = await this.expenseDetailsRepository.findOne({
        where: { expenseId: id, id: updateExpenseDto.id },
      });

      if (!expenseItem) {
        throw new NotFoundException(`Purchase/Expense Item Invoice with ID ${updateExpenseDto.id} not found.`);
      }
      const oldItem = expenseItem;
      Object.assign(expenseItem, updateExpenseDto);

      /** Start Transaction */
      await queryRunner.startTransaction();

      const updatedExpenseItem = await queryRunner.manager.save(ExpenseDetail, expenseItem);

      await queryRunner.commitTransaction();

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.UPDATE;
      newAuditLog.entityName = this.expenseRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(updatedExpenseItem);
      newAuditLog.oldData = JSON.stringify(oldItem);
      this.auditLogService.createAuditLog(newAuditLog);

      return updatedExpenseItem;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error updating expense:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  /**
   * this method is a common helper function which will help to add/update/delete expenseItems, additional items, tdsItems, tcsItems and gstItems
   * @param existingEntities
   * @param newEntities
   * @param entityClass
   * @param expenseId
   * @param queryRunner
   * @returns
   */
  async processExpenseEntity(existingEntities: any[] = [], newEntities: any[] = [], entityClass: any, expenseId: number, queryRunner: QueryRunner, req: any) {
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
      const entitiesToInsert = toAdd.map(item => ({ ...item, expenseId: expenseId, createdByIp: userIpAddress }));
      latestEntities.push(...entitiesToInsert);
    }

    if (latestEntities.length) {
      latestEntities = await queryRunner.manager.save(entityClass, latestEntities);
    }

    return latestEntities;
  }

  /**
   * this method is a helper method which will validate CreateExpenseDto.
   * this method will call when user move expense into UnderReview(Push To Review Button in frontend) Status
   * @param createExpenseDto
   */
  validateExpensePayload(createExpenseDto: CreateExpenseDto) {
    if (!createExpenseDto.voucherType) throw new BadRequestException(responseMessage.requiredField('voucherType'));
    if (!createExpenseDto.voucherDate) throw new BadRequestException(responseMessage.requiredField('voucherDate'));
    if (!createExpenseDto.invoiceDate) throw new BadRequestException(responseMessage.requiredField('invoiceDate'));
    if (!createExpenseDto.invoiceNo) throw new BadRequestException(responseMessage.requiredField('invoiceNo'));
    // if (!createExpenseDto.voucherNumberSerial) throw new BadRequestException(responseMessage.requiredField('voucherNumberSerial'));
    if (!createExpenseDto.partyLedger) throw new BadRequestException(responseMessage.requiredField('partyLedger'));
    if (!createExpenseDto.partyLedgerGUID) throw new BadRequestException(responseMessage.requiredField('partyLedgerGUID'));
    // if (!createExpenseDto.costCenter) throw new BadRequestException(responseMessage.requiredField('costCenter'));
    // if (!createExpenseDto.costCenterGUID) throw new BadRequestException(responseMessage.requiredField('costCenterGUID'));
    if (EExpenseType.WITH_ITEM === createExpenseDto.expenseType) {
      if (!createExpenseDto.purchaseExpenseLedger) throw new BadRequestException(responseMessage.requiredField('purchase ledger'));
      if (!createExpenseDto.purchaseExpenseLedgerGUID) throw new BadRequestException(responseMessage.requiredField('purchase ledger'));
    }
    if (!createExpenseDto.expenseDetails?.length) throw new BadRequestException(responseMessage.requiredField('At lease one item'));

    createExpenseDto.expenseDetails.forEach((item, i) => {
      if (EExpenseType.WITH_ITEM === createExpenseDto.expenseType) {
        if (createExpenseDto.source === EInvoiceSource.BULK) {
          if (item.quantity) {
            if (!item.stockItemLedger) throw new BadRequestException(responseMessage.requiredField(`item ${i} stockItemLedger`));
            if (!item.stockItemLedgerGUID) throw new BadRequestException(responseMessage.requiredField(`item ${i} stockItemLedgerGUID`));
            if (!item.rate) throw new BadRequestException(responseMessage.requiredField(`item ${i} rate`));
          } else {
            if (!item.purchaseExpenseLedger) throw new BadRequestException(responseMessage.requiredField(`item ${i} purchaseExpenseLedger`));
            if (!item.purchaseExpenseLedgerGUID) throw new BadRequestException(responseMessage.requiredField(`item ${i} purchaseExpenseLedgerGUID`));
          }
        } else {
          if (!item.stockItemLedger) throw new BadRequestException(responseMessage.requiredField(`item ${i} stockItemLedger`));
          if (!item.stockItemLedgerGUID) throw new BadRequestException(responseMessage.requiredField(`item ${i} stockItemLedgerGUID`));
          if (!item.quantity) throw new BadRequestException(responseMessage.requiredField(`item ${i} quantity`));
          if (!item.rate) throw new BadRequestException(responseMessage.requiredField(`item ${i} rate`));
        }
      } else {
        if (!item.purchaseExpenseLedger) throw new BadRequestException(responseMessage.requiredField(`item ${i} purchaseExpenseLedger`));
        if (!item.purchaseExpenseLedgerGUID) throw new BadRequestException(responseMessage.requiredField(`item ${i} purchaseExpenseLedgerGUID`));
      }
      if (EExpenseType.WITHOUT_ITEM !== createExpenseDto.expenseType) {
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

    createExpenseDto.expenseAddItemDetails?.forEach((item, i) => {
      if (!item.amount) throw new BadRequestException(responseMessage.requiredField(`add item ${i} amount`));
      if (item.SGSTRate && !item.SGSTAmount) throw new BadRequestException(responseMessage.requiredField(`add item ${i} SGSTAmount`));
      if (item.SGSTAmount && !item.SGSTRate) throw new BadRequestException(responseMessage.requiredField(`add item ${i} SGSTRate`));
      if (item.CGSTRate && !item.CGSTAmount) throw new BadRequestException(responseMessage.requiredField(`add item ${i} CGSTAmount`));
      if (item.CGSTAmount && !item.CGSTRate) throw new BadRequestException(responseMessage.requiredField(`add item ${i} CGSTRate`));
      if (item.IGSTRate && !item.IGSTAmount) throw new BadRequestException(responseMessage.requiredField(`add item ${i} IGSTAmount`));
      if (item.IGSTAmount && !item.IGSTRate) throw new BadRequestException(responseMessage.requiredField(`add item ${i} IGSTRate`));
    });

    createExpenseDto.expenseGstDetails?.forEach((item, i) => {
      if (item.CGSTAmount && (!item.CGSTLedgerGUID || !item.CGSTLedger)) throw new BadRequestException(responseMessage.requiredField(`gst item ${i} cgst ledger`));
      if (item.SGSTAmount && (!item.SGSTLedgerGUID || !item.SGSTLedger)) throw new BadRequestException(responseMessage.requiredField(`gst item ${i} sgst ledger`));
      if (item.IGSTAmount && (!item.IGSTLedgerGUID || !item.IGSTLedger)) throw new BadRequestException(responseMessage.requiredField(`gst item ${i} igst ledger`));
    });

    createExpenseDto.expenseTdsDetails?.forEach((item, i) => {
      if (item.amount && (!item.ledgerGUID || !item.ledger)) throw new BadRequestException(responseMessage.requiredField(`tds item ${i} ledger`));
    });

    createExpenseDto.expenseTcsDetails?.forEach((item, i) => {
      if (item.amount && (!item.ledgerGUID || !item.ledger)) throw new BadRequestException(responseMessage.requiredField(`tcs item ${i} ledger`));
    });

    if (!createExpenseDto.grandTotal) throw new BadRequestException(responseMessage.requiredField('grandTotal'));
    if (!createExpenseDto.baseTotal) throw new BadRequestException(responseMessage.requiredField('baseTotal'));
    if (!createExpenseDto.subTotal) throw new BadRequestException(responseMessage.requiredField('subTotal'));

    if (createExpenseDto.CGST && createExpenseDto.CGST < 0) throw new BadRequestException(responseMessage.amountCanNotBeNegative('CGST'));
    if (createExpenseDto.SGST && createExpenseDto.SGST < 0) throw new BadRequestException(responseMessage.amountCanNotBeNegative('SGST'));
    if (createExpenseDto.IGST && createExpenseDto.IGST < 0) throw new BadRequestException(responseMessage.amountCanNotBeNegative('IGST'));
    if (createExpenseDto.TCS && createExpenseDto.TCS < 0) throw new BadRequestException(responseMessage.amountCanNotBeNegative('TCS'));
  }

  /**
   * this method is a helper method which will validate all calculation is correct or not
   * this method will call when user update any expense.
   * @param createExpenseDto
   */
  validateExpenseCalculation(createExpenseDto: CreateExpenseDto) {
    /** Expense Item's Validation */
    const totalValidationItems: { cGstAmt: number; sGstAmt: number; iGstAmt: number; amount: number }[] = [];

    createExpenseDto.expenseDetails.forEach((item, i) => {
      /** Validate amount based on qty rate discount */
      if (EExpenseType.WITH_ITEM === createExpenseDto.expenseType) {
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
      subSGstAmt: createExpenseDto.itemSGST,
      subCGstAmt: createExpenseDto.itemCGST,
      subIGstAmt: createExpenseDto.itemIGST,
      baseTotalAmt: createExpenseDto.itemBaseTotal,
      subTotalAmt: createExpenseDto.itemSubTotal,
      errorField: 'Item',
    });

    /** Expense Additional Item's Validation */
    const totalValidationAddItems: { cGstAmt: number; sGstAmt: number; iGstAmt: number; amount: number }[] = [];

    createExpenseDto.expenseAddItemDetails.forEach((addItem, i) => {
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
      subSGstAmt: createExpenseDto.addItemSGST,
      subCGstAmt: createExpenseDto.addItemCGST,
      subIGstAmt: createExpenseDto.addItemIGST,
      baseTotalAmt: createExpenseDto.addItemBaseTotal,
      subTotalAmt: createExpenseDto.addItemSubTotal,
      errorField: 'Add Item',
    });

    /** Expense TDS Amount Validation */
    createExpenseDto.expenseTdsDetails.forEach((tds, i) => {
      CalculationValidationUtils.validateRateAmtWithRoundOff({ outputAmt: tds.amount, amt: tds.assessableValue, rate: tds.rate, errorField: `amount of tds item ${i}` });
    });

    /** Expense TCS Amount Validation */
    createExpenseDto.expenseTcsDetails.forEach((tcs, i) => {
      CalculationValidationUtils.validateRateAmtWithRoundOff({ outputAmt: tcs.amount, amt: tcs.assessableValue, rate: tcs.rate, errorField: `amount of tcs item ${i}` });
    });

    // const requiredGrandTotal =
    //   createExpenseDto.itemBaseTotal + createExpenseDto.addItemBaseTotal + createExpenseDto.CGST + createExpenseDto.SGST + createExpenseDto.IGST + createExpenseDto.TCS;
    // const requiredRoundGrandTotal = CommonUtils.toFixedNumber(Math.round(requiredGrandTotal));

    // if (requiredRoundGrandTotal !== createExpenseDto.grandTotal) {
    //   throw new BadRequestException(responseMessage.invalidField('grand total'));
    // }
  }

  /**
   * this method will create/update expense ledger based on party gst when user update any expense
   * @param expenseInfo
   * @param companyId
   * @param req
   */
  async createExpenseLedgerMapper(expenseInfo: Expense, companyId: number, req: any) {
    if (expenseInfo.partyName || expenseInfo.partyGSTINFromOCR) {
      const partyNameStrip = CommonUtils.stripToLowerText(expenseInfo.partyName) ?? null;
      let expenseLedgerMappingInfo = await this.expenseLedgerMappingRepository.findOne({
        where: [
          { companyId, partyGSTINFromOCR: expenseInfo.partyGSTINFromOCR },
          { companyId, partyNameStrip },
        ],
      });
      let companyLedgers = await this.companyLedgerMappingRepository.findOne({ where: { companyId, moduleType: ECompanyLedgerMappingModuleType.EXPENSE } });
      if (!companyLedgers) {
        companyLedgers = new CompanyLedgerMapping();
        companyLedgers.companyId = companyId;
        companyLedgers.moduleType = ECompanyLedgerMappingModuleType.EXPENSE;
      }
      if (expenseInfo.roundOfLedger && expenseInfo.roundOfLedgerGUID && companyLedgers.roundOfLedgerGUID !== expenseInfo.roundOfLedgerGUID) {
        companyLedgers.roundOfLedger = expenseInfo.roundOfLedger;
        companyLedgers.roundOfLedgerGUID = expenseInfo.roundOfLedgerGUID;
        await this.companyLedgerMappingRepository.save(companyLedgers);
      }

      if (expenseLedgerMappingInfo) {
        expenseLedgerMappingInfo.updatedByIp = CommonUtils.getIpFromReq(req);
      } else {
        expenseLedgerMappingInfo = new ExpenseLedgerMapping();
        expenseLedgerMappingInfo.companyId = companyId;
        expenseLedgerMappingInfo.createdByIp = CommonUtils.getIpFromReq(req);
        expenseLedgerMappingInfo.partyNameStrip = partyNameStrip;
        expenseLedgerMappingInfo.partyGSTINFromOCR = expenseInfo.partyGSTINFromOCR;
      }
      expenseLedgerMappingInfo.partyName = expenseInfo.partyName;
      expenseLedgerMappingInfo.partyMailingAddress = expenseInfo.partyMailingAddress;
      expenseLedgerMappingInfo.partyAddressLine1 = expenseInfo.partyAddressLine1;
      expenseLedgerMappingInfo.partyAddressLine2 = expenseInfo.partyAddressLine2;
      expenseLedgerMappingInfo.partyAddressLine3 = expenseInfo.partyAddressLine3;
      expenseLedgerMappingInfo.partyAddressLine4 = expenseInfo.partyAddressLine4;
      expenseLedgerMappingInfo.partyAddressLine5 = expenseInfo.partyAddressLine5;
      expenseLedgerMappingInfo.state = expenseInfo.state;
      expenseLedgerMappingInfo.partyPinCode = expenseInfo.partyPinCode;
      expenseLedgerMappingInfo.partyCountry = expenseInfo.partyCountry;
      expenseLedgerMappingInfo.partyGSTIN = expenseInfo.partyGSTIN;
      expenseLedgerMappingInfo.expenseType = expenseInfo.expenseType;
      expenseLedgerMappingInfo.purchaseExpenseLedger = expenseInfo.purchaseExpenseLedger;
      expenseLedgerMappingInfo.partyGstRegistrationType = expenseInfo.partyGstRegistrationType;
      expenseLedgerMappingInfo.companyGstRegistrationType = expenseInfo.companyGstRegistrationType;
      expenseLedgerMappingInfo.purchaseExpenseLedgerGUID = expenseInfo.purchaseExpenseLedgerGUID;
      expenseLedgerMappingInfo.partyLedger = expenseInfo.partyLedger;
      expenseLedgerMappingInfo.partyLedgerGUID = expenseInfo.partyLedgerGUID;
      expenseLedgerMappingInfo.costCenter = expenseInfo.costCenter;
      expenseLedgerMappingInfo.costCenterGUID = expenseInfo.costCenterGUID;
      expenseLedgerMappingInfo.gstRegistration = expenseInfo.gstRegistration;
      expenseLedgerMappingInfo.gstRegistrationNumber = expenseInfo.gstRegistrationNumber;
      expenseLedgerMappingInfo.gstRegistrationPOS = expenseInfo.gstRegistrationPOS;
      expenseLedgerMappingInfo.gstRegistrationState = expenseInfo.gstRegistrationState;
      expenseLedgerMappingInfo.gstRegistrationGUID = expenseInfo.gstRegistrationGUID;
      expenseLedgerMappingInfo.voucherType = expenseInfo.voucherType;
      expenseLedgerMappingInfo.voucherTypeGUID = expenseInfo.voucherTypeGUID;
      expenseLedgerMappingInfo.voucherNumberSerial = expenseInfo.voucherNumberSerial;
      expenseLedgerMappingInfo.tdsLedgers = [];
      expenseLedgerMappingInfo.tcsLedgers = [];

      /** Add tdsLedger mapping as a json */
      if (expenseInfo.expenseTdsDetails?.length) {
        expenseInfo.expenseTdsDetails.forEach(tdsItem => {
          if (tdsItem.ledger && tdsItem.ledgerGUID && tdsItem.rate) {
            expenseLedgerMappingInfo.tdsLedgers.push({ ledger: tdsItem.ledger, ledgerGUID: tdsItem.ledgerGUID, rate: tdsItem.rate });
          }
        });
      }
      if (expenseInfo.expenseTcsDetails?.length) {
        expenseInfo.expenseTcsDetails.forEach(tdcItem => {
          if (tdcItem.ledger && tdcItem.ledgerGUID && tdcItem.rate) {
            expenseLedgerMappingInfo.tcsLedgers.push({ ledger: tdcItem.ledger, ledgerGUID: tdcItem.ledgerGUID, rate: tdcItem.rate });
          }
        });
      }
      if (expenseInfo.expenseGstDetails?.length) {
        /** this is old mapping (party wise)*/
        if (expenseLedgerMappingInfo?.gstLedgers && expenseLedgerMappingInfo?.gstLedgers?.length > 0) {
          expenseInfo.expenseGstDetails.forEach(incoming => {
            const itemIndex = expenseLedgerMappingInfo?.gstLedgers?.findIndex(
              x => x.CGSTRate == incoming.CGSTRate || x.SGSTRate == incoming.SGSTRate || x.IGSTRate == incoming.IGSTRate,
            );
            if (itemIndex >= 0) {
              let target = expenseLedgerMappingInfo.gstLedgers[itemIndex];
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
              expenseLedgerMappingInfo.gstLedgers[itemIndex] = target;
            } else {
              expenseLedgerMappingInfo.gstLedgers.push({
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
          expenseLedgerMappingInfo.gstLedgers = expenseInfo.expenseGstDetails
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
        const gstRates = expenseInfo.expenseGstDetails.map(e => (+e.IGSTRate ? +e.IGSTRate : (+e.CGSTRate || 0) + (+e.SGSTRate || 0)));
        const gstLedgers = await this.companyGstLedgerMappingRepository.find({
          where: { companyId, gstRate: In(gstRates), moduleType: ECompanyGstLedgerMappingModuleType.EXPENSE },
        });

        const companyGstLedgers: CompanyGstLedgerMapping[] = [];

        expenseInfo.expenseGstDetails.forEach(egd => {
          const gstRate = +egd.IGSTRate ? +egd.IGSTRate : (+egd.CGSTRate || 0) + (+egd.SGSTRate || 0);
          let companyGstLedgerMappingInfo = gstLedgers.find(e => e.gstRate == gstRate);
          if (!companyGstLedgerMappingInfo) {
            companyGstLedgerMappingInfo = new CompanyGstLedgerMapping();
          }
          companyGstLedgerMappingInfo.gstRate = gstRate;
          companyGstLedgerMappingInfo.companyId = companyId;
          companyGstLedgerMappingInfo.moduleType = ECompanyGstLedgerMappingModuleType.EXPENSE;
          if (egd.CGSTLedgerGUID) {
            companyGstLedgerMappingInfo.CGSTLedger = egd.CGSTLedger;
            companyGstLedgerMappingInfo.CGSTLedgerGUID = egd.CGSTLedgerGUID;
          }
          if (egd.SGSTLedgerGUID) {
            companyGstLedgerMappingInfo.SGSTLedger = egd.SGSTLedger;
            companyGstLedgerMappingInfo.SGSTLedgerGUID = egd.SGSTLedgerGUID;
          }
          if (egd.IGSTLedgerGUID) {
            companyGstLedgerMappingInfo.IGSTLedger = egd.IGSTLedger;
            companyGstLedgerMappingInfo.IGSTLedgerGUID = egd.IGSTLedgerGUID;
          }
          companyGstLedgers.push(companyGstLedgerMappingInfo);
        });
        if (companyGstLedgers.length) {
          await this.companyGstLedgerMappingRepository.save(companyGstLedgers);
        }
      }

      if (expenseInfo.source == EInvoiceSource.BULK && expenseInfo.expenseDetails?.length) {
        /** this is old mapping (party wise)*/
        if (expenseLedgerMappingInfo?.gstLedgers?.length) {
          expenseInfo.expenseDetails.forEach(incoming => {
            const itemIndex = expenseLedgerMappingInfo?.gstLedgers?.findIndex(
              x => x.CGSTRate == incoming.CGSTRate || x.SGSTRate == incoming.SGSTRate || x.IGSTRate == incoming.IGSTRate,
            );
            if (itemIndex >= 0) {
              let target = expenseLedgerMappingInfo.gstLedgers[itemIndex];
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
              expenseLedgerMappingInfo.gstLedgers[itemIndex] = target;
            } else {
              expenseLedgerMappingInfo.gstLedgers.push({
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
          expenseLedgerMappingInfo.gstLedgers = expenseInfo.expenseDetails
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
        const gstRates = expenseInfo.expenseDetails.map(e => (+e.IGSTRate ? +e.IGSTRate : (+e.CGSTRate || 0) + (+e.SGSTRate || 0)));
        const gstLedgers = await this.companyGstLedgerMappingRepository.find({
          where: { companyId, gstRate: In(gstRates), moduleType: ECompanyGstLedgerMappingModuleType.EXPENSE },
        });

        const companyGstLedgers: CompanyGstLedgerMapping[] = [];

        expenseInfo.expenseDetails.forEach(sgd => {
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
          companyGstLedgerMappingInfo.moduleType = ECompanyGstLedgerMappingModuleType.EXPENSE;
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

      await this.expenseLedgerMappingRepository.save(expenseLedgerMappingInfo);
    }
  }

  /**
   * this method will find previous expense data and set it to new ocr data
   * @param companyId
   * @param partyGSTIN
   * @param expenseDto
   * @returns
   */
  async setExpenseLedgerMapper(companyId: number, partyGSTINFromOCR: string, partyNameStrip: string | null, expenseDto: CreateExpenseDto) {
    let expenseLedgerMapperInfo: ExpenseLedgerMapping = null;
    if (partyGSTINFromOCR && partyGSTINFromOCR.trim() !== '') {
      expenseLedgerMapperInfo = await this.expenseLedgerMappingRepository.findOne({
        where: { partyGSTINFromOCR, companyId },
      });
    }
    if (!expenseLedgerMapperInfo && partyNameStrip) {
      expenseLedgerMapperInfo = await this.expenseLedgerMappingRepository.findOne({
        where: { partyNameStrip, companyId },
      });
    }
    const companyLedgerMapping = await this.companyLedgerMappingRepository.findOne({ where: { companyId, moduleType: ECompanyLedgerMappingModuleType.EXPENSE } });
    if (expenseLedgerMapperInfo) {
      // expenseDto.partyName = expenseLedgerMapperInfo.partyName;
      expenseDto.partyGSTIN = expenseLedgerMapperInfo.partyGSTIN;
      expenseDto.partyMailingAddress = expenseLedgerMapperInfo.partyMailingAddress;
      expenseDto.partyAddressLine1 = expenseLedgerMapperInfo.partyAddressLine1;
      expenseDto.partyAddressLine2 = expenseLedgerMapperInfo.partyAddressLine2;
      expenseDto.partyAddressLine3 = expenseLedgerMapperInfo.partyAddressLine3;
      expenseDto.partyAddressLine4 = expenseLedgerMapperInfo.partyAddressLine4;
      expenseDto.partyAddressLine5 = expenseLedgerMapperInfo.partyAddressLine5;
      expenseDto.state = expenseLedgerMapperInfo.state;
      expenseDto.partyPinCode = expenseLedgerMapperInfo.partyPinCode;
      expenseDto.partyCountry = expenseLedgerMapperInfo.partyCountry;
      expenseDto.partyGstRegistrationType = expenseLedgerMapperInfo.partyGstRegistrationType;
      expenseDto.companyGstRegistrationType = expenseLedgerMapperInfo.companyGstRegistrationType;
      expenseDto.expenseType = expenseLedgerMapperInfo.expenseType;
      expenseDto.purchaseExpenseLedger = expenseLedgerMapperInfo.purchaseExpenseLedger;
      expenseDto.purchaseExpenseLedgerGUID = expenseLedgerMapperInfo.purchaseExpenseLedgerGUID;
      expenseDto.partyLedger = expenseLedgerMapperInfo.partyLedger;
      expenseDto.partyLedgerGUID = expenseLedgerMapperInfo.partyLedgerGUID;
      expenseDto.costCenter = expenseLedgerMapperInfo.costCenter;
      expenseDto.costCenterGUID = expenseLedgerMapperInfo.costCenterGUID;
      expenseDto.gstRegistration = expenseLedgerMapperInfo.gstRegistration;
      expenseDto.gstRegistrationNumber = expenseLedgerMapperInfo.gstRegistrationNumber;
      expenseDto.gstRegistrationPOS = expenseLedgerMapperInfo.gstRegistrationPOS;
      expenseDto.gstRegistrationState = expenseLedgerMapperInfo.gstRegistrationState;
      expenseDto.gstRegistrationGUID = expenseLedgerMapperInfo.gstRegistrationGUID;
      expenseDto.voucherType = expenseLedgerMapperInfo.voucherType;
      expenseDto.voucherTypeGUID = expenseLedgerMapperInfo.voucherTypeGUID;
      expenseDto.voucherNumberSerial = expenseLedgerMapperInfo.voucherNumberSerial;

      expenseDto.expenseTdsDetails = [];
      if (expenseLedgerMapperInfo?.tdsLedgers?.length) {
        expenseLedgerMapperInfo.tdsLedgers.forEach(tdsItem => {
          expenseDto.expenseTdsDetails.push({
            ledger: tdsItem.ledger,
            ledgerGUID: tdsItem.ledgerGUID,
            assessableValue: 0,
            rate: tdsItem.rate,
            amount: 0,
          });
        });
      }

      expenseDto.expenseTcsDetails = [];
      if (expenseLedgerMapperInfo?.tcsLedgers?.length) {
        expenseLedgerMapperInfo.tcsLedgers.forEach(tcsItem => {
          expenseDto.expenseTcsDetails.push({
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
      expenseDto.roundOfLedger = companyLedgerMapping.roundOfLedger;
      expenseDto.roundOfLedgerGUID = companyLedgerMapping.roundOfLedgerGUID;
    }
    const gstLedgers = expenseLedgerMapperInfo?.gstLedgers ?? [];
    return { expenseDto, gstLedgers };
  }

  /**
   * This method will help to find duplicate expense based on invoiceNo, invoiceDate, grandTotal
   * @param invoiceNo
   * @param invoiceDate
   * @param grandTotal
   * @param companyId
   * @returns
   */
  async checkDuplicateExpense(companyId: number, invoiceNo: string, invoiceDate: string, partyName: string): Promise<boolean> {
    if (invoiceNo && invoiceDate && partyName) {
      const duplicateInvoiceInfo = await this.expenseRepository.findOne({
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

  /**
   * this method will create/update expense item ledger based on item name when user update any expense
   * @param expenseInfo
   * @param companyId
   * @param req
   */
  async createExpenseItemLedgerMapper(expenseInfo: Expense, companyId: number, req: any) {
    const itemNames: {
      [key: string]: {
        ledgerGUID: string;
        ledger: string;
        stockItemLedgerGUID: string;
        stockItemLedger: string;
        stockItemUnit: string;
        isItcInEligible: boolean;
        isRcmApplicable: boolean;
        taxabilityType: string;
        gstRate: number;
        gstType: EItemGSTMapType;
      };
    } = {};

    /** Map ledger into itemNames from expenseDetails*/
    if (expenseInfo.expenseDetails?.length) {
      expenseInfo.expenseDetails.forEach(item => {
        if (item.purchaseExpenseName) {
          itemNames[item.purchaseExpenseName] = {
            ledger: item.purchaseExpenseLedger,
            ledgerGUID: item.purchaseExpenseLedgerGUID,
            stockItemLedger: item.stockItemLedger,
            stockItemLedgerGUID: item.stockItemLedgerGUID,
            stockItemUnit: item.stockItemUnit,
            isItcInEligible: item.isItcInEligible,
            isRcmApplicable: item.isRcmApplicable,
            taxabilityType: item.taxabilityType,
            gstRate: item.CGSTRate + item.SGSTRate + item.IGSTRate,
            gstType: item.IGSTRate ? EItemGSTMapType.I_GST : EItemGSTMapType.C_S_GST,
          };
        }
      });
    }

    /** Map ledger into itemNames from expenseAddItemDetails*/
    if (expenseInfo.expenseAddItemDetails?.length) {
      expenseInfo.expenseAddItemDetails.forEach(item => {
        if (item.additionalItemName) {
          itemNames[item.additionalItemName] = {
            ledger: item.ledgerName,
            ledgerGUID: item.ledgerNameGUID,
            stockItemLedger: null,
            stockItemLedgerGUID: null,
            stockItemUnit: null,
            isItcInEligible: false,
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
      const existingItemLedgerMappingList = await this.expenseItemLedgerMappingRepository.find({ where: { itemName: In(itemNameKey), companyId } });

      const newItemLedgerMappings: ExpenseItemLedgerMapping[] = [];

      /**If mapping already exist then update it's ledger other wise create new mapping */
      itemNameKey.forEach(item => {
        let expenseItemLedgerMapping = existingItemLedgerMappingList.find(ex => ex.itemName === item);
        if (expenseItemLedgerMapping) {
          expenseItemLedgerMapping.updatedByIp = CommonUtils.getIpFromReq(req);
        } else {
          expenseItemLedgerMapping = new ExpenseItemLedgerMapping();
          expenseItemLedgerMapping.companyId = companyId;
          expenseItemLedgerMapping.createdByIp = CommonUtils.getIpFromReq(req);
        }
        expenseItemLedgerMapping.itemName = item;
        expenseItemLedgerMapping.ledger = itemNames[item].ledger;
        expenseItemLedgerMapping.ledgerGUID = itemNames[item].ledgerGUID;
        expenseItemLedgerMapping.stockItemLedger = itemNames[item].stockItemLedger;
        expenseItemLedgerMapping.stockItemLedgerGUID = itemNames[item].stockItemLedgerGUID;
        expenseItemLedgerMapping.stockItemUnit = itemNames[item].stockItemUnit;
        expenseItemLedgerMapping.isItcInEligible = itemNames[item].isItcInEligible;
        expenseItemLedgerMapping.isRcmApplicable = itemNames[item].isRcmApplicable;
        expenseItemLedgerMapping.taxabilityType = itemNames[item].taxabilityType;
        expenseItemLedgerMapping.gstRate = itemNames[item].gstRate;
        expenseItemLedgerMapping.gstType = itemNames[item].gstType;
        newItemLedgerMappings.push(expenseItemLedgerMapping);
      });

      /** Save Ledger Mapping */
      await this.expenseItemLedgerMappingRepository.save(newItemLedgerMappings);
    }
  }

  setExpenseAndGstItemLedgerMapper(
    expenseMappedItems: ExpenseItemLedgerMapping[],
    expenseItemDto: CreateExpenseDetailsDto,
    expenseType: EExpenseType,
    isBothPartyRegistered: boolean,
  ) {
    if (expenseMappedItems.length) {
      const itemMapper = expenseMappedItems.find(e => e.itemName === expenseItemDto.purchaseExpenseName);
      if (itemMapper) {
        expenseItemDto.purchaseExpenseLedger = itemMapper.ledger;
        expenseItemDto.purchaseExpenseLedgerGUID = itemMapper.ledgerGUID;
        expenseItemDto.GSTRate = itemMapper.gstRate;
        if (EExpenseType.WITH_ITEM === expenseType) {
          expenseItemDto.stockItemLedger = itemMapper.stockItemLedger;
          expenseItemDto.stockItemLedgerGUID = itemMapper.stockItemLedgerGUID;
          expenseItemDto.stockItemUnit = itemMapper.stockItemUnit;
        }
        if (EExpenseType.WITHOUT_ITEM != expenseType) {
          expenseItemDto.isRcmApplicable = itemMapper.isRcmApplicable;
          expenseItemDto.taxabilityType = itemMapper.taxabilityType;
        }
        if (!isBothPartyRegistered && itemMapper.gstType) {
          if (itemMapper.gstType === EItemGSTMapType.I_GST) {
            expenseItemDto.IGSTRate = CommonUtils.toFixedNumber(itemMapper.gstRate);
          } else {
            expenseItemDto.SGSTRate = CommonUtils.toFixedNumber(itemMapper.gstRate / 2);
            expenseItemDto.CGSTRate = CommonUtils.toFixedNumber(itemMapper.gstRate / 2);
          }
        }
      }
    }
  }

  async calculateAndUpdateManyExpense(updateExpenseDto: UpdateManyExpenseDto) {
    const expenses = await this.expenseRepository.find({
      where: { id: In(updateExpenseDto.id), companyId: updateExpenseDto.companyId },
      relations: { expenseDetails: true, expenseTcsDetails: true, expenseTdsDetails: true, company: true },
    });

    expenses.forEach(expense => {
      this.calculateAndUpdateExpense(expense, updateExpenseDto);
    });

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.startTransaction();
      await queryRunner.manager.save(Expense, expenses);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  calculateAndUpdateExpense(expense: Expense, updateDto: UpdateManyExpenseDto) {
    if (updateDto.voucherType && updateDto.voucherTypeGUID) {
      expense.voucherType = updateDto.voucherType;
      expense.voucherTypeGUID = updateDto.voucherTypeGUID;
    }

    if (updateDto.voucherNumberSerial) {
      expense.voucherNumberSerial = updateDto.voucherNumberSerial;
    }

    if (updateDto.gstRegistration && updateDto.gstRegistrationGUID) {
      expense.gstRegistration = updateDto.gstRegistration;
      expense.gstRegistrationGUID = updateDto.gstRegistrationGUID;
      expense.gstRegistrationNumber = updateDto.gstRegistrationNumber;
      expense.gstRegistrationPOS = updateDto.gstRegistrationPOS;
      expense.gstRegistrationState = updateDto.gstRegistrationState;
      expense.companyGstRegistrationType = updateDto.companyGstRegistrationType;
    }

    if (updateDto.costCenter && updateDto.costCenterGUID) {
      expense.costCenter = updateDto.costCenter;
      expense.costCenterGUID = updateDto.costCenterGUID;
    }

    if (updateDto.partyLedger && updateDto.partyLedgerGUID) {
      expense.partyLedger = updateDto.partyLedger;
      expense.partyLedgerGUID = updateDto.partyLedgerGUID;
      expense.partyMailingAddress = updateDto.partyMailingAddress;
      expense.partyAddressLine1 = updateDto.partyAddressLine1;
      expense.partyAddressLine2 = updateDto.partyAddressLine2;
      expense.partyAddressLine3 = updateDto.partyAddressLine3;
      expense.partyAddressLine4 = updateDto.partyAddressLine4;
      expense.partyAddressLine5 = updateDto.partyAddressLine5;
      expense.state = updateDto.state;
      expense.partyPinCode = updateDto.partyPinCode;
      expense.partyCountry = updateDto.partyCountry;
      expense.partyGstRegistrationType = updateDto.partyGstRegistrationType;
      expense.partyGSTIN = updateDto.partyGSTIN;
    }

    if (updateDto.roundOfLedger && updateDto.roundOfLedgerGUID) {
      expense.roundOfLedger = updateDto.roundOfLedger;
      expense.roundOfLedgerGUID = updateDto.roundOfLedgerGUID;
    }

    if (updateDto.narration) {
      expense.narration = updateDto.narration;
    }

    if (updateDto.purchaseExpenseLedger && updateDto.purchaseExpenseLedgerGUID && expense.expenseType === EExpenseType.WITH_ITEM) {
      expense.purchaseExpenseLedger = updateDto.purchaseExpenseLedger;
      expense.purchaseExpenseLedgerGUID = updateDto.purchaseExpenseLedgerGUID;
    }

    if (
      updateDto.GSTRate ||
      (updateDto.CGSTLedger && updateDto.CGSTLedgerGUID) ||
      (updateDto.SGSTLedger && updateDto.SGSTLedgerGUID) ||
      (updateDto.IGSTLedger && updateDto.IGSTLedgerGUID) ||
      (updateDto.stockLedger && updateDto.stockLedgerGUID) ||
      (updateDto.additionalItemLedger && updateDto.additionalItemLedger) ||
      (updateDto.purchaseExpenseLedger && updateDto.purchaseExpenseLedgerGUID)
    ) {
      expense.expenseDetails.forEach(item => {
        item.GSTRate = updateDto.GSTRate ? updateDto.GSTRate : item.GSTRate;
        item.CGSTLedger = updateDto.CGSTLedger ? updateDto.CGSTLedger : item.CGSTLedger;
        item.CGSTLedgerGUID = updateDto.CGSTLedgerGUID ? updateDto.CGSTLedgerGUID : item.CGSTLedgerGUID;
        item.SGSTLedger = updateDto.SGSTLedger ? updateDto.SGSTLedger : item.SGSTLedger;
        item.SGSTLedgerGUID = updateDto.SGSTLedgerGUID ? updateDto.SGSTLedgerGUID : item.SGSTLedgerGUID;
        item.IGSTLedger = updateDto.IGSTLedger ? updateDto.IGSTLedger : item.IGSTLedger;
        item.IGSTLedgerGUID = updateDto.IGSTLedgerGUID ? updateDto.IGSTLedgerGUID : item.IGSTLedgerGUID;
        item.purchaseExpenseLedger =
          expense.expenseType !== EExpenseType.WITH_ITEM && updateDto.purchaseExpenseLedger ? updateDto.purchaseExpenseLedger : item.purchaseExpenseLedger;
        item.purchaseExpenseLedgerGUID =
          expense.expenseType !== EExpenseType.WITH_ITEM && updateDto.purchaseExpenseLedgerGUID ? updateDto.purchaseExpenseLedgerGUID : item.purchaseExpenseLedgerGUID;
        item.stockItemLedger = item.quantity && updateDto.stockLedger ? updateDto.stockLedger : item.stockItemLedger;
        item.stockItemLedgerGUID = item.quantity && updateDto.stockLedgerGUID ? updateDto.stockLedgerGUID : item.stockItemLedgerGUID;
        item.stockItemUnit = item.quantity && updateDto.stockItemUnit ? updateDto.stockItemUnit : item.stockItemUnit;
        item.purchaseExpenseLedger = !item.quantity && updateDto.additionalItemLedger ? updateDto.additionalItemLedger : item.purchaseExpenseLedger;
        item.purchaseExpenseLedgerGUID = !item.quantity && updateDto.additionalItemLedgerGUID ? updateDto.additionalItemLedgerGUID : item.purchaseExpenseLedgerGUID;
      });
    }

    if (updateDto.TCSRate || (updateDto.TCSLedger && updateDto.TCSLedgerGUID)) {
      expense.expenseTcsDetails.forEach(tcs => {
        tcs.rate = updateDto.TCSRate ? updateDto.TCSRate : tcs.rate;
        tcs.ledger = updateDto.TCSLedger ? updateDto.TCSLedger : tcs.ledger;
        tcs.ledgerGUID = updateDto.TCSLedgerGUID ? updateDto.TCSLedgerGUID : tcs.ledgerGUID;
      });
    }
    if (updateDto.TDSRate || (updateDto.TDSLedger && updateDto.TDSLedgerGUID)) {
      expense.expenseTdsDetails.forEach(tds => {
        tds.rate = updateDto.TDSRate ? updateDto.TDSRate : tds.rate;
        tds.ledger = updateDto.TDSLedger ? updateDto.TDSLedger : tds.ledger;
        tds.ledgerGUID = updateDto.TDSLedgerGUID ? updateDto.TDSLedgerGUID : tds.ledgerGUID;
      });
    }

    this.runCalculation(expense);
  }

  runCalculation(expense: Expense) {
    const gstType = this.getGSTType(expense);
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
    expense.expenseDetails.forEach(item => {
      let amount = item.amount ?? 0;
      const gstRate = item.GSTRate ?? 0;
      const CGSTRate = gstRate ? gstRate / 2 : 0;
      const SGSTRate = gstRate ? gstRate / 2 : 0;
      const IGSTRate = gstRate ?? 0;

      if (item.quantity && item.rate && expense.expenseType === EExpenseType.WITH_ITEM) {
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
      itemTotals.CGST = CommonUtils.toFixedNumber(itemTotals.itemCGST);
      itemTotals.SGST = CommonUtils.toFixedNumber(itemTotals.itemSGST);
      itemTotals.IGST = CommonUtils.toFixedNumber(itemTotals.itemIGST);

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
    itemTotals.itemSubTotal = CommonUtils.toFixedNumber(itemTotals.itemSubTotal);
    Object.assign(expense, itemTotals);
    expense.baseTotal = itemTotals.itemBaseTotal;

    const tdsAssessableValue = expense.baseTotal;
    const tcsAssessableValue = (expense?.baseTotal ?? 0) + (expense.gstSubTotal ?? 0);

    let totalTCS = 0;
    expense.expenseTcsDetails.forEach(tcs => {
      const tcsAmount = Math.round(CommonUtils.toFixedNumber(((tcsAssessableValue ?? 0) * (tcs?.rate ?? 0)) / 100));
      totalTCS += tcsAmount;
      tcs.amount = tcsAmount;
    });
    totalTCS = CommonUtils.toFixedNumber(totalTCS);
    expense.TCS = totalTCS;

    let totalTDS = 0;
    expense.expenseTdsDetails.forEach(tds => {
      const tdsAmount = Math.round(CommonUtils.toFixedNumber(((tdsAssessableValue ?? 0) * (tds?.rate ?? 0)) / 100));
      totalTDS += tdsAmount;
      tds.amount = tdsAmount;
    });
    totalTDS = CommonUtils.toFixedNumber(totalTDS);
    expense.TDS = totalTDS;

    const grandTotal = (expense.itemBaseTotal ?? 0) + (expense.CGST ?? 0) + (expense.SGST ?? 0) + (expense.IGST ?? 0) + (expense.TCS ?? 0);
    const roundGrandTotal = CommonUtils.toFixedNumber(Math.round(grandTotal));
    const roundOfAmount = CommonUtils.toFixedNumber(roundGrandTotal - grandTotal);
    expense.subTotal = CommonUtils.toFixedNumber(expense.itemBaseTotal);
    expense.roundOfAmount = roundOfAmount;
    expense.grandTotal = roundGrandTotal;
  }

  getGSTType(expense: Expense): EGstType | null {
    const stateId = expense.company.gstNumber ? expense.company.gstNumber.substring(0, 2) : null;
    const partyStateId = expense.partyGSTIN?.substring(0, 2) ?? null;
    const ocrPartyStateId = expense.partyGSTINFromOCR?.substring(0, 2) ?? null;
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

  async calculateAndDetDefaultWithMap(updateExpenseDto: SetDefaultAndMapManyExpenseDto, req: ExtendedRequest) {
    const ids = updateExpenseDto.defaultInvoiceValue.map(e => e.id);
    const expenses = await this.expenseRepository.find({
      where: { id: In(ids), companyId: updateExpenseDto.companyId },
      relations: { expenseDetails: true, expenseTcsDetails: true, expenseTdsDetails: true, company: true },
    });
    const companyGstMap = await this.companyGstLedgerMappingRepository.find({ where: { companyId: updateExpenseDto.companyId } });

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      for (const defaultVal of updateExpenseDto.defaultInvoiceValue) {
        await this.calculateMapAndSetDefaultValues(
          expenses.find(e => e.id === defaultVal.id),
          defaultVal,
          companyGstMap,
          updateExpenseDto.companyId,
          req,
        );
      }
      await queryRunner.manager.save(Expense, expenses);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async calculateMapAndSetDefaultValues(expense: Expense, updateDto: DefaultInvoiceValueDto, companyMap: CompanyGstLedgerMapping[], companyId: number, req: ExtendedRequest) {
    if (updateDto.processStatus == EExpenseProcessStatus.SAVED && expense.processStatus == EExpenseProcessStatus.APPROVED && !expense.errorMsg)
      throw new BadRequestException('Approved entries can not be revert!');
    if (updateDto.voucherType && updateDto.voucherTypeGUID && (!expense.voucherType || !expense.voucherTypeGUID)) {
      expense.voucherType = updateDto.voucherType;
      expense.voucherTypeGUID = updateDto.voucherTypeGUID;
    }

    if (updateDto.voucherNumberSerial && !expense.voucherNumberSerial) {
      expense.voucherNumberSerial = updateDto.voucherNumberSerial;
    }

    if (updateDto.gstRegistration && updateDto.gstRegistrationGUID && (!expense.gstRegistration || !expense.gstRegistrationGUID)) {
      expense.gstRegistration = updateDto.gstRegistration;
      expense.gstRegistrationGUID = updateDto.gstRegistrationGUID;
      expense.gstRegistrationNumber = updateDto.gstRegistrationNumber;
      expense.gstRegistrationPOS = updateDto.gstRegistrationPOS;
      expense.gstRegistrationState = updateDto.gstRegistrationState;
      expense.companyGstRegistrationType = updateDto.companyGstRegistrationType;
    }

    expense.processStatus = updateDto.processStatus;

    expense.expenseDetails.forEach(item => {
      this.mapCompanyGstLedger(item, companyMap);
    });

    await Promise.all([
      /** Create Expense Ledger Mapping */
      this.createExpenseLedgerMapper(expense, companyId, req),

      /** Create Expense Item Ledger Mapping */
      this.createExpenseItemLedgerMapper(expense, companyId, req),
    ]);
  }

  private mapCompanyGstLedger(value: ExpenseDetail, companyMap: CompanyGstLedgerMapping[]): ExpenseDetail {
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

  async convertExpenseApprovalToExpense(expenseApproval: ExpenseApproval, req: ExtendedRequest) {
    if (EInvoiceSource.OCR === expenseApproval.source) {
      /** Fetch Accomation OCR Job response */
      const accomationOcrJob = await this.accomationOcrJobRepository.findOne({
        where: { expenseApprovalFileUploadId: expenseApproval.expenseApprovalFileUploadId },
        relations: { accomationOcrJobResponse: true },
      });
      if (!accomationOcrJob.accomationOcrJobResponse?.processData) {
        throw new BadRequestException(responseMessage.notFoundMessage('Ocr Data'));
      }

      /** Parse OCR Data */
      const parsedData = accomationOcrJob.accomationOcrJobResponse.processData as IResponseData;

      /** Create expense and expense file upload info */
      const { savedExpenseFileInfo, savedExpenseInfo } = await this.saveExpenseFileUpload(
        expenseApproval.expenseApprovalFileUpload.fileName,
        { originalname: expenseApproval.expenseApprovalFileUpload.originalFileName } as Express.Multer.File,
        {
          fileType: expenseApproval.expenseApprovalFileUpload.fileType,
          pageType: expenseApproval.expenseApprovalFileUpload.pageType,
          invoiceType: expenseApproval.expenseApprovalFileUpload.invoiceType,
          pageCount: expenseApproval.expenseApprovalFileUpload.pageCount,
          fromPage: expenseApproval.expenseApprovalFileUpload.fromPage,
          toPage: expenseApproval.expenseApprovalFileUpload.toPage,
        } as CreateOcrFileUploadDTO,
        expenseApproval.company,
        req,
      );

      /** Process expense ocr data */
      await this.processInvoiceFromAccomationOcrJob(savedExpenseFileInfo.id, parsedData, false, req);

      /** Save expense approval id for reference */
      await this.expenseRepository.update({ id: savedExpenseInfo.id }, { expenseApprovalId: expenseApproval.id });
    } else {
      /** Add manual entry of expense */
      const newExpense = new Expense();
      newExpense.companyId = expenseApproval.companyId;
      newExpense.processStatus = EExpenseProcessStatus.SAVED;
      newExpense.createdBy = req.userDetails.userId;
      newExpense.source = EInvoiceSource.MANUAL;
      newExpense.srNo = await this.srNoSequenceService.getNextSrNo(expenseApproval.companyId, ESrNoSequenceType.EXPENSE);
      newExpense.createdByIp = CommonUtils.getIpFromReq(req);
      newExpense.partyName = expenseApproval.partyName;
      newExpense.invoiceDate = expenseApproval.invoiceDate;
      newExpense.grandTotal = expenseApproval.invoiceAmount;
      const savedExpenseInfo = await this.expenseRepository.save(newExpense);

      const newExpenseDetail = new ExpenseDetail();
      newExpenseDetail.expenseId = savedExpenseInfo.id;
      newExpenseDetail.amount = expenseApproval.invoiceAmount;
      newExpenseDetail.subTotal = expenseApproval.invoiceAmount;
      await this.expenseDetailsRepository.save(newExpenseDetail);

      await this.srNoSequenceService.updateSrNo(expenseApproval.companyId, ESrNoSequenceType.EXPENSE);
    }
  }
}

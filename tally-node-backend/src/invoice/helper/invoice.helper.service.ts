import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CityService } from 'src/city/city.service';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import { IGenerateEWayBillModel, InvoicePrintEInvoiceDto, InvoicePrintEWayBillDto } from 'src/e-way-bill/model/e-way-bill.model';
import moment from 'moment';
import { InvoiceEWayBill } from 'src/entities/invoiceEWayBill.entity';
import { EInvoice } from 'src/entities/eInvoice.entity';
import { IGenerateEInvoiceModel } from 'src/e-invoice/model/e-invoice.model';
import { LookupMasterDataConstant } from 'src/common/constants/lookup-master-data.constant';
import { UpdateInvoiceDto } from '../dto/update-invoice.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { Invoice } from 'src/entities/invoice.entity';
import { InvoiceItemDetail } from 'src/entities/invoiceItemDetail.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { InvoiceAddItemDetail } from 'src/entities/invoiceAddItemDetail.entity';
import { AuditLog } from 'src/entities/auditLog.entity';
import { EAuditType, EFileUploadModule, EGstType, EInvoiceModuleType, ESaleProcessStatus, ESaleType } from 'src/common/utilities/db.utils';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { LookupMasterData } from 'src/entities/lookupMasterData.entity';
import { DateUtil } from 'src/common/utilities/date.utils';
import { InvoiceTcsDetails } from 'src/entities/invoiceTcsDetails.entity';
import { CreateSaleAddItemDetailDto, CreateSaleDetailsDto, CreateSaleDto, CreateSaleGstDetailsDto, CreateSaleTcsDetailsDto } from 'src/sale/dto/create-sales.dto';
import { CreateInvoiceDto } from '../dto/create-invoice.dto';
import { CompanyConfigService } from 'src/company-config/company-config.service';
import { Files } from 'src/entities/file.entity';
import { S3Service } from 'src/common/service/s3.service';
import { UpdateManyInvoicesDto } from '../dto/update-many-invoices.dto';
import { bulkUpdateInvoiceDto } from '../dto/update-bulk-invoice.dto';
import { InvoiceSetup } from 'src/entities/invoice-setup.entity';
import { State } from 'src/entities/state.entity';
import { InvoiceBillNoSequence } from 'src/entities/invoiceBillNoSequence.entity';

@Injectable()
export class InvoiceHelperService {
  constructor(
    private dataSource: DataSource,
    private readonly auditLogService: AuditLogService,
    private readonly cityService: CityService,
    private readonly companyConfigService: CompanyConfigService,
    private readonly s3Service: S3Service,

    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,

    @InjectRepository(Files)
    private readonly filesRepository: Repository<Files>,

    @InjectRepository(LookupMasterData)
    private readonly lookupMasterDataRepository: Repository<LookupMasterData>,

    @InjectRepository(InvoiceSetup)
    private readonly invoiceSetupRepository: Repository<InvoiceSetup>,

    @InjectRepository(InvoiceBillNoSequence)
    private readonly invoiceBillNoSequenceRepository: Repository<InvoiceBillNoSequence>,
  ) {}

  /**
   * this method is a common function which will update existing invoice
   * it will call from invoice update api and accomation job hook when user upload file
   * @param companyId
   * @param id
   * @param updateInvoiceDto
   * @param req
   * @returns
   */
  async updateInvoice(companyId: number, id: number, updateInvoiceDto: UpdateInvoiceDto, req: ExtendedRequest) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    this.validateInvoicePayload(updateInvoiceDto);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { invoiceItemDetails, invoiceAddItemDetails, invoiceTcsDetails, ...updateData } = updateInvoiceDto;

      if (updateData.date) {
        updateData.date = moment(updateData.date).format('YYYY-MM-DD HH:mm:ss');
      }

      if (updateData.poDate) {
        updateData.poDate = moment(updateData.poDate).format('YYYY-MM-DD HH:mm:ss');
      }

      if (updateData.challanDate) {
        updateData.challanDate = moment(updateData.challanDate).format('YYYY-MM-DD HH:mm:ss');
      }

      if (updateData.transDocDate) {
        updateData.transDocDate = moment(updateData.transDocDate).format('YYYY-MM-DD HH:mm:ss');
      }
      // Fetch the existing invoice and related entities
      const invoice = await this.invoiceRepository.findOne({
        where: { id, companyId },
        relations: { invoiceItemDetails: true, invoiceAddItemDetails: true, invoiceTcsDetails: true, companyState: true, partyState: true, shipToState: true },
      });

      if (!invoice) {
        throw new NotFoundException(responseMessage.notFoundMessage('Invoice'));
      }

      // Store old data for audit logging
      const oldInvoice = Object.assign({}, invoice);

      // Update main invoice data
      Object.assign(invoice, updateData);
      invoice.updatedByIp = CommonUtils.getIpFromReq(req);
      invoice.updatedBy = req.userDetails.userId;

      /** Start Transaction */
      await queryRunner.startTransaction();

      if (!oldInvoice.billNo && updateData.billNo) {
        const billNoSequence = await this.invoiceBillNoSequenceRepository.findOne({
          where: {
            voucherTypeGUID: updateData.voucherTypeGUID,
            voucherNumberSerial: updateData.voucherNumberSerial,
            companyId: companyId,
          },
        });

        if (billNoSequence) {
          await queryRunner.manager.increment(
            InvoiceBillNoSequence,
            {
              voucherTypeGUID: updateData.voucherTypeGUID,
              voucherNumberSerial: updateData.voucherNumberSerial,
            },
            'lastBillNo',
            1,
          );
        } else {
          const newBillNoSequence = new InvoiceBillNoSequence();
          newBillNoSequence.voucherNumberSerial = updateData.voucherNumberSerial;
          newBillNoSequence.voucherTypeGUID = updateData.voucherTypeGUID;
          newBillNoSequence.lastBillNo = 1;
          newBillNoSequence.companyId = companyId;
          await queryRunner.manager.save(InvoiceBillNoSequence, newBillNoSequence);
        }
      }

      const updatedInvoice = await queryRunner.manager.save(Invoice, invoice);

      // Update related entities
      if (invoiceItemDetails) {
        updatedInvoice.invoiceItemDetails = await this.processInvoiceEntity(invoice.invoiceItemDetails, invoiceItemDetails, InvoiceItemDetail, updatedInvoice.id, queryRunner, req);
      }

      if (invoiceTcsDetails) {
        updatedInvoice.invoiceTcsDetails = await this.processInvoiceEntity(invoice.invoiceTcsDetails, invoiceTcsDetails, InvoiceTcsDetails, updatedInvoice.id, queryRunner, req);
      }

      if (invoiceAddItemDetails) {
        updatedInvoice.invoiceAddItemDetails = await this.processInvoiceEntity(
          invoice.invoiceAddItemDetails,
          invoiceAddItemDetails,
          InvoiceAddItemDetail,
          updatedInvoice.id,
          queryRunner,
          req,
        );
      }

      await queryRunner.commitTransaction();

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.UPDATE;
      newAuditLog.entityName = this.invoiceRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(updatedInvoice);
      newAuditLog.oldData = JSON.stringify(oldInvoice);
      this.auditLogService.createAuditLog(newAuditLog);

      return updatedInvoice;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error updating invoice:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async updateBulkInvoice(companyId: number, id: number, updateInvoiceDto: bulkUpdateInvoiceDto, req: ExtendedRequest) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { invoiceItemDetails, invoiceTcsDetails, ...updateData } = updateInvoiceDto;

      if (updateData.date) {
        updateData.date = moment(updateData.date).format('YYYY-MM-DD HH:mm:ss');
      }

      // Fetch the existing invoice and related entities
      const invoice = await this.invoiceRepository.findOne({
        where: { id, companyId },
        relations: { invoiceItemDetails: true, invoiceAddItemDetails: true, invoiceTcsDetails: true },
      });

      if (!invoice) {
        throw new NotFoundException(responseMessage.notFoundMessage('Invoice'));
      }

      // Store old data for audit logging
      const oldInvoice = Object.assign({}, invoice);

      // Update main invoice data
      Object.assign(invoice, updateData);
      invoice.updatedByIp = CommonUtils.getIpFromReq(req);
      invoice.updatedBy = req.userDetails.userId;
      if (updateData.companyStateId) {
        invoice.companyState = { id: updateData.companyStateId } as State;
      }
      if (updateData.partyStateId) {
        invoice.partyState = { id: updateData.partyStateId } as State;
      }
      if (updateData.shipToStateId) {
        invoice.shipToState = { id: updateData.shipToStateId } as State;
      }
      /** Start Transaction */
      await queryRunner.startTransaction();

      if (!oldInvoice.billNo && updateData.billNo) {
        const billNoSequence = await this.invoiceBillNoSequenceRepository.findOne({
          where: {
            voucherTypeGUID: updateData.voucherTypeGUID,
            voucherNumberSerial: updateData.voucherNumberSerial,
            companyId: companyId,
          },
        });

        if (billNoSequence) {
          await queryRunner.manager.increment(
            InvoiceBillNoSequence,
            {
              voucherTypeGUID: updateData.voucherTypeGUID,
              voucherNumberSerial: updateData.voucherNumberSerial,
            },
            'lastBillNo',
            1,
          );
        } else {
          const newBillNoSequence = new InvoiceBillNoSequence();
          newBillNoSequence.voucherNumberSerial = updateData.voucherNumberSerial;
          newBillNoSequence.voucherTypeGUID = updateData.voucherTypeGUID;
          newBillNoSequence.lastBillNo = 1;
          newBillNoSequence.companyId = companyId;
          await queryRunner.manager.save(InvoiceBillNoSequence, newBillNoSequence);
        }
      }

      const updatedInvoice = await queryRunner.manager.save(Invoice, invoice);

      // Update related entities
      if (invoiceItemDetails) {
        updatedInvoice.invoiceItemDetails = await this.processInvoiceEntity(invoice.invoiceItemDetails, invoiceItemDetails, InvoiceItemDetail, updatedInvoice.id, queryRunner, req);
      }

      if (invoiceTcsDetails) {
        const tcsDetails = [invoiceTcsDetails];
        updatedInvoice.invoiceTcsDetails = await this.processInvoiceEntity(invoice.invoiceTcsDetails, tcsDetails, InvoiceTcsDetails, updatedInvoice.id, queryRunner, req);
      }

      await queryRunner.commitTransaction();

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.UPDATE;
      newAuditLog.entityName = this.invoiceRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(updatedInvoice);
      newAuditLog.oldData = JSON.stringify(oldInvoice);
      this.auditLogService.createAuditLog(newAuditLog);

      return updatedInvoice;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error updating invoice:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * this method is a common helper function which will help to add/update/delete invoiceItem, additional items
   * @param existingEntities
   * @param newEntities
   * @param entityClass
   * @param invoiceId
   * @param queryRunner
   * @returns
   */
  async processInvoiceEntity(existingEntities: any[] = [], newEntities: any[] = [], entityClass: any, invoiceId: number, queryRunner: QueryRunner, req: ExtendedRequest) {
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
      const entitiesToInsert = toAdd.map(item => ({ ...item, invoiceId: invoiceId, createdByIp: userIpAddress }));
      latestEntities.push(...entitiesToInsert);
    }

    if (latestEntities.length) {
      latestEntities = await queryRunner.manager.save(entityClass, latestEntities);
    }

    return latestEntities;
  }

  // validateInvoiceMasterPayload(invoiceMasterDetailDto: InvoiceMasterDetailDto) {
  //   if (!isString(invoiceMasterDetailDto.billSeries)) throw new BadRequestException(responseMessage.requiredField('Bill Series'));
  //   if (!isString(invoiceMasterDetailDto.billNumber) || !invoiceMasterDetailDto.billNumber.trim()) {
  //     throw new BadRequestException(responseMessage.requiredField('Bill Number'));
  //   }

  //   if (!invoiceMasterDetailDto.invoiceNumber) throw new BadRequestException(responseMessage.requiredField('Invoice Number'));
  //   if (!invoiceMasterDetailDto.billDate) throw new BadRequestException(responseMessage.requiredField('Bill Date'));
  //   if (!invoiceMasterDetailDto.companyName) throw new BadRequestException(responseMessage.requiredField('Company Name'));
  //   if (!invoiceMasterDetailDto.companyAdd1) throw new BadRequestException(responseMessage.requiredField('Company Address'));
  //   if (!invoiceMasterDetailDto.companyGSTIN) throw new BadRequestException(responseMessage.requiredField('Company GSTIN'));
  //   if (!invoiceMasterDetailDto.companyPAN) throw new BadRequestException(responseMessage.requiredField('Company PAN'));
  //   if (!invoiceMasterDetailDto.companyState) throw new BadRequestException(responseMessage.requiredField('Company State'));
  //   if (!invoiceMasterDetailDto.partyName) throw new BadRequestException(responseMessage.requiredField('Party Name'));
  //   if (!invoiceMasterDetailDto.partyState) throw new BadRequestException(responseMessage.requiredField('Party State'));

  //   if (!invoiceMasterDetailDto.itemDetails.itemArray.length) throw new BadRequestException(responseMessage.requiredField('Minimum 1 Item'));
  // }

  async getEWayPrintPayload(eWayBillInfo: IGenerateEWayBillModel, invoiceInfo: Invoice, irnNo: string): Promise<{ data: InvoicePrintEWayBillDto[] }> {
    const [gstStates, masterData] = await Promise.all([
      this.cityService.findAllGstState(),
      this.lookupMasterDataRepository.find({
        where: {
          type: In([
            LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BILL_TRANSACTION_TYPE,
            LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.MODE_TYPE,
            LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.DOCUMENT_TYPE,
            LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUPPLY_TYPE,
            LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUB_TYPE,
          ]),
        },
      }),
    ]);

    const getDisplayName = (list: LookupMasterData[], value: string | number): string => list.find(e => e.actualValue == value)?.displayName ?? '';

    const fromGstStateName = gstStates.find(e => e.stateCode == eWayBillInfo.fromStateCode?.toString())?.name ?? '';
    const toGstStateName = gstStates.find(e => e.stateCode == eWayBillInfo.toStateCode?.toString().padStart(2, '0'))?.name ?? '';

    const typeMap = {
      transactionTypeData: [],
      modeData: [],
      documentTypeData: [],
      supplyTypeData: [],
      subTypeData: [],
    };

    for (const e of masterData) {
      switch (e.type) {
        case LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BILL_TRANSACTION_TYPE:
          typeMap.transactionTypeData.push(e);
          break;
        case LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.MODE_TYPE:
          typeMap.modeData.push(e);
          break;
        case LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.DOCUMENT_TYPE:
          typeMap.documentTypeData.push(e);
          break;
        case LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUPPLY_TYPE:
          typeMap.supplyTypeData.push(e);
          break;
        case LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUB_TYPE:
          typeMap.subTypeData.push(e);
          break;
      }
    }

    const qrCode = eWayBillInfo.ewbNo ? await CommonUtils.generateQRCode(`${eWayBillInfo.ewbNo.toString()}/${eWayBillInfo.fromGstin}/${eWayBillInfo.ewayBillDate}`) : '';
    const barCode = eWayBillInfo.ewbNo ? await CommonUtils.generateBarCode(eWayBillInfo.ewbNo.toString()) : '';

    const shipTo = invoiceInfo.isShipToEnabled
      ? {
          name: invoiceInfo.shipToName,
          gstin: invoiceInfo.shipToGSTIN,
          addr: CommonUtils.formateAddress(
            invoiceInfo.shipToAdd1,
            invoiceInfo.shipToAdd2,
            invoiceInfo.shipToCity,
            invoiceInfo.shipToState?.name,
            invoiceInfo.shipToPin?.toString(),
          ),
          stateName: invoiceInfo.shipToState?.name ?? '',
        }
      : {
          name: invoiceInfo.partyName,
          gstin: invoiceInfo.partyGSTIN,
          addr: CommonUtils.formateAddress(invoiceInfo.partyAdd1, invoiceInfo.partyAdd2, invoiceInfo.partyCity, invoiceInfo.partyState?.name, invoiceInfo.partyPin?.toString()),
          stateName: invoiceInfo.partyState.name ?? '',
        };

    const tPayload: InvoicePrintEWayBillDto = {
      ...eWayBillInfo,
      fromGstStateName,
      toGstStateName,
      fromAddr: CommonUtils.formateAddress(eWayBillInfo.fromAddr1, eWayBillInfo.fromAddr2, eWayBillInfo.fromPlace, fromGstStateName, eWayBillInfo.fromPincode?.toString()),
      toAddr: CommonUtils.formateAddress(eWayBillInfo.toAddr1, eWayBillInfo.toAddr2, eWayBillInfo.toPlace, toGstStateName, eWayBillInfo.toPincode?.toString()),
      invoiceNo: invoiceInfo.invoiceNo,
      invoiceDate: invoiceInfo.date,
      shipToTrdName: shipTo.name,
      shipToGstin: shipTo.gstin,
      shipToAddr: shipTo.addr,
      shipToGstStateName: shipTo.stateName,
      itemList: eWayBillInfo.itemList.map((e, i) => {
        const gstRate = (e.cgstRate || 0) + (e.sgstRate || 0) + (e.igstRate || 0);
        return {
          ...e,
          gst: gstRate,
          gstAmt: (e.taxableAmount * gstRate) / 100,
        };
      }),
      transactionTypeNm: getDisplayName(typeMap.transactionTypeData, eWayBillInfo.transactionType),
      VehiclListDetails: eWayBillInfo.VehiclListDetails?.map(e => ({
        ...e,
        transMode: getDisplayName(typeMap.modeData, e.transMode),
        transDocDate: moment(e.transDocDate, 'DD/MM/YYYY h:mm:ss A').format('L'),
      })),
      shipToCity: invoiceInfo.shipToCity,
      supplyTypeNm: getDisplayName(typeMap.supplyTypeData, eWayBillInfo.supplyType),
      documentTypeNm: getDisplayName(typeMap.documentTypeData, eWayBillInfo.docType),
      transDocNo: eWayBillInfo.VehiclListDetails?.[0]?.transDocNo ?? '',
      transDocDate: eWayBillInfo.VehiclListDetails?.[0]?.transDocDate ?? '',
      transModeNm: getDisplayName(typeMap.modeData, eWayBillInfo.VehiclListDetails?.[0]?.transMode),
      subTypeNm: getDisplayName(typeMap.subTypeData, eWayBillInfo.subSupplyType?.toString().trim() ?? ''),
      qrCode,
      barCode,
      irnNo,
    };

    const tPayloadArray: InvoicePrintEWayBillDto[] = [];
    const items = [...tPayload.itemList];
    for (let i = 0; i < items.length; i = i + 5) {
      const lastLength = i + 5 > items.length ? items.length : i + 5;
      tPayloadArray.push({ ...tPayload, itemList: [...tPayload.itemList].slice(i, lastLength) });
    }

    return { data: tPayloadArray };
  }

  async getInvoiceDownloadPayload(companyId: number, invoiceInfo: Invoice, eWayBillInfo: InvoiceEWayBill | undefined, eInvoiceInfo: EInvoice | undefined, isAccoTemp: boolean) {
    const companyAssets = await this.filesRepository.findOne({ where: { refId: companyId, moduleName: EFileUploadModule.COMPANY } });
    const companyConfig = await this.companyConfigService.getCompanyConfig(companyId);
    const invoiceSetup = await this.invoiceSetupRepository.findOne({
      where: { companyId: invoiceInfo.companyId },
    });

    const gstRateSummaries: { [key: number]: any } = {};

    const tPayload = {} as any;
    tPayload.companyName = invoiceInfo.companyName;
    tPayload.companyGSTIN = invoiceInfo.companyGSTIN;
    tPayload.companyEmail = invoiceInfo.companyEmail;
    tPayload.companyContactNo = invoiceInfo.companyContactNo?.toString();
    tPayload.companyAdd1 = invoiceInfo.companyAdd1;
    tPayload.companyAdd2 = invoiceInfo.companyAdd2;
    tPayload.companyCity = invoiceInfo.companyCity;
    tPayload.companyPAN = invoiceInfo.companyPAN;
    tPayload.companyState = invoiceInfo.companyState?.name;
    tPayload.companyAddress = CommonUtils.formateAddress(
      invoiceInfo.companyAdd1,
      invoiceInfo.companyAdd2,
      invoiceInfo.companyCity,
      invoiceInfo.companyState?.name,
      invoiceInfo.companyPin,
    );
    tPayload.partyName = invoiceInfo.partyName;
    tPayload.partyGSTIN = invoiceInfo.partyGSTIN;
    tPayload.partyAddress = CommonUtils.formateAddress(invoiceInfo.partyAdd1, invoiceInfo.partyAdd2, invoiceInfo.partyCity, invoiceInfo.partyState?.name, invoiceInfo.partyPin);
    tPayload.partyAdd1 = invoiceInfo.partyAdd1;
    tPayload.partyAdd2 = invoiceInfo.partyAdd2;
    tPayload.partyCity = invoiceInfo.partyCity;
    tPayload.partyEmail = invoiceInfo.partyEmail;
    tPayload.partyPAN = invoiceInfo.partyPAN;
    tPayload.partyState = (invoiceInfo.partyState as any)?.name;
    if (invoiceInfo.isShipToEnabled) {
      tPayload.shipToName = invoiceInfo.shipToName;
      tPayload.shipToGSTIN = invoiceInfo.shipToGSTIN;
      tPayload.shipToAddress = CommonUtils.formateAddress(
        invoiceInfo.shipToAdd1,
        invoiceInfo.shipToAdd2,
        invoiceInfo.shipToCity,
        (invoiceInfo.shipToState as any)?.name,
        invoiceInfo.shipToPin,
      );
      tPayload.shipToEmail = invoiceInfo.partyEmail;
      tPayload.shipToAdd1 = invoiceInfo.shipToAdd1;
      tPayload.shipToAdd2 = invoiceInfo.shipToAdd2;
      tPayload.shipToCity = invoiceInfo.shipToCity;
      tPayload.shipToPAN = invoiceInfo.shipToPAN;
      tPayload.shipToState = (invoiceInfo.shipToState as any)?.name;
    } else {
      tPayload.shipToName = tPayload.partyName;
      tPayload.shipToGSTIN = tPayload.partyGSTIN;
      tPayload.shipToAddress = tPayload.partyAddress;
      tPayload.shipToEmail = tPayload.partyEmail;
      tPayload.shipToAdd1 = invoiceInfo.partyAdd1;
      tPayload.shipToAdd2 = invoiceInfo.partyAdd2;
      tPayload.shipToCity = invoiceInfo.partyCity;
      tPayload.shipToPAN = invoiceInfo.partyPAN;
      tPayload.shipToState = (invoiceInfo.partyState as any)?.name;
    }
    tPayload.invoiceNumber = invoiceInfo.invoiceNo;
    tPayload.billDate = invoiceInfo.date ? moment(invoiceInfo.date, 'YYYY-MM-DD').format('DD-MM-YYYY') : null;
    tPayload.challanNo = invoiceInfo.challanNo;
    tPayload.challanDate = invoiceInfo.challanDate ? moment(invoiceInfo.challanDate, 'YYYY-MM-DD').format('DD-MM-YYYY') : null;
    tPayload.vehicleNo = invoiceInfo.vehicleNo;
    tPayload.poNo = invoiceInfo.poNo;
    tPayload.poDate = invoiceInfo.poDate ? moment(invoiceInfo.poDate, 'YYYY-MM-DD').format('DD-MM-YYYY') : null;
    tPayload.transporter = invoiceInfo.transName;
    tPayload.lrNo = invoiceInfo.lrNo;
    tPayload.eWayBillNo = eWayBillInfo?.ewayBillNo;
    tPayload.totalQty = 0;
    tPayload.totalTaxableAmt = 0;

    tPayload.items = invoiceInfo.invoiceItemDetails.map((e, index) => {
      tPayload.totalQty += +e.quantity;
      tPayload.totalTaxableAmt += +e.amount;
      tPayload.totalCGstAmount += +e.CGSTAmount;
      tPayload.totalSGstAmount += +e.SGSTAmount;
      tPayload.totalIGstAmount += +e.IGSTAmount;

      const totalGSTRate = (+e.CGSTRate || 0) + (+e.SGSTRate || 0) + (+e.IGSTRate || 0);

      if (!gstRateSummaries[totalGSTRate]) {
        gstRateSummaries[totalGSTRate] = {
          totalGst: totalGSTRate,
          cgstRate: +e.CGSTRate,
          totalCGST: +e.CGSTAmount,
          sgstRate: +e.SGSTRate,
          totalSGST: +e.SGSTAmount,
          igstRate: +e.IGSTRate,
          totalIGST: +e.IGSTAmount,
          totalTaxableAmt: +e.amount,
          totalCess: 0,
        };
      } else {
        gstRateSummaries[totalGSTRate].totalTaxableAmt += +e.amount;
        gstRateSummaries[totalGSTRate].totalCGST += +e.CGSTAmount;
        gstRateSummaries[totalGSTRate].totalSGST += +e.SGSTAmount;
        gstRateSummaries[totalGSTRate].totalIGST += +e.IGSTAmount;
        gstRateSummaries[totalGSTRate].totalCess += 0;
      }

      // After aggregation, calculate total tax amount for each rate
      let totalTaxAmount = 0;
      for (const k in gstRateSummaries) {
        const entry = gstRateSummaries[k];
        entry.totalTaxAmount = (+entry.totalCGST || 0) + (+entry.totalSGST || 0) + (+entry.totalIGST || 0) + (+entry.totalCess || 0);
        entry.slabTotal = (+entry.totalTaxableAmt || 0) + (+entry.totalTaxAmount || 0);

        totalTaxAmount += entry.totalTaxAmount;
      }
      tPayload.totalTaxAmount = totalTaxAmount;
      return {
        index: index + 1,
        itemName: e.itemName,
        itemDescription: e.description,
        qty: e.quantity,
        rate: e.rate,
        discount: e.discount,
        discountAmt: (e.discount / 100) * (e.quantity * e.rate),
        unit: e.stockItemUnit,
        amount: e.amount,
        gst: (+e.CGSTRate || 0) + (+e.SGSTRate || 0) + (+e.IGSTRate || 0),
        cgstAmount: e.CGSTAmount,
        sgstAmount: e.SGSTAmount,
        igstAmount: e.IGSTAmount,
        cgstRate: e.CGSTRate,
        sgstRate: e.SGSTRate,
        igstRate: e.IGSTRate,
        gstAmount: +e.CGSTAmount + +e.SGSTAmount + +e.IGSTAmount,
        netAmount: e.subTotal,
        hsnCode: e.hsnSacCode,
      };
    });
    let totalTCS = 0;
    if (invoiceInfo.invoiceTcsDetails && invoiceInfo.invoiceTcsDetails.length > 0) {
      totalTCS = invoiceInfo.invoiceTcsDetails.reduce((sum, tcs) => sum + (+tcs.amount || 0), 0);
    }
    tPayload.totalTCS = totalTCS;
    tPayload.totalAmount = (+tPayload.totalTaxableAmt || 0) + (+tPayload.totalTaxAmount || 0); // before TCS
    tPayload.billAmount = tPayload.totalAmount + (+tPayload.totalTCS || 0); // grand total including TCS
    tPayload.totalCGST = invoiceInfo.CGST;
    tPayload.totalSGST = invoiceInfo.SGST;
    tPayload.totalIGST = +invoiceInfo.IGST;
    tPayload.totalCessAmt = 0;
    tPayload.TCSRate = invoiceInfo.TCS;
    tPayload.roundOff = invoiceInfo.roundOfAmount;
    tPayload.totalQtyCess = 0;
    tPayload.totalGstAmount = tPayload.totalTaxAmount;
    tPayload.creditDays = invoiceInfo.creditDays;
    tPayload.totalAmountInWord = CommonUtils.convertNumberToWords(+invoiceInfo.grandTotal);
    tPayload.totalOfTotalAmount = invoiceInfo.grandTotal;
    tPayload.dueDate = invoiceInfo.date ? moment(DateUtil.addDayInDate(invoiceInfo.date, tPayload.creditDays), 'YYYY-MM-DD').format('DD-MM-YYYY') : null;
    tPayload.bankAcName = companyConfig?.acHolderName;
    tPayload.bankAcNo = companyConfig?.accountNo;
    tPayload.bankBranchName = companyConfig?.branchName;
    tPayload.bankIfsc = companyConfig?.branchIfsc;
    tPayload.bankName = companyConfig?.bankName;
    tPayload.qrCode = await CommonUtils.generateQRCode(eInvoiceInfo?.signedQRCode);
    // tPayload.invoiceWithoutSummaryTotal = tPayload.taxableAmount + invoiceInfo.itemDetails.totalCGST + invoiceInfo.itemDetails.totalSGST + invoiceInfo.itemDetails.totalIGST
    tPayload.gstRateSummaries = gstRateSummaries;
    let termsAndCondition = '';
    if (invoiceSetup && Array.isArray(invoiceSetup.series)) {
      const matchedSeries = invoiceSetup.series.find(s => s.voucherType === invoiceInfo.voucherType && s.voucherSeries === invoiceInfo.voucherNumberSerial);
      termsAndCondition = matchedSeries?.termsAndCondition || '';
    }
    tPayload.termAndCondition = termsAndCondition;

    tPayload.companyLogo = companyAssets?.filePath ? await this.s3Service.getFilePathFromUrl(companyAssets?.filePath, process.env.AWS_S3_BUCKET_NAME, 10000) : '';

    if (invoiceInfo.dispatchFrom) {
      tPayload.disPatchGst = invoiceInfo.dispatchFromGSTIN || '';
      tPayload.disPatchPan = invoiceInfo.dispatchFromGSTIN?.slice(2, 12) || '';
      tPayload.disPatchState = invoiceInfo.dispatchFromState || '';
    } else {
      tPayload.disPatchGst = invoiceInfo.companyGSTIN || '';
      tPayload.disPatchPan = invoiceInfo.companyPAN || '';
      tPayload.disPatchState = invoiceInfo.companyState?.name || '';
    }

    if (eInvoiceInfo) {
      tPayload.irn = eInvoiceInfo.irn;
      tPayload.ackDate = moment(eInvoiceInfo.ackDate).format('YYYY-MM-DD HH:mm:ss');
      tPayload.ackNo = eInvoiceInfo.ackNo;
    }
    const tPayloadArray = [];

    if (!isAccoTemp) {
      const items = [...tPayload.items];

      for (let i = 0; i < items.length; i += 10) {
        const lastLength = Math.min(i + 10, items.length);

        let batchTotalQty = 0;
        let batchTotalTaxableAmt = 0;
        let batchTotalCGstAmount = 0;
        let batchTotalSGstAmount = 0;
        let batchTotalIGstAmount = 0;

        const currentBatchItems = items.slice(i, lastLength);

        currentBatchItems.forEach(e => {
          batchTotalQty += +e.qty;
          batchTotalTaxableAmt += +e.amount;
          batchTotalCGstAmount += +e.cgstAmount;
          batchTotalSGstAmount += +e.sgstAmount;
          batchTotalIGstAmount += +e.igstAmount;
        });

        tPayloadArray.push({
          ...tPayload,
          items: currentBatchItems,
          batchTotalQty,
          batchTotalTaxableAmt,
          batchTotalCGstAmount,
          batchTotalSGstAmount,
          batchTotalIGstAmount,
        });
      }

      const lastPayload = tPayloadArray.at(-1);
      if (lastPayload.items.length < 10) {
        for (let i = lastPayload.items.length; i < 10; i++) {
          lastPayload.items.push({});
        }
      }
    } else {
      tPayloadArray.push({
        ...tPayload,
      });
    }

    return { data: tPayloadArray };
  }

  async getEInvoicePrintPayload(
    eInvoiceResData: IGenerateEInvoiceModel,
    signedQrCode: string,
    EwbNo: number,
    EwbDt: string,
    EwbValidTill: string,
  ): Promise<InvoicePrintEInvoiceDto> {
    const [gstStates, masterData] = await Promise.all([
      this.cityService.findAllGstState(),
      this.lookupMasterDataRepository.find({
        where: {
          type: In([
            LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BILL_TRANSACTION_TYPE,
            LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.MODE_TYPE,
            LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.DOCUMENT_TYPE,
            LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUPPLY_TYPE,
            LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUB_TYPE,
          ]),
        },
      }),
    ]);

    const transactionTypeData: LookupMasterData[] = [];
    const modeData: LookupMasterData[] = [];
    const documentTypeData: LookupMasterData[] = [];
    const supplyTypeData: LookupMasterData[] = [];
    const subTypeData: LookupMasterData[] = [];

    if (masterData.length) {
      masterData.map(e => {
        switch (e.type) {
          case LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BILL_TRANSACTION_TYPE:
            transactionTypeData.push(e);
            break;
          case LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.MODE_TYPE:
            modeData.push(e);
            break;
          case LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.DOCUMENT_TYPE:
            documentTypeData.push(e);
            break;
          case LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUPPLY_TYPE:
            supplyTypeData.push(e);
            break;
          case LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUB_TYPE:
            subTypeData.push(e);
            break;
        }
      });
    }

    const tPayload: InvoicePrintEInvoiceDto = {
      ...eInvoiceResData,
      docTypeName: documentTypeData.find(e => e.actualValue === eInvoiceResData.DocDtls?.Typ)?.displayName,
      sellerStateNm: '',
      buyerStateNm: '',
      dispatchStateNm: '',
      printDate: moment().format('DD-MM-YYYY HH:mm:ss'),
      qrCode: await CommonUtils.generateQRCode(signedQrCode),
      EwbNo,
      EwbDt,
      EwbValidTill,
      barCode: await CommonUtils.generateBarCode(eInvoiceResData.AckNo?.toString()),
      totalDiscount: eInvoiceResData.ItemList.reduce((prev, curr) => prev + curr.Discount, 0),
    };

    gstStates.forEach(e => {
      if (e.stateCode == tPayload.SellerDtls?.Stcd?.toString()) {
        tPayload.sellerStateNm = e.name;
      }
      if (e.stateCode == tPayload.BuyerDtls?.Stcd?.toString()) {
        tPayload.buyerStateNm = e.name;
      }
      if (e.stateCode == tPayload.DispDtls?.Stcd?.toString()) {
        tPayload.dispatchStateNm = e.name;
      }
    });

    return tPayload;
  }

  convertInvoiceToSale(invoiceInfo: Invoice): CreateSaleDto {
    const saleGstDetails: CreateSaleGstDetailsDto[] = [];
    const saleDetails: CreateSaleDetailsDto[] = [];
    if (invoiceInfo.invoiceItemDetails?.length) {
      invoiceInfo.invoiceItemDetails.forEach(item => {
        saleDetails.push({
          saleName: null,
          saleLedger: EInvoiceModuleType.WITHOUT_JOURNAL_ITEM ? item.itemName : null,
          saleLedgerGUID: EInvoiceModuleType.WITHOUT_JOURNAL_ITEM ? item.itemNameGUID : null,
          stockItemLedger: EInvoiceModuleType.WITH_ITEM ? item.itemName : null,
          stockItemLedgerGUID: EInvoiceModuleType.WITH_ITEM ? item.itemNameGUID : null,
          stockItemUnit: item.stockItemUnit,
          description: item.description,
          hsnSacCode: item.hsnSacCode,
          quantity: item.quantity,
          rate: item.rate,
          discount: item.discount,
          amount: item.amount,
          GSTRate: item.CGSTRate + item.SGSTRate + item.IGSTRate || 0,
          CGSTRate: item.CGSTRate,
          CGSTAmount: item.CGSTAmount,
          SGSTRate: item.SGSTRate,
          SGSTAmount: item.SGSTAmount,
          IGSTRate: item.IGSTRate,
          IGSTAmount: item.IGSTAmount,
          subTotal: item.subTotal,
          isRcmApplicable: false,
          taxabilityType: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TAXABILITY_TYPE_CD.TAXABLE,
        });
      });
    }

    const saleAddItemDetails: CreateSaleAddItemDetailDto[] = [];
    if (invoiceInfo.invoiceAddItemDetails?.length) {
      invoiceInfo.invoiceAddItemDetails.forEach(addItem => {
        saleAddItemDetails.push({
          taxableValue: addItem.taxableValue,
          additionalItemName: null,
          ledgerName: addItem.ledgerName,
          ledgerNameGUID: addItem.ledgerNameGUID,
          amount: addItem.amount,
          GSTRate: addItem.CGSTRate + addItem.SGSTRate + addItem.IGSTRate || 0,
          CGSTRate: addItem.CGSTRate,
          CGSTAmount: addItem.CGSTAmount,
          SGSTRate: addItem.SGSTRate,
          SGSTAmount: addItem.SGSTAmount,
          IGSTRate: addItem.IGSTRate,
          IGSTAmount: addItem.IGSTAmount,
          subTotal: addItem.subTotal,
        });
      });
    }

    const saleTcsDetails: CreateSaleTcsDetailsDto[] = [];
    if (invoiceInfo.invoiceTcsDetails?.length) {
      invoiceInfo.invoiceTcsDetails.forEach(tcs => {
        saleTcsDetails.push({
          ledger: tcs.ledger,
          ledgerGUID: null,
          assessableValue: tcs.assessableValue,
          rate: tcs.rate,
          amount: tcs.amount,
        });
      });
    }

    const createSaleDto: CreateSaleDto = {
      voucherType: invoiceInfo.voucherType,
      voucherTypeGUID: invoiceInfo.voucherTypeGUID,
      voucherDate: invoiceInfo.date,
      voucherNumber: invoiceInfo.invoiceNo,
      invoiceDate: invoiceInfo.date,
      invoiceNo: invoiceInfo.invoiceNo,
      saleLedger: null,
      saleLedgerGUID: null,
      gstRegistration: invoiceInfo.companyGstRegistration,
      gstRegistrationNumber: null,
      gstRegistrationPOS: null,
      gstRegistrationState: null,
      gstRegistrationGUID: invoiceInfo.companyGstRegistrationGUID,
      voucherNumberSerial: invoiceInfo.voucherNumberSerial,
      partyName: invoiceInfo.partyName,
      partyMailingAddress: invoiceInfo.partyName,
      partyAddressLine1: invoiceInfo.partyAdd1,
      partyAddressLine2: invoiceInfo.partyAdd2,
      partyAddressLine3: null,
      partyAddressLine4: null,
      partyAddressLine5: null,
      state: invoiceInfo.partyState?.name,
      partyPinCode: invoiceInfo.partyPin,
      partyCountry: null,
      partyGstRegistrationType: null,
      companyGstRegistrationType: null,
      partyGSTIN: invoiceInfo.partyGSTIN,
      partyGSTINFromOCR: null,
      partyLedger: null,
      partyLedgerGUID: null,
      costCenter: null,
      costCenterGUID: null,
      godown: null,
      godownGUID: null,
      saleType: invoiceInfo.invoiceType === EInvoiceModuleType.WITHOUT_JOURNAL_ITEM ? ESaleType.WITHOUT_ITEM : ESaleType.WITH_ITEM,
      isDuplicate: false,
      narration: invoiceInfo.remarks,
      baseTotal: invoiceInfo.baseTotal,
      subTotal: invoiceInfo.subTotal,
      CGST: invoiceInfo.CGST,
      SGST: invoiceInfo.SGST,
      IGST: invoiceInfo.IGST,
      itemBaseTotal: invoiceInfo.itemBaseTotal,
      itemSubTotal: invoiceInfo.itemSubTotal,
      itemCGST: invoiceInfo.itemCGST,
      itemSGST: invoiceInfo.SGST,
      itemIGST: invoiceInfo.itemIGST,
      addItemBaseTotal: invoiceInfo.addItemBaseTotal,
      addItemSubTotal: invoiceInfo.addItemSubTotal,
      addItemCGST: invoiceInfo.addItemCGST,
      addItemSGST: invoiceInfo.addItemSGST,
      addItemIGST: invoiceInfo.addItemIGST,
      gstSubTotal: 0,
      TCS: invoiceInfo.TCS,
      TDS: 0,
      roundOfLedger: null,
      roundOfLedgerGUID: null,
      roundOfAmount: invoiceInfo.roundOfAmount,
      isRoundOfCleared: false,
      grandTotal: invoiceInfo.grandTotal,
      processStatus: ESaleProcessStatus.CONVERTED_FROM_INVOICE,
      saleAddItemDetails,
      saleDetails,
      saleTdsDetails: [],
      saleTcsDetails,
      saleGstDetails,
      consigneeName: null,
      consigneeLedger: null,
      consigneeLedgerGUID: null,
      consigneeGSTIN: null,
      consigneeMailingAddress: null,
      consigneeAddressLine1: null,
      consigneeAddressLine2: null,
      consigneeAddressLine3: null,
      consigneeAddressLine4: null,
      consigneeAddressLine5: null,
      consigneeState: null,
      consigneeCountry: null,
    };
    return createSaleDto;
  }

  /**
   * this method is a helper method which will validate createInvoiceDto.
   * this method will call when user move expense into UnderReview(Push To Review Button in frontend) Status
   * @param createInvoiceDto
   */
  validateInvoicePayload(createInvoiceDto: CreateInvoiceDto) {
    createInvoiceDto.invoiceItemDetails.forEach((item, i) => {
      if (EInvoiceModuleType.WITH_ITEM === createInvoiceDto.invoiceType) {
        if (!item.quantity) throw new BadRequestException(responseMessage.requiredField(`item ${i + 1} quantity`));

        if (!item.rate) throw new BadRequestException(responseMessage.requiredField(`item ${i + 1} rate`));
      }
    });
  }

  calculateAndUpdateInvoice(invoice: Invoice, updateDto: UpdateManyInvoicesDto) {
    if (updateDto.voucherType && updateDto.voucherTypeGUID) {
      invoice.voucherType = updateDto.voucherType;
      invoice.voucherTypeGUID = updateDto.voucherTypeGUID;
    }
    if (updateDto.voucherNumberSerial) {
      invoice.voucherNumberSerial = updateDto.voucherNumberSerial;
    }

    if (updateDto.companyName) {
      invoice.companyName = updateDto.companyName;
    }

    if (updateDto.companyGstRegistration && updateDto.companyGstRegistrationGUID) {
      invoice.companyGstRegistration = updateDto.companyGstRegistration;
      invoice.companyGstRegistrationGUID = updateDto.companyGstRegistrationGUID;
      invoice.companyGSTIN = updateDto.companyGSTIN;
      invoice.companyContactNo = updateDto.companyContactNo;
      invoice.companyEmail = updateDto.companyEmail;
      invoice.companyPAN = updateDto.companyPAN;
      invoice.companyAdd1 = updateDto.companyAdd1;
      invoice.companyAdd2 = updateDto.companyAdd2;
      invoice.companyCity = updateDto.companyCity;
      invoice.companyPin = updateDto.companyPin;
    }

    if (updateDto.partyName) {
      invoice.partyName = updateDto.partyName;
      invoice.partyGSTIN = updateDto.partyGSTIN;
      invoice.partyContactNo = updateDto.partyContactNo;
      invoice.partyEmail = updateDto.partyEmail;
      invoice.partyPAN = updateDto.partyPAN;
      invoice.partyAdd1 = updateDto.partyAdd1;
      invoice.partyAdd2 = updateDto.partyAdd2;
      invoice.partyCity = updateDto.partyCity;
      invoice.partyPin = updateDto.partyPin;
    }

    if (updateDto.isShipToEnabled !== undefined) {
      invoice.isShipToEnabled = updateDto.isShipToEnabled;
      invoice.isShipToSameAsBillTo = updateDto.isShipToSameAsBillTo;
      invoice.shipToName = updateDto.shipToName;
      invoice.shipToGSTIN = updateDto.shipToGSTIN;
      invoice.shipToContactNo = updateDto.shipToContactNo;
      invoice.shipToEmail = updateDto.shipToEmail;
      invoice.shipToPAN = updateDto.shipToPAN;
      invoice.shipToAdd1 = updateDto.shipToAdd1;
      invoice.shipToAdd2 = updateDto.shipToAdd2;
      invoice.shipToCity = updateDto.shipToCity;
      invoice.shipToPin = updateDto.shipToPin;
    }

    if (updateDto.TCSRate !== undefined && invoice.invoiceTcsDetails) {
      invoice.invoiceTcsDetails.forEach(tcs => {
        tcs.rate = updateDto.TCSRate;
      });
    }

    if (updateDto.remarks !== undefined) {
      invoice.remarks = updateDto.remarks;
    }
    if (updateDto.companyStateId) invoice.companyState = { id: updateDto.companyStateId } as State;

    if (updateDto.partyStateId) invoice.partyState = { id: updateDto.partyStateId } as State;

    if (updateDto.shipToStateId) invoice.shipToState = { id: updateDto.shipToStateId } as State;
  }

  // this.runInvoiceCalculation(invoice);

  getGSTType(invoice: Invoice): EGstType | null {
    const stateId = invoice.companyGSTIN ? invoice.companyGSTIN.substring(0, 2) : null;
    const partyStateId = invoice.partyGSTIN ? invoice.partyGSTIN.substring(0, 2) : null;
    const isBothPartyRegistered = !!stateId && !!partyStateId;
    const isSameState = stateId === partyStateId;

    if (isBothPartyRegistered && isSameState) {
      return EGstType.S_CGST;
    } else if (isBothPartyRegistered && !isSameState) {
      return EGstType.IGST;
    } else {
      return null;
    }
  }
  runInvoiceCalculation(invoice: Invoice) {
    const gstType = this.getGSTType(invoice);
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

    invoice.invoiceItemDetails.forEach(item => {
      let amount = item.amount ?? 0;
      const gstRate = ((item.CGSTRate ?? 0) + (item.SGSTRate ?? 0) + (item.IGSTRate ?? 0)) / 2 || 0;
      const CGSTRate = gstRate ? gstRate / 2 : 0;
      const SGSTRate = gstRate ? gstRate / 2 : 0;
      const IGSTRate = gstRate ?? 0;

      if (item.quantity && item.rate) {
        amount = CommonUtils.toFixedNumber(item.quantity * item.rate * (1 - (item.discount ?? 0) / 100));
      }

      if (gstType === EGstType.S_CGST && gstRate) {
        item.CGSTRate = CommonUtils.toFixedNumber(CGSTRate) || 0;
        item.SGSTRate = CommonUtils.toFixedNumber(SGSTRate) || 0;
        item.IGSTRate = 0;
      }
      if (gstType === EGstType.IGST && gstRate) {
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
    Object.assign(invoice, itemTotals);
    invoice.baseTotal = itemTotals.itemBaseTotal;

    const tcsAssessableValue = (invoice?.baseTotal ?? 0) + (invoice.gstSubTotal ?? 0);

    let totalTCS = 0;
    invoice.invoiceTcsDetails?.forEach(tcs => {
      const tcsAmount = Math.round(CommonUtils.toFixedNumber(((tcsAssessableValue ?? 0) * (tcs?.rate ?? 0)) / 100));
      totalTCS += tcsAmount;
      tcs.amount = tcsAmount;
    });
    totalTCS = CommonUtils.toFixedNumber(totalTCS);
    invoice.TCS = totalTCS;

    const grandTotal = (invoice.itemBaseTotal ?? 0) + (invoice.CGST ?? 0) + (invoice.SGST ?? 0) + (invoice.IGST ?? 0) + (invoice.TCS ?? 0);
    const roundGrandTotal = CommonUtils.toFixedNumber(Math.round(grandTotal));
    const roundOfAmount = CommonUtils.toFixedNumber(roundGrandTotal - grandTotal);

    invoice.subTotal = CommonUtils.toFixedNumber(invoice.itemBaseTotal);
    invoice.roundOfAmount = roundOfAmount;
    invoice.grandTotal = roundGrandTotal;
  }

  async calculateAndUpdateManyInvoices(updateInvoiceDto: UpdateManyInvoicesDto) {
    const invoices = await this.invoiceRepository.find({
      where: { id: In(updateInvoiceDto.id), companyId: updateInvoiceDto.companyId },
      relations: { invoiceTcsDetails: true, company: true, partyState: true, shipToState: true, companyState: true },
    });

    invoices.forEach(invoice => {
      this.calculateAndUpdateInvoice(invoice, updateInvoiceDto);
    });

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.startTransaction();
      await queryRunner.manager.save(Invoice, invoices);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

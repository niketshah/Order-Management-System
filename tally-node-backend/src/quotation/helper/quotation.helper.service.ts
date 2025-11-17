import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { UpdateQuotationDto } from '../dto/update-quotation.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Quotation } from 'src/entities/quotation.entity';
import { DataSource, EntityTarget, ObjectLiteral, QueryRunner, Repository } from 'typeorm';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import moment from 'moment';
import { EAuditType, EInvoiceModuleType, EInvoiceType, EMasterDataType, EQuotationProcessStatus, EQuotationType } from 'src/common/utilities/db.utils';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { QuotationItemDetail } from 'src/entities/quotationItemDetail.entity';
import { QuotationAddItemDetail } from 'src/entities/quotationAddItemDetail.entity';
import { AuditLog } from 'src/entities/auditLog.entity';
import { CreateInvoiceAddItemDetailDto, CreateInvoiceDto, CreateInvoiceItemDetailsDto, CreateInvoiceTcsDetailsDto } from 'src/invoice/dto/create-invoice.dto';
import { QuotationSetupService } from 'src/quotation-setup/quotation-setup.service';
import { TallyMasterData } from 'src/entities/tallyMasterData.entity';
import { IVoucherTypeModel } from 'src/common/models/tally-master-data.model';
import { CommonService } from 'src/common/service/common.service';
import { QuotationSetupSeriesDto } from 'src/quotation-setup/dto/create-quotation-setup.dto';
import { CreateQuotationDto } from '../dto/create-quotations.dto';
import { State } from 'src/entities/state.entity';

@Injectable()
export class QuotationHelperService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly auditLogService: AuditLogService,
    private readonly quotationSetupService: QuotationSetupService,
    private readonly commonService: CommonService,

    @InjectRepository(Quotation)
    private readonly quotationRepository: Repository<Quotation>,

    @InjectRepository(TallyMasterData)
    private readonly tallyMasterDataRepository: Repository<TallyMasterData>,

    @InjectRepository(State)
    private readonly stateRepository: Repository<State>,
  ) {}

  async updateQuotation(companyId: number, id: number, updateQuotationDto: UpdateQuotationDto, req: any) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    this.validateQuotationPayload(updateQuotationDto);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { quotationItemDetails, quotationAddItemDetails, ...updateData } = updateQuotationDto;

      if (updateData.quotationDate) {
        updateData.quotationDate = moment(updateData.quotationDate).format('YYYY-MM-DD HH:mm:ss');
      }
      if (updateData.validUpto) {
        updateData.validUpto = moment(updateData.validUpto).format('YYYY-MM-DD HH:mm:ss');
      }

      const quotation = await this.quotationRepository.findOne({
        where: { id, companyId },
      });

      if (!quotation) {
        throw new NotFoundException(responseMessage.notFoundForGiven('Quotation', 'ID'));
      }

      const oldQuotation = Object.assign({}, quotation);

      Object.assign(quotation, updateData);
      delete quotation.id;
      quotation.version = quotation.version + 1;
      quotation.processStatus = updateData.processStatus ? updateData.processStatus : EQuotationProcessStatus.SAVED;
      quotation.updatedByIp = CommonUtils.getIpFromReq(req);
      quotation.updatedBy = req.userDetails.userId;

      await queryRunner.startTransaction();

      await queryRunner.manager.update(Quotation, { id }, { isLatest: false, originalQuotationId: quotation.originalQuotationId });

      const updatedQuotation = await queryRunner.manager.save(Quotation, quotation);

      if (quotationItemDetails) {
        updatedQuotation.quotationItemDetails = await this.processQuotationEntity([], quotationItemDetails, QuotationItemDetail, updatedQuotation.id, queryRunner, req);
      }

      if (quotationAddItemDetails) {
        updatedQuotation.quotationAddItemDetails = await this.processQuotationEntity([], quotationAddItemDetails, QuotationAddItemDetail, updatedQuotation.id, queryRunner, req);
      }

      await queryRunner.commitTransaction();

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.UPDATE;
      newAuditLog.entityName = this.quotationRepository.metadata.tableName;
      newAuditLog.p_key = updatedQuotation.id;
      newAuditLog.newData = JSON.stringify(updatedQuotation);
      newAuditLog.oldData = JSON.stringify(oldQuotation);
      this.auditLogService.createAuditLog(newAuditLog);

      return updatedQuotation;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error updating quotation:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async processQuotationEntity(existingEntities = [], newEntities = [], entityClass: EntityTarget<ObjectLiteral>, quotationId: number, queryRunner: QueryRunner, req: any) {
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
        id: undefined,
        quotationId: quotationId,
        createdByIp: userIpAddress,
      }));
      latestEntities.push(...entitiesToInsert);
    }

    if (latestEntities.length) {
      latestEntities = await queryRunner.manager.save(entityClass, latestEntities);
    }

    return latestEntities;
  }

  async convertQuotationToInvoice(quotationInfo: Quotation): Promise<CreateInvoiceDto> {
    const tallyMasterData = await this.tallyMasterDataRepository.findOne({
      where: {
        type: EMasterDataType.VOUCHER_TYPE,
        companyId: quotationInfo.companyId,
      },
      select: {
        filePath: true,
      },
    });

    if (!tallyMasterData) {
      throw new BadRequestException(responseMessage.syncDataMsg('converting quotation into sale'));
    }

    const voucherTypeList: IVoucherTypeModel[] = await this.commonService.findZipJsonFromS3(tallyMasterData.filePath, process.env.AWS_MASTER_DATA_BUCKET);
    const saleVoucherTypeList = voucherTypeList.filter(e => e.parent?.toLowerCase() === 'sales');

    if (!saleVoucherTypeList.length) {
      throw new BadRequestException(responseMessage.syncDataMsg('converting quotation into sale'));
    }

    let quotationSeriesInfo: QuotationSetupSeriesDto | null = null;

    if (quotationInfo.seriesName) {
      const quotationSetupInfo = await this.quotationSetupService.getQuotationSetup(quotationInfo.companyId);
      if (quotationSetupInfo?.series?.length) {
        quotationSeriesInfo = quotationSetupInfo.series.find(e => e.seriesName === quotationInfo.seriesName);
      }
    }

    const invoiceItemDetails: CreateInvoiceItemDetailsDto[] = [];
    if (quotationInfo.quotationItemDetails?.length) {
      quotationInfo.quotationItemDetails.forEach(item => {
        invoiceItemDetails.push({
          itemName: item.itemName,
          itemNameGUID: item.itemNameGUID,
          description: item.description,
          stockItemUnit: item.stockItemUnit,
          hsnSacCode: item.hsnSacCode,
          quantity: item.quantity,
          rate: item.rate,
          discount: item.discount,
          amount: item.amount,
          CGSTRate: item.CGSTRate,
          CGSTAmount: item.CGSTAmount,
          SGSTRate: item.SGSTRate,
          SGSTAmount: item.SGSTAmount,
          IGSTRate: item.IGSTRate,
          IGSTAmount: item.IGSTAmount,
          subTotal: item.subTotal,
        });
      });
    }

    const invoiceAddItemDetailDto: CreateInvoiceAddItemDetailDto[] = [];
    if (quotationInfo.quotationAddItemDetails?.length) {
      quotationInfo.quotationAddItemDetails.forEach(addItem => {
        invoiceAddItemDetailDto.push({
          taxableValue: addItem.taxableValue,
          ledgerName: addItem.additionalItemName,
          ledgerNameGUID: addItem.additionalItemNameGUID,
          amount: addItem.amount,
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

    const stateData = await this.stateRepository.find();
    const companyGstNumber = quotationSeriesInfo?.companyGSTIN || quotationInfo?.company?.gstNumber || '';
    const companyGstState = stateData.find(x => x.stateCode === companyGstNumber?.slice(0, 2));
    const partyGstNumber = quotationInfo?.partyGSTIN || '';
    const partyGstState = stateData.find(x => x.stateCode === partyGstNumber?.slice(0, 2));

    const invoiceTcsDetailsDto: CreateInvoiceTcsDetailsDto[] = [];
    const createInvoiceDto: CreateInvoiceDto = {
      voucherType: saleVoucherTypeList[0].purchaseVoucherType,
      voucherTypeGUID: saleVoucherTypeList[0].guid,
      voucherNumberSerial: saleVoucherTypeList[0].voucherNumberSeries?.[0]?.name,
      date: quotationInfo.quotationDate,
      billNo: quotationInfo.quotationNoDigit,
      invoiceNo: quotationInfo.quotationNo,
      companyName: quotationInfo.company?.businessName,
      companyGstRegistration: quotationInfo.gstRegistration || '',
      companyGstRegistrationGUID: quotationInfo.gstRegistrationGUID || '',
      companyGSTIN: quotationSeriesInfo?.companyGSTIN || quotationInfo.company?.gstNumber || '',
      companyContactNo: quotationSeriesInfo?.phoneNo || '',
      companyEmail: quotationSeriesInfo?.email || '',
      companyPAN: (quotationSeriesInfo?.companyGSTIN || quotationInfo.company?.gstNumber)?.slice(2, 12) || quotationInfo.company.panNumber || '',
      companyStateId: companyGstState?.id || quotationInfo.company?.cityId?.state?.id,
      companyAdd1: quotationSeriesInfo?.address1 || '',
      companyAdd2:
        quotationSeriesInfo?.address2 && quotationSeriesInfo?.address3
          ? `${quotationSeriesInfo?.address2}, ${quotationSeriesInfo?.address3}`
          : quotationSeriesInfo?.address2 || quotationSeriesInfo?.address3 || '',
      companyCity: quotationSeriesInfo?.address4 || '',
      companyPin: quotationSeriesInfo?.pinCode?.toString() ?? null,
      partyName: quotationInfo.partyName,
      partyGSTIN: quotationInfo.partyGSTIN || '',
      partyContactNo: quotationInfo.partyPhone || '',
      partyEmail: quotationInfo.partyEmail || '',
      partyPAN: quotationInfo.partyGSTIN?.slice(2, 12),
      partyStateId: partyGstState?.id || null,
      partyAdd1: quotationInfo.partyAddress || '',
      partyAdd2: '',
      partyCity: '',
      partyPin: null,
      isShipToEnabled: false,
      isShipToSameAsBillTo: false,
      shipToName: null,
      shipToGSTIN: null,
      shipToContactNo: null,
      shipToEmail: null,
      shipToPAN: null,
      shipToStateId: null,
      shipToAdd1: null,
      shipToAdd2: null,
      shipToCity: null,
      shipToPin: null,
      poNo: null,
      poDate: null,
      challanNo: null,
      challanDate: null,
      vehicleNo: null,
      creditDays: null,
      transName: null,
      lrNo: null,
      remarks: null,
      errorMsg: null,
      baseTotal: quotationInfo.baseTotal,
      subTotal: quotationInfo.subTotal,
      CGST: quotationInfo.CGST,
      SGST: quotationInfo.SGST,
      IGST: quotationInfo.IGST,
      itemBaseTotal: quotationInfo.itemBaseTotal,
      itemSubTotal: quotationInfo.itemSubTotal,
      itemCGST: quotationInfo.itemCGST,
      itemSGST: quotationInfo.itemSGST,
      itemIGST: quotationInfo.itemIGST,
      addItemBaseTotal: quotationInfo.addItemBaseTotal,
      addItemSubTotal: quotationInfo.addItemSubTotal,
      addItemCGST: quotationInfo.addItemCGST,
      addItemSGST: quotationInfo.addItemSGST,
      addItemIGST: quotationInfo.addItemIGST,
      roundOfAmount: quotationInfo.roundOfAmount,
      grandTotal: quotationInfo.grandTotal,
      supplyType: null,
      subType: null,
      docType: null,
      transactionType: null,
      dispatchFrom: null,
      dispatchFromGUID: null,
      dispatchFromGSTIN: null,
      dispatchFromAdd1: null,
      dispatchFromAdd2: null,
      dispatchFromAdd3: null,
      dispatchFromAdd4: null,
      dispatchFromAdd5: null,
      dispatchFromPin: null,
      dispatchFromState: null,
      transporterId: null,
      distance: null,
      mode: null,
      vehicleType: null,
      transDocNo: null,
      transDocDate: null,
      invoiceType: quotationInfo.quotationType === EQuotationType.WITHOUT_JOURNAL_ITEM ? EInvoiceModuleType.WITHOUT_JOURNAL_ITEM : EInvoiceModuleType.WITH_ITEM,
      invoiceItemDetails: invoiceItemDetails,
      invoiceAddItemDetails: invoiceAddItemDetailDto,
      invoiceTcsDetails: invoiceTcsDetailsDto,
    };
    return createInvoiceDto;
  }

  replaceQuotationSeriesPlaceholder(str: string): string | undefined {
    return str
      ?.replaceAll('${MM}', moment().format('MM'))
      .replaceAll('${YY}', moment().format('YY'))
      .replaceAll('${YYYY}', moment().format('YYYY'))
      .replaceAll('${NY}', moment().add(1, 'year').format('YY'))
      .replaceAll('${NYYY}', moment().add(1, 'year').format('YYYY'));
  }

  /**
   * this method is a helper method which will validate createQuotationDto.
   * this method will call when user move expense into UnderReview(Push To Review Button in frontend) Status
   * @param createQuotationDto
   */
  validateQuotationPayload(createQuotationDto: CreateQuotationDto) {
    createQuotationDto.quotationItemDetails.forEach((item, i) => {
      if (EQuotationType.WITH_ITEM === createQuotationDto.quotationType) {
        if (!item.quantity) throw new BadRequestException(responseMessage.requiredField(`item ${i + 1} quantity`));
        if (!item.rate) throw new BadRequestException(responseMessage.requiredField(`item ${i + 1} rate`));
      }
    });
  }
}

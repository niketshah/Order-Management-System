import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { InjectRepository } from '@nestjs/typeorm';
import { Invoice } from 'src/entities/invoice.entity';
import { DataSource, In, Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
import { InvoiceHelperService } from './helper/invoice.helper.service';
import moment from 'moment';
import { InvoiceBillNoSequence } from 'src/entities/invoiceBillNoSequence.entity';
import { InvoiceEWayBill } from 'src/entities/invoiceEWayBill.entity';
import { EInvoice } from 'src/entities/eInvoice.entity';
import { DeleteInvoiceDto } from './dto/delete-invoice.dto';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { InvoiceItemDetail } from 'src/entities/invoiceItemDetail.entity';
import { AuditLog } from 'src/entities/auditLog.entity';
import { EAuditType, EEventType, EInvoiceSource } from 'src/common/utilities/db.utils';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { InvoiceAddItemDetail } from 'src/entities/invoiceAddItemDetail.entity';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { GetAllInvoiceDto } from './dto/get-all-invoice.dto';
import { InvoiceTcsDetails } from 'src/entities/invoiceTcsDetails.entity';
import { GetBillNoSequenceInvoiceDto } from './dto/get-bill-no-sequence.dto';
import { SaleService } from 'src/sale/sale.service';
import { SQSUtils } from 'src/common/utilities/sqs.utils';
import { GetAllBulkInvoicesDto } from './dto/get-all-bulk-invoices.dto';
import { bulkUpdateInvoiceDto } from './dto/update-bulk-invoice.dto';
import { UpdateManyInvoicesDto } from './dto/update-many-invoices.dto';

@Injectable()
export class InvoiceService {
  constructor(
    private dataSource: DataSource,
    private readonly invoiceHelperService: InvoiceHelperService,
    private readonly auditLogService: AuditLogService,
    private readonly saleService: SaleService,

    @InjectRepository(EInvoice)
    private readonly eInvoiceRepository: Repository<EInvoice>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,

    @InjectRepository(InvoiceEWayBill)
    private readonly invoiceEWayBillRepository: Repository<InvoiceEWayBill>,

    @InjectRepository(InvoiceBillNoSequence)
    private readonly invoiceBillNoSequenceRepository: Repository<InvoiceBillNoSequence>,
  ) {}

  async create(companyId: number, createInvoiceDto: CreateInvoiceDto, req: ExtendedRequest, isCreatedFromQuotation: boolean = false) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    const { invoiceItemDetails, invoiceAddItemDetails, invoiceTcsDetails, ...invoiceData } = createInvoiceDto; // Extract expenseProducts from DTO

    this.invoiceHelperService.validateInvoicePayload(createInvoiceDto);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.startTransaction();

      const billNoSequence = await this.invoiceBillNoSequenceRepository.findOne({
        where: {
          voucherTypeGUID: invoiceData.voucherTypeGUID,
          voucherNumberSerial: invoiceData.voucherNumberSerial,
          companyId: companyId,
        },
      });
      if (billNoSequence && billNoSequence.lastBillNo + 1 !== invoiceData.billNo) {
        throw new BadRequestException(responseMessage.invalidField(`billNo (expected : ${billNoSequence.lastBillNo + 1})`));
      }
      // Save Invoice
      const newInvoice = new Invoice();
      Object.assign(newInvoice, invoiceData);
      /** Mark duplicate invoice if it is duplicate */
      newInvoice.companyId = companyId;
      newInvoice.createdBy = req.userDetails.userId;
      newInvoice.createdByIp = CommonUtils.getIpFromReq(req);

      const savedInvoice = await queryRunner.manager.save(Invoice, newInvoice);

      // Batch Insert InvoiceItemDetail
      if (invoiceItemDetails?.length > 0) {
        const expenseDetailToInsert = invoiceItemDetails.map(item => {
          const newExpenseDetail = new InvoiceItemDetail();
          Object.assign(newExpenseDetail, item);
          newExpenseDetail.invoiceId = savedInvoice.id;
          newExpenseDetail.createdByIp = CommonUtils.getIpFromReq(req);
          return newExpenseDetail;
        });
        await queryRunner.manager.save(InvoiceItemDetail, expenseDetailToInsert);
      }

      // Batch Insert InvoiceAddItemDetail
      if (invoiceAddItemDetails?.length > 0) {
        const expenseAddItemDetailsToInsert = invoiceAddItemDetails.map(item => {
          const newExpenseAddItemDetail = new InvoiceAddItemDetail();
          Object.assign(newExpenseAddItemDetail, item);
          newExpenseAddItemDetail.invoiceId = savedInvoice.id;
          newExpenseAddItemDetail.createdByIp = CommonUtils.getIpFromReq(req);
          return newExpenseAddItemDetail;
        });
        await queryRunner.manager.save(InvoiceAddItemDetail, expenseAddItemDetailsToInsert);
      }

      // Batch Insert invoiceTcsDetails
      if (invoiceTcsDetails.length > 0) {
        const saleTcsDetailsToInsert = invoiceTcsDetails.map(item => {
          const newInvoiceTcsDetails = new InvoiceTcsDetails();
          Object.assign(newInvoiceTcsDetails, item);
          newInvoiceTcsDetails.invoiceId = savedInvoice.id;
          return newInvoiceTcsDetails;
        });
        await queryRunner.manager.save(InvoiceTcsDetails, saleTcsDetailsToInsert);
      }

      if (billNoSequence) {
        await queryRunner.manager.increment(
          InvoiceBillNoSequence,
          {
            voucherTypeGUID: invoiceData.voucherTypeGUID,
            voucherNumberSerial: invoiceData.voucherNumberSerial,
          },
          'lastBillNo',
          1,
        );
      } else {
        const newBillNoSequence = new InvoiceBillNoSequence();
        newBillNoSequence.voucherNumberSerial = invoiceData.voucherNumberSerial;
        newBillNoSequence.voucherTypeGUID = invoiceData.voucherTypeGUID;
        newBillNoSequence.lastBillNo = 1;
        newBillNoSequence.companyId = companyId;
        await queryRunner.manager.save(InvoiceBillNoSequence, newBillNoSequence);
      }

      await queryRunner.commitTransaction();

      SQSUtils.createEvent({
        eventType: isCreatedFromQuotation ? EEventType.CONVERTED : EEventType.ADDED,
        refId: savedInvoice.id,
        refName: this.invoiceRepository.metadata.tableName,
        userId: req.userDetails.userId,
        userName: req.userDetails.userDisplayName,
        companyId: companyId,
      });

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.CREATE;
      newAuditLog.entityName = this.invoiceRepository.metadata.tableName;
      newAuditLog.p_key = savedInvoice.id;
      newAuditLog.newData = JSON.stringify({ ...savedInvoice });
      this.auditLogService.createAuditLog(newAuditLog);

      return { ...savedInvoice };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async update(companyId: number, id: number, updateInvoiceDto: UpdateInvoiceDto, req: ExtendedRequest): Promise<Invoice> {
    /** Update invoice info */
    const updatedExpenseInfo = await this.invoiceHelperService.updateInvoice(companyId, id, updateInvoiceDto, req);
    SQSUtils.createEvent({
      eventType: EEventType.UPDATED,
      refId: updatedExpenseInfo.id,
      refName: this.invoiceRepository.metadata.tableName,
      userId: req.userDetails.userId,
      userName: req.userDetails.userDisplayName,
      companyId: companyId,
    });
    return updatedExpenseInfo;
  }

  async bulkInvoiceUpdate(companyId: number, id: number, updateInvoiceDto: bulkUpdateInvoiceDto, req: ExtendedRequest): Promise<Invoice> {
    /** Update invoice info */
    const updatedExpenseInfo = await this.invoiceHelperService.updateBulkInvoice(companyId, id, updateInvoiceDto, req);
    return updatedExpenseInfo;
  }

  async findAllInvoice(getAllInvoiceDto: GetAllInvoiceDto, req: ExtendedRequest) {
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
        sortBy,
        sortOrder,
      } = getAllInvoiceDto;

      const queryBuilder = this.invoiceRepository
        .createQueryBuilder('invoice')
        .where('invoice.companyId = :companyId', { companyId: companyId })
        .andWhere('invoice.source = :source', { source: EInvoiceSource.MANUAL })
        .leftJoin('invoice.invoiceEWayBill', 'invoiceEWayBill', 'invoiceEWayBill.isCanceled = false and invoiceEWayBill.invoiceId = invoice.id')
        .leftJoin('invoice.eInvoice', 'eInvoice', 'eInvoice.isCanceled = false and eInvoice.invoiceId = invoice.id')
        .leftJoinAndSelect('invoice.createdByUser', 'createdByUser') // Keep the left join with user
        .select([
          'invoice.id',
          'invoice.status',
          'invoice.date',
          'invoice.invoiceNo',
          'invoice.partyName',
          'invoice.baseTotal',
          'invoice.subTotal',
          'invoice.CGST',
          'invoice.SGST',
          'invoice.IGST',
          'invoice.TCS',
          'invoice.grandTotal',
          'createdByUser.displayName',
          'invoice.createdAt',
          'invoice.updatedAt',
          'invoice.errorMsg',
          'invoiceEWayBill',
          'eInvoice',
          'invoice.saleId',
        ]);

      // Add search filters
      if (searchInvoiceNumber) {
        queryBuilder.andWhere('invoice.invoiceNo LIKE :invoiceNo', { invoiceNo: `%${searchInvoiceNumber}%` });
      }
      if (searchInvoiceFromDate || searchInvoiceToDate) {
        const fromDate1 = searchInvoiceFromDate ? moment(searchInvoiceFromDate).format('YYYY-MM-DD') : null;
        const toDate1 = searchInvoiceToDate ? moment(searchInvoiceToDate).format('YYYY-MM-DD') : null;
        if (fromDate1 && toDate1) {
          queryBuilder.andWhere('invoice.date BETWEEN :fromDate AND :toDate', { fromDate: fromDate1, toDate: toDate1 });
        } else if (fromDate1) {
          queryBuilder.andWhere('invoice.date >= :fromDate', { fromDate: fromDate1 });
        } else if (toDate1) {
          queryBuilder.andWhere('invoice.date <= :toDate', { toDate: toDate1 });
        }
      }
      if (searchPartyName) {
        queryBuilder.andWhere('invoice.partyName LIKE :partyName', { partyName: `%${searchPartyName}%` });
      }

      if (searchFromBaseTotal && searchToBaseTotal) {
        queryBuilder.andWhere('invoice.baseTotal BETWEEN :fromBaseTotal AND :toBaseTotal', { fromBaseTotal: +searchFromBaseTotal, toBaseTotal: +searchToBaseTotal });
      }
      if (searchFromSubTotal && searchToSubTotal) {
        queryBuilder.andWhere('invoice.subTotal BETWEEN :fromSubTotal AND :toSubTotal', { fromSubTotal: +searchFromSubTotal, toSubTotal: +searchToSubTotal });
      }

      const sortableColumns = ['date', 'invoiceNo', 'total', 'partyName', 'baseTotal', 'subTotal', 'CGST', 'SGST', 'IGST', 'grandTotal', 'createdAt'];
      if (sortableColumns.includes(sortBy)) {
        queryBuilder.orderBy(`invoice.${sortBy}`, sortOrder);
      } else {
        // Default sorting if column is not recognized
        queryBuilder.orderBy('invoice.updatedAt', 'DESC');
      }

      // Pagination
      if (page && limit) {
        queryBuilder.skip((+page - 1) * +limit).take(+limit);
      }

      const [data, totalCount] = await queryBuilder.getManyAndCount();

      const response: any[] = data.map(e => {
        return {
          ...e,
          eWayBillId: e.invoiceEWayBill?.[0]?.id,
          eWayBillNo: e.invoiceEWayBill?.[0]?.ewayBillNo,
          invoiceEWayBill: undefined,
          eInvoiceId: e.eInvoice?.[0]?.id || null,
          ackNo: e.eInvoice?.[0]?.ackNo || null,
          ackDate: e.eInvoice?.[0]?.ackDate || null,
          irn: e.eInvoice?.[0]?.irn || null,
          eInvoice: undefined,
        };
      });

      return { data: response, totalCount };
    } catch (error) {
      throw error;
    }
  }
  async findAllBulkInvoice(getAllInvoicesDto: GetAllBulkInvoicesDto) {
    try {
      const {
        companyId,
        fileId,
        page,
        limit,
        searchInvoiceNumber,
        searchPartyName,
        sortBy,
        sortOrder,
        search,
        searchFromBaseTotal,
        searchFromSubTotal,
        searchInvoiceFromDate,
        searchInvoiceToDate,
        searchToBaseTotal,
        searchToSubTotal,
      } = getAllInvoicesDto;

      const queryBuilder = this.invoiceRepository
        .createQueryBuilder('invoice')
        .where('invoice.companyId = :companyId', { companyId: companyId })
        .andWhere('invoice.source = :source', { source: EInvoiceSource.BULK })
        .andWhere('invoice.bulkFileId = :file', { file: fileId })
        .leftJoinAndSelect('invoice.invoiceItemDetails', 'invoiceItemDetails')
        .leftJoinAndSelect('invoice.invoiceTcsDetails', 'invoiceTcsDetails')
        .leftJoinAndSelect('invoice.companyState', 'companyState')
        .leftJoinAndSelect('invoice.partyState', 'partyState')
        .leftJoinAndSelect('invoice.shipToState', 'shipToState')
        .select();
      if (searchInvoiceNumber) {
        queryBuilder.andWhere('invoice.invoiceNo LIKE :invoiceNo', { invoiceNo: `%${searchInvoiceNumber}%` });
      }
      if (searchInvoiceFromDate || searchInvoiceToDate) {
        const fromDate1 = searchInvoiceFromDate ? moment(searchInvoiceFromDate).format('YYYY-MM-DD') : null;
        const toDate1 = searchInvoiceToDate ? moment(searchInvoiceToDate).format('YYYY-MM-DD') : null;
        if (fromDate1 && toDate1) {
          queryBuilder.andWhere('invoice.date BETWEEN :fromDate AND :toDate', { fromDate: fromDate1, toDate: toDate1 });
        } else if (fromDate1) {
          queryBuilder.andWhere('invoice.date >= :fromDate', { fromDate: fromDate1 });
        } else if (toDate1) {
          queryBuilder.andWhere('invoice.date <= :toDate', { toDate: toDate1 });
        }
      }
      if (searchPartyName) {
        queryBuilder.andWhere('invoice.partyName LIKE :partyName', { partyName: `%${searchPartyName}%` });
      }

      if (searchFromBaseTotal && searchToBaseTotal) {
        queryBuilder.andWhere('invoice.baseTotal BETWEEN :fromBaseTotal AND :toBaseTotal', { fromBaseTotal: +searchFromBaseTotal, toBaseTotal: +searchToBaseTotal });
      }
      if (searchFromSubTotal && searchToSubTotal) {
        queryBuilder.andWhere('invoice.subTotal BETWEEN :fromSubTotal AND :toSubTotal', { fromSubTotal: +searchFromSubTotal, toSubTotal: +searchToSubTotal });
      }

      const sortableColumns = ['date', 'invoiceNo', 'total', 'partyName', 'baseTotal', 'subTotal', 'CGST', 'SGST', 'IGST', 'grandTotal', 'createdAt'];
      if (sortableColumns.includes(sortBy)) {
        queryBuilder.orderBy(`invoice.${sortBy}`, sortOrder);
      } else {
        // Default sorting if column is not recognized
        queryBuilder.orderBy('invoice.updatedAt', 'DESC');
      }

      if (search) {
        const lowerSearch = `%${search.toLowerCase()}%`;
        queryBuilder.andWhere(`(LOWER(invoice.invoiceNo) LIKE :search OR LOWER(invoice.partyName) LIKE :search)`, {
          search: lowerSearch,
        });
      }

      // Pagination
      if (page && limit) {
        queryBuilder.skip((+page - 1) * +limit).take(+limit);
      }

      const [data, totalCount] = await queryBuilder.getManyAndCount();
      const invoiceTdsTcsDetail: Partial<InvoiceTcsDetails> = {
        ledger: null,
        assessableValue: 0,
        rate: 0,
        amount: 0,
      };

      const mappedData = data.map(item => ({
        ...item,
        invoiceTcsDetails: { ...invoiceTdsTcsDetail, ...item.invoiceTcsDetails[0] },
      }));
      return { data: mappedData, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async updateManyBulkItem(updateInvoiceDto: UpdateManyInvoicesDto) {
    if (!updateInvoiceDto.id.length) throw new NotFoundException(responseMessage.notFoundMessage('id'));

    try {
      await this.invoiceHelperService.calculateAndUpdateManyInvoices(updateInvoiceDto);
    } catch (error) {
      console.log(error);
      throw new ConflictException(responseMessage.errorOccurred('Update'));
    }
  }

  async findById(companyId: number, id: number) {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

      const data = await this.invoiceRepository.findOne({
        where: { id, companyId },
        relations: { invoiceAddItemDetails: true, invoiceItemDetails: true, invoiceTcsDetails: true },
      });
      if (!data) {
        throw new ConflictException(responseMessage.notFoundMessage('Purchase/Expense'));
      }

      const [invoiceEWayBillDetails, eInvoiceBillDetails] = await Promise.all([
        this.invoiceEWayBillRepository.findOne({
          where: { invoiceId: id, isCanceled: false },
        }),
        this.eInvoiceRepository.findOne({
          where: { invoiceId: id, isCanceled: false },
        }),
      ]);

      return {
        ...data,
        id,
        eWayBillId: invoiceEWayBillDetails?.id,
        ewayBillNo: invoiceEWayBillDetails?.ewayBillNo || null,
        ewayBillDate: invoiceEWayBillDetails?.ewayBillDate || null,
        validUpto: invoiceEWayBillDetails?.validUpto || null,
        eInvoiceId: eInvoiceBillDetails?.id || null,
        ackNo: eInvoiceBillDetails?.ackNo || null,
        ackDate: eInvoiceBillDetails?.ackDate || null,
        irn: eInvoiceBillDetails?.irn || null,
        isEWayCreatedFromEInvoice: invoiceEWayBillDetails?.isCreatedFromEInvoice || null,
      };
    } catch (error) {
      throw error;
    }
  }

  async downloadInvoice(companyId: number, invoiceId: number, fileType: string) {
    if (!invoiceId) {
      throw new BadRequestException(responseMessage.requiredField('invoiceId'));
    }

    if (!companyId) {
      throw new BadRequestException(responseMessage.requiredField('companyId'));
    }

    const invoiceInfo = await this.invoiceRepository.findOne({
      where: { id: invoiceId, companyId: companyId },
      relations: {
        invoiceItemDetails: true,
        invoiceAddItemDetails: true,
        invoiceTcsDetails: true,
        companyState: true,
        partyState: true,
        shipToState: true,
      },
    });
    if (!invoiceInfo) {
      throw new ConflictException(responseMessage.notFoundMessage('Invoice'));
    }

    const [eWayBillInfo, eInvoiceInfo] = await Promise.all([
      this.invoiceEWayBillRepository.findOne({
        where: { invoiceId: invoiceId, isCanceled: false },
      }),
      this.eInvoiceRepository.findOne({
        where: { invoiceId: invoiceId, isCanceled: false },
      }),
    ]);

    let isAccoTemp: boolean = false;
    if (fileType === 'acco_temp_invoice') {
      isAccoTemp = true;
    }

    return this.invoiceHelperService.getInvoiceDownloadPayload(companyId, invoiceInfo, eWayBillInfo, eInvoiceInfo, isAccoTemp);
  }

  async downloadGspResponse(eWayBillId: number, eInvoiceId: number, companyId: number) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('Company Id'));
    if (!eWayBillId && !eInvoiceId) throw new BadRequestException(responseMessage.requiredField('E-Invoice Id'));
    let resJson;
    if (eWayBillId) {
      const eWayBillInfo = await this.invoiceEWayBillRepository.findOne({
        where: { id: eWayBillId, companyId: companyId },
      });
      if (!eWayBillInfo) {
        throw new NotFoundException(responseMessage.notFoundMessage('E-Way Bill'));
      }
      resJson = JSON.parse(eWayBillInfo.eWayResData);
    } else if (eInvoiceId) {
      const eInvoiceInfo = await this.eInvoiceRepository.findOne({
        where: { id: eInvoiceId, companyId: companyId },
      });
      if (!eInvoiceInfo) {
        throw new NotFoundException(responseMessage.notFoundMessage('E-Invoice'));
      }
      resJson = JSON.parse(eInvoiceInfo.eInvoiceResData);
    }
    return resJson;
  }

  async deleteInvoiceTransaction(deleteInvoiceDto: DeleteInvoiceDto, req: ExtendedRequest) {
    try {
      const { id, companyId } = deleteInvoiceDto;
      const userId = req.userDetails.userId;

      const invoiceTransaction = await this.invoiceRepository.find({
        cache: false,
        where: { id: In(id), company: { id: companyId } },
      });

      if (invoiceTransaction.length === 0) throw new NotFoundException('No Invoice transactions found for the given IDs.');

      for (let invoice of invoiceTransaction) {
        if (invoice.saleId) {
          throw new NotFoundException('Can not delete invoice which are converted into sale.');
        }
      }

      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) throw new NotFoundException('User not found.');

      await this.invoiceRepository.softDelete({
        id: In(invoiceTransaction.map(e => e.id)),
      });

      invoiceTransaction.forEach(e => {
        SQSUtils.createEvent({
          eventType: EEventType.DELETED,
          refId: e.id,
          refName: this.invoiceRepository.metadata.tableName,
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

  async getBillNoSequence(getBillNoSequenceInvoiceDto: GetBillNoSequenceInvoiceDto) {
    const billNoSequence = await this.invoiceBillNoSequenceRepository.findOne({
      where: {
        voucherNumberSerial: getBillNoSequenceInvoiceDto.voucherNumberSerial,
        voucherTypeGUID: getBillNoSequenceInvoiceDto.voucherTypeGUID,
        companyId: getBillNoSequenceInvoiceDto.companyId,
      },
    });
    return { nextBillNo: billNoSequence ? billNoSequence.lastBillNo + 1 : 1 };
  }

  async convertInvoiceToSale(invoiceId: number, companyId: number, req: ExtendedRequest) {
    if (!invoiceId) {
      throw new BadRequestException(responseMessage.requiredField('invoiceId'));
    }

    if (!companyId) {
      throw new BadRequestException(responseMessage.requiredField('companyId'));
    }

    const invoiceInfo = await this.invoiceRepository.findOne({
      where: { id: invoiceId, companyId: companyId },
      relations: {
        invoiceItemDetails: true,
        invoiceAddItemDetails: true,
        invoiceTcsDetails: true,
        companyState: true,
        partyState: true,
        shipToState: true,
      },
    });

    const createSaleDto = this.invoiceHelperService.convertInvoiceToSale(invoiceInfo);
    const createdSale = await this.saleService.create(companyId, createSaleDto, req);
    if (!createdSale.id) {
      throw new InternalServerErrorException(responseMessage.errorOccurred('converting invoice into sale'));
    }
    await this.invoiceRepository.update({ id: invoiceId }, { saleId: createdSale.id });
    return;
  }
}

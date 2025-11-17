import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, IsNull, LessThanOrEqual, Like, MoreThanOrEqual, Repository } from 'typeorm';
import { Expense } from 'src/entities/expense.entity';
import { EDocumentModuleName, EExpenseProcessStatus, EInvoiceSource, ESaleProcessStatus } from 'src/common/utilities/db.utils';
import { Sale } from 'src/entities/sale.entity';
import { BankFileUpload } from 'src/entities/bankFileUpload.entity';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { GetDocumentGroupDto } from './dto/get-document-group.dto';
import { GetDocumentListDto } from './dto/get-document-list.dto';
import moment from 'moment';
import { S3Service } from 'src/common/service/s3.service';

@Injectable()
export class MyDocumentsService {
  constructor(
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,

    @InjectRepository(Sale)
    private readonly saleRepository: Repository<Sale>,

    @InjectRepository(BankFileUpload)
    private readonly bankFileUploadRepository: Repository<BankFileUpload>,

    private readonly s3Service: S3Service,
  ) {}

  async getDocumentGroup(getDocumentGroupDto: GetDocumentGroupDto) {
    const { type, companyId, groupBy } = getDocumentGroupDto;
    const orderBy = groupBy === 'by-month' ? 'DESC' : 'ASC';
    switch (type) {
      case EDocumentModuleName.EXPENSE: {
        const groupByKey =
          groupBy === 'by-month' ? `IFNULL(DATE_FORMAT(expense.invoiceDate, '%M %Y'), 'Unknown') AS groupKey` : `IFNULL(NULLIF(expense.partyName, ''), 'Unknown') AS groupKey`;
        const data = await this.expenseRepository
          .createQueryBuilder('expense')
          .select([groupByKey, 'COUNT(*) AS count'])
          .where('expense.companyId = :companyId AND expense.processStatus = :processStatus AND expense.source = :source', {
            companyId,
            processStatus: EExpenseProcessStatus.ARCHIVED,
            source: EInvoiceSource.OCR,
          })
          .groupBy('groupKey')
          .orderBy(groupBy === 'by-month' ? 'expense.createdAt' : 'groupKey', orderBy)
          .getRawMany();
        return data;
      }
      case EDocumentModuleName.SALES: {
        const groupByKey =
          groupBy === 'by-month' ? `IFNULL(DATE_FORMAT(sale.invoiceDate, '%M %Y'), 'Unknown') AS groupKey` : `IFNULL(NULLIF(sale.partyName, ''), 'Unknown') AS groupKey`;
        const data = await this.saleRepository
          .createQueryBuilder('sale')
          .select([groupByKey, 'COUNT(*) AS count'])
          .where('sale.companyId = :companyId AND sale.processStatus = :processStatus AND sale.source = :source', {
            companyId,
            processStatus: ESaleProcessStatus.ARCHIVED,
            source: EInvoiceSource.OCR,
          })
          .groupBy('groupKey')
          .orderBy(groupBy === 'by-month' ? 'sale.createdAt' : 'groupKey', orderBy)
          .getRawMany();
        return data;
      }
      case EDocumentModuleName.BANK:
        const groupByKey =
          groupBy === 'by-month' ? `IFNULL(DATE_FORMAT(bankFile.fromDate, '%M %Y'), 'Unknown') AS groupKey` : `IFNULL(NULLIF(bank.bankLedger, ''), 'Unknown') AS groupKey`;
        const data = await this.bankFileUploadRepository
          .createQueryBuilder('bankFile')
          .innerJoin('bankFile.bank', 'bank')
          .select([groupByKey, 'COUNT(*) AS count'])
          .where('bankFile.companyId = :companyId', { companyId })
          .groupBy('groupKey')
          .orderBy(groupBy === 'by-month' ? 'bankFile.fromDate' : 'groupKey', orderBy)
          .getRawMany();
        return data;
      default:
        throw new BadRequestException(responseMessage.invalidField('type'));
    }
  }

  async getDocumentList(getDocumentListDto: GetDocumentListDto) {
    const {
      type,
      companyId,
      groupBy,
      groupKey,
      page,
      limit,
      searchInvoiceFromDate,
      searchInvoiceToDate,
      searchFromBaseTotal,
      searchToBaseTotal,
      searchFromSubTotal,
      searchToSubTotal,
      searchFromGrandTotal,
      searchToGrandTotal,
      searchFromGST,
      searchToGST,
      invoiceNo,
      originalFileName,
      bankLedger,
      fromDate,
      toDate,
    } = getDocumentListDto;

    // --- EXPENSE / SALES ---
    if ([EDocumentModuleName.EXPENSE, EDocumentModuleName.SALES].includes(type)) {
      const fileUploadRef = type === EDocumentModuleName.EXPENSE ? 'expenseFileUpload' : 'saleFileUpload';
      const repositoryRef = type === EDocumentModuleName.EXPENSE ? 'expenseRepository' : 'saleRepository';
      const processStatus = type === EDocumentModuleName.EXPENSE ? EExpenseProcessStatus.ARCHIVED : ESaleProcessStatus.ARCHIVED;

      const repository = this[repositoryRef];
      let qb = repository
        .createQueryBuilder('invoice')
        .leftJoinAndSelect(`invoice.${fileUploadRef}`, fileUploadRef)
        .where('invoice.companyId = :companyId', { companyId: +companyId })
        .andWhere('invoice.source = :source', { source: EInvoiceSource.OCR })
        .andWhere('invoice.processStatus = :processStatus', { processStatus });

      if (invoiceNo) qb.andWhere('invoice.invoiceNo = :invoiceNo', { invoiceNo });
      if (originalFileName) qb.andWhere(`${fileUploadRef}.originalFileName LIKE :originalFileName`, { originalFileName: `%${originalFileName}%` });

      if (searchInvoiceFromDate) qb.andWhere('invoice.invoiceDate >= :fromDate', { fromDate: moment(searchInvoiceFromDate, 'YYYY-MM-DD').startOf('day').toDate() });
      if (searchInvoiceToDate) qb.andWhere('invoice.invoiceDate <= :toDate', { toDate: moment(searchInvoiceToDate, 'YYYY-MM-DD').endOf('day').toDate() });

      if (searchFromBaseTotal !== undefined) qb.andWhere('invoice.baseTotal >= :fromBaseTotal', { fromBaseTotal: +searchFromBaseTotal });
      if (searchToBaseTotal !== undefined) qb.andWhere('invoice.baseTotal <= :toBaseTotal', { toBaseTotal: +searchToBaseTotal });

      if (searchFromSubTotal !== undefined) qb.andWhere('invoice.subTotal >= :fromSubTotal', { fromSubTotal: +searchFromSubTotal });
      if (searchToSubTotal !== undefined) qb.andWhere('invoice.subTotal <= :toSubTotal', { toSubTotal: +searchToSubTotal });

      if (searchFromGrandTotal !== undefined) qb.andWhere('invoice.grandTotal >= :fromGrandTotal', { fromGrandTotal: +searchFromGrandTotal });
      if (searchToGrandTotal !== undefined) qb.andWhere('invoice.grandTotal <= :toGrandTotal', { toGrandTotal: +searchToGrandTotal });

      if (+page && +limit) qb.skip((+page - 1) * +limit).take(+limit);

      if (groupBy === 'by-month' && groupKey) {
        qb.andWhere('invoice.invoiceDate BETWEEN :startMonth AND :endMonth', {
          startMonth: moment(groupKey, 'MMMM YYYY').startOf('month').toDate(),
          endMonth: moment(groupKey, 'MMMM YYYY').endOf('month').toDate(),
        });
      } else if (groupKey) {
        if (groupKey === 'Unknown') qb.andWhere("(invoice.partyName IS NULL OR invoice.partyName = '')");
        else qb.andWhere('invoice.partyName = :partyName', { partyName: groupKey });
      }

      const [data, totalCount] = await qb.getManyAndCount();

      const finalData = [];
      for (let item of data) {
        const obj: any = {
          ...item,
          S3BucketFileLocation: null,
          originalFileName: item[fileUploadRef]?.originalFileName || null,
          fileType: item[fileUploadRef]?.fileType || null,
        };
        delete obj[fileUploadRef];

        if (item[fileUploadRef]) {
          obj.S3BucketFileLocation = await this.s3Service.getFilePathFromUrl(item[fileUploadRef].fileName, process.env.AWS_S3_BUCKET_NAME, 10000);
        }

        finalData.push(obj);
      }

      if (searchFromGST !== undefined || searchToGST !== undefined) {
        return {
          data: finalData.filter(item => {
            const totalGST = (item.CGST || 0) + (item.SGST || 0) + (item.IGST || 0);
            if (searchFromGST !== undefined && totalGST < +searchFromGST) return false;
            if (searchToGST !== undefined && totalGST > +searchToGST) return false;
            return true;
          }),
          totalCount,
        };
      }

      return { data: finalData, totalCount };
    }

    // --- BANK ---
    if (type === EDocumentModuleName.BANK) {
      let qb = this.bankFileUploadRepository
        .createQueryBuilder('bankFile')
        .leftJoinAndSelect('bankFile.bank', 'bank')
        .where('bankFile.companyId = :companyId', { companyId: +companyId });

      if (fromDate) qb.andWhere('bankFile.fromDate >= :fromDate', { fromDate: moment(fromDate).startOf('day').toDate() });
      if (toDate) qb.andWhere('bankFile.toDate <= :toDate', { toDate: moment(toDate).endOf('day').toDate() });
      if (originalFileName) qb.andWhere('bankFile.originalFileName LIKE :originalFileName', { originalFileName: `%${originalFileName}%` });
      if (bankLedger) qb.andWhere('bank.bankLedger LIKE :bankLedger', { bankLedger: `%${bankLedger}%` });

      if (+page && +limit) qb.skip((+page - 1) * +limit).take(+limit);

      if (groupBy === 'by-month' && groupKey) {
        qb.andWhere('bankFile.fromDate BETWEEN :startMonth AND :endMonth', {
          startMonth: moment(groupKey, 'MMMM YYYY').startOf('month').toDate(),
          endMonth: moment(groupKey, 'MMMM YYYY').endOf('month').toDate(),
        });
      } else if (groupKey) {
        if (groupKey === 'Unknown') qb.andWhere("(bank.bankLedger IS NULL OR bank.bankLedger = '')");
        else qb.andWhere('bank.bankLedger = :bankLedgerGroup', { bankLedgerGroup: groupKey });
      }

      const [data, totalCount] = await qb.getManyAndCount();

      const finalData = [];
      for (const item of data) {
        const extension = item.originalFileName.split('.').pop();
        finalData.push({
          ...item,
          S3BucketFileLocation: item.fileName ? await this.s3Service.getFilePathFromUrl(item.fileName, process.env.AWS_BANK_FILE_BUCKET, 10000) : null,
          bank: undefined,
          bankLedger: item.bank?.bankLedger,
          fileType: extension === 'pdf' ? 'pdf' : 'xls',
        });
      }

      return { data: finalData, totalCount };
    }

    throw new BadRequestException(responseMessage.invalidField('type'));
  }
}

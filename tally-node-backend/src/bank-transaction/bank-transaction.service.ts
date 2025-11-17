import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { DataSource, In, Repository } from 'typeorm';
import { ListBankTransactionDto } from './dto/list-bank-transaction.dto';
import { EBankFileStatus } from 'src/common/utilities/db.utils';
import { UpdateBankTransactionDto } from './dto/update-bank-transaction.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { BankSetOff } from 'src/entities/bank-set-off.entity';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { UpdateBankTransactionStatusDto } from './dto/update-bank-transaction-status.dto';
import { CommonConstants } from 'src/common/constants/common.constant';
import { DeleteBankTransactionDto } from './dto/delete-bank-transaction.dto';
import { BankSplitEntry } from 'src/entities/bank-split-entry.entity';
import { BankTransactionHelperService } from './helper/bank-transaction.helper.service';
import { BulkUpdateBankTransactionStatusDto } from './dto/bulk-update-bank-transaction-status.dto';
import moment from 'moment';

@Injectable()
export class BankTransactionService {
  @Inject(DataSource)
  private readonly dataSource: DataSource;

  @Inject(BankTransactionHelperService)
  private readonly bankTransactionHelperService: BankTransactionHelperService;

  @InjectRepository(BankTransaction)
  private readonly bankTransactionRepository: Repository<BankTransaction>;

  // Get Bank Transaction
  async findAllBankTransaction(listBankTransactionDto: ListBankTransactionDto) {
    try {
      const {
        page,
        limit,
        bankId,
        pageType,
        companyId,
        fromDate,
        toDate,
        description,
        paymentMode,
        type,
        fromAmount,
        toAmount,
        chequeNumber,
        partyLedgerGUID,
        voucherTypeGUID,
        voucherSeries,
        gstRegistrationGUID,
        costCenterGUID,
        processStatus,
        setOfOrSplit,
        isDuplicateOnly,
      } = listBankTransactionDto;

      const queryBuilder = this.bankTransactionRepository
        .createQueryBuilder('bt')
        .select([
          'bt.id AS id',
          'bt.srNo as srNo',
          'bt.date AS date',
          'bt.description AS description',
          'bt.amount AS amount',
          'bt.type AS type',
          'bt.voucherType AS voucherType',
          'bt.voucherTypeGUID AS voucherTypeGUID',
          'bt.partyLedger AS partyLedger',
          'bt.partyLedgerGUID AS partyLedgerGUID',
          'bt.chequeNumber AS chequeNumber',
          'bt.paymentMode AS paymentMode',
          'bt.gstRegistration AS gstRegistration',
          'bt.gstRegistrationGUID AS gstRegistrationGUID',
          'bt.gstRegistrationNumber AS gstRegistrationNumber',
          'bt.gstRegistrationState AS gstRegistrationState',
          'bt.voucherSeries AS voucherSeries',
          'bt.costCenter AS costCenter',
          'bt.costCenterGUID AS costCenterGUID',
          'bt.processStatus AS processStatus',
          'bt.updatedAt AS updatedAt',
          'bt.errorMsg AS errorMsg',
          'bt.isDuplicate AS isDuplicate',
          'COALESCE(bs.totalBankSetOff, 0) AS totalBankSetOff',
          'COALESCE(be.totalBankSplitEntry, 0) AS totalBankSplitEntry',
          'COALESCE(bs.totalBankSetOffAmt, 0) AS totalBankSetOffAmt',
          'COALESCE(be.totalBankSplitEntryAmt, 0) AS totalBankSplitEntryAmt',
        ])
        .leftJoin(
          subQuery => {
            return subQuery
              .select(['bso.bankTransactionId AS bankTransactionId', 'COUNT(*) AS totalBankSetOff', 'SUM(bso.adjustedAmt) AS totalBankSetOffAmt'])
              .from('bank_set_off', 'bso')
              .where('bso.bankSplitEntryId IS NULL')
              .groupBy('bso.bankTransactionId');
          },
          'bs',
          'bt.id = bs.bankTransactionId',
        )
        .leftJoin(
          subQuery => {
            return subQuery
              .select(['bse.bankTransactionId AS bankTransactionId', 'COUNT(*) AS totalBankSplitEntry', 'SUM(bse.amount) AS totalBankSplitEntryAmt'])
              .from('bank_split_entry', 'bse')
              .groupBy('bse.bankTransactionId');
          },
          'be',
          'bt.id = be.bankTransactionId',
        )
        .where('bt.companyId = :companyId', { companyId });

      if (bankId) {
        queryBuilder.andWhere('bt.bankFileId = :bankFileId', { bankFileId: +bankId });
      }

      // Filtering based on `pageType`
      switch (pageType) {
        case 'inbox':
          queryBuilder.andWhere('bt.processStatus IN (:...statuses)', { statuses: CommonConstants.BANK_STATUS_TYPE.INBOX });
          break;
        case 'review':
          queryBuilder.andWhere('bt.processStatus IN (:...statuses)', { statuses: CommonConstants.BANK_STATUS_TYPE.REVIEW });
          break;
        case 'archive':
          queryBuilder.andWhere('bt.processStatus IN (:...statuses)', { statuses: CommonConstants.BANK_STATUS_TYPE.ARCHIVED });
          break;
      }

      // Date filtering
      if (fromDate || toDate) {
        const fromDate1 = fromDate ? moment(fromDate).format('YYYY-MM-DD') : null;
        const toDate1 = toDate ? moment(toDate).format('YYYY-MM-DD') : null;

        if (fromDate1 && toDate1) {
          queryBuilder.andWhere('bt.date BETWEEN :fromDate AND :toDate', { fromDate: fromDate1, toDate: toDate1 });
        } else if (fromDate1) {
          queryBuilder.andWhere('bt.date >= :fromDate', { fromDate: fromDate1 });
        } else if (toDate1) {
          queryBuilder.andWhere('bt.date <= :toDate', { toDate: toDate1 });
        }
      }

      // Amount filtering
      if (fromAmount || toAmount) {
        if (fromAmount && toAmount) {
          queryBuilder.andWhere('bt.amount BETWEEN :fromAmount AND :toAmount', { fromAmount, toAmount });
        } else if (fromAmount) {
          queryBuilder.andWhere('bt.amount >= :fromAmount', { fromAmount });
        } else if (toAmount) {
          queryBuilder.andWhere('bt.amount <= :toAmount', { toAmount });
        }
      }

      // Search filters
      if (description) {
        queryBuilder.andWhere('bt.description LIKE :description', { description: `%${description}%` });
      }
      if (chequeNumber) {
        queryBuilder.andWhere('bt.chequeNumber LIKE :chequeNumber', { chequeNumber: `%${chequeNumber}%` });
      }
      if (paymentMode) {
        queryBuilder.andWhere('bt.paymentMode = :paymentMode', { paymentMode });
      }
      if (type) {
        queryBuilder.andWhere('bt.type = :type', { type });
      }

      // Filtering for   `partyLedgerGUID`
      if (Array.isArray(partyLedgerGUID) && partyLedgerGUID.length > 0) {
        const hasNullValue = partyLedgerGUID.includes('');
        if (hasNullValue) {
          const filteredPartyLedgers = partyLedgerGUID.filter(guid => guid);
          if (filteredPartyLedgers.length) {
            queryBuilder.andWhere('(bt.partyLedgerGUID IN (:...filteredPartyLedgerGUID) OR bt.partyLedgerGUID IS NULL)', {
              filteredPartyLedgerGUID: filteredPartyLedgers,
            });
          } else {
            queryBuilder.andWhere('bt.partyLedgerGUID IS NULL');
          }
        } else {
          queryBuilder.andWhere('bt.partyLedgerGUID IN (:...filteredPartyLedgerGUID)', { filteredPartyLedgerGUID: partyLedgerGUID });
        }
      }

      // Other GUID filters
      if (voucherTypeGUID) {
        queryBuilder.andWhere('bt.voucherTypeGUID = :voucherTypeGUID', { voucherTypeGUID });
      }
      if (voucherSeries) {
        queryBuilder.andWhere('bt.voucherSeries LIKE :voucherSeries', { voucherSeries: `%${voucherSeries}%` });
      }
      if (gstRegistrationGUID) {
        queryBuilder.andWhere('bt.gstRegistrationGUID = :gstRegistrationGUID', { gstRegistrationGUID });
      }
      if (costCenterGUID) {
        queryBuilder.andWhere('bt.costCenterGUID = :costCenterGUID', { costCenterGUID });
      }

      if (isDuplicateOnly) {
        queryBuilder.andWhere('bt.isDuplicate = 1');
      }

      // Process Status Filter
      if (Array.isArray(processStatus) && processStatus.length > 0) {
        queryBuilder.andWhere('bt.processStatus IN (:...processStatus)', { processStatus });
      }

      if (setOfOrSplit) {
        if ('set_off' === setOfOrSplit) {
          queryBuilder.andWhere('totalBankSetOff > 0');
        } else if ('split' === setOfOrSplit) {
          queryBuilder.andWhere('totalBankSplitEntry > 0');
        }
      }

      // Sorting
      queryBuilder.orderBy('bt.date', 'ASC').addOrderBy('bt.id', 'ASC');

      // Pagination
      if (page && limit) {
        queryBuilder.offset((+page - 1) * +limit).limit(+limit);
      }

      const [rawData, totalCount] = await Promise.all([queryBuilder.getRawMany(), queryBuilder.getCount()]);

      const data = rawData.map(record => ({
        ...record,
        date: record.date ? moment(record.date).format('YYYY-MM-DD') : null,
        amount: Number(record.amount),
        totalBankSetOff: Number(record.totalBankSetOff),
        totalBankSplitEntry: Number(record.totalBankSplitEntry),
        totalBankSetOffAmt: Number(record.totalBankSetOffAmt),
        totalBankSplitEntryAmt: Number(record.totalBankSplitEntryAmt),
      }));

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  // Update Bank Record

  async updateBankTransaction(id: number, companyId: number, updateBankTransactionDto: UpdateBankTransactionDto, req: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      const bankTransactionInfo = await this.bankTransactionRepository.findOne({
        where: { id, company: { id: companyId } },
        relations: { bankFile: { bank: true } },
      });

      if (!bankTransactionInfo) {
        throw new NotFoundException(responseMessage.notFoundMessage('Bank Transaction'));
      }

      try {
        /** Start db transaction */
        await queryRunner.startTransaction();

        /** Delete old setoff and split if user change party or remove previous party */
        const isDeletedOldSetoffAndSplit = this.bankTransactionHelperService.isDeletedOldSetoffAndSplit(updateBankTransactionDto, bankTransactionInfo);
        if (isDeletedOldSetoffAndSplit) {
          await Promise.all([
            queryRunner.manager.delete(BankSetOff, { bankTransactionId: id, companyId: companyId }),
            queryRunner.manager.delete(BankSplitEntry, { bankTransactionId: id, companyId: companyId }),
          ]);
        }
        if (updateBankTransactionDto.date) {
          updateBankTransactionDto.date = moment(updateBankTransactionDto.date).format('YYYY-MM-DD HH:mm:ss');
        }

        bankTransactionInfo.indexKey = this.bankTransactionHelperService.getIndexKeyForBankTransaction(
          companyId,
          bankTransactionInfo,
          updateBankTransactionDto,
          bankTransactionInfo.indexKey,
        );

        Object.assign(bankTransactionInfo, updateBankTransactionDto);
        bankTransactionInfo.updatedBy = req.userDetails.userId;
        bankTransactionInfo.updatedByIp = CommonUtils.getIpFromReq(req);

        /** Update Bank Transaction */
        await queryRunner.manager.save(BankTransaction, bankTransactionInfo);

        /** Commit db transaction */
        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      }
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async updateStatus(updateBankTransactionStatusDto: UpdateBankTransactionStatusDto, req: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { records, status, companyId } = updateBankTransactionStatusDto;

      const userId = req.userDetails.userId;
      const ipAddress = CommonUtils.getIpFromReq(req);

      if (records.length > CommonConstants.MAX_BANK_ALLOWED_ENTRIES) throw new BadRequestException(responseMessage.maxEntries(CommonConstants.MAX_BANK_ALLOWED_ENTRIES));
      if (records.some(x => !x.voucherTypeGUID || !x.voucherType)) throw new BadRequestException(responseMessage.requiredField('Voucher Series, Voucher Type'));
      const id = records.map(x => x.id);
      const transactionList = await this.bankTransactionRepository.find({
        cache: false,
        where: { id: In(id), company: { id: companyId } },
        relations: ['bankSplitEntry'],
      });
      if (transactionList.length === 0) throw new BadRequestException(responseMessage.notFoundForGiven('Transaction', 'IDs'));
      const updateRecordEntity: BankTransaction[] = [];
      for (const item of transactionList) {
        if (status == EBankFileStatus.COMPLETED && item.processStatus == EBankFileStatus.APPROVED && !item.errorMsg)
          throw new BadRequestException('Approved entries can not be revert!');
        if (status == EBankFileStatus.UNDER_REVIEW || status == EBankFileStatus.APPROVED) {
          this.bankTransactionHelperService.validateBankTransactionPayload(item);
        }
        const tUpdateEntity = new BankTransaction();
        Object.assign(
          tUpdateEntity,
          records.find(({ id }) => id === item.id),
        );
        tUpdateEntity.id = item.id;
        tUpdateEntity.processStatus = status;
        tUpdateEntity.updatedBy = userId;
        tUpdateEntity.updatedByIp = ipAddress;
        updateRecordEntity.push(tUpdateEntity);
      }
      try {
        await queryRunner.startTransaction();
        const fields = ['voucherType', 'voucherTypeGUID', 'voucherSeries'];
        const caseStatements: string[] = [];
        const values: any[] = [];

        for (const field of fields) {
          const cases = records
            .map(rec => {
              values.push(rec[field] ?? null); // Push the value
              return `WHEN ${rec.id} THEN ?`; // Use positional `?`
            })
            .join(' ');

          caseStatements.push(`\`${field}\` = CASE id ${cases} ELSE \`${field}\` END`);
        }

        // Push the shared fields (status, userId, ip, etc.)
        values.push(status);
        values.push(userId);
        values.push(ipAddress);

        // Add id list and companyId
        records.forEach(r => values.push(r.id));
        values.push(companyId);

        const query = `
              UPDATE bank_transactions
              SET
                ${caseStatements.join(', ')},
                processStatus = ?,
                updatedBy = ?,
                updatedByIp = ?,
                updatedAt = NOW()
              WHERE id IN (${records.map(() => '?').join(',')}) AND companyId = ?
            `;

        await queryRunner.manager.query(query, values);

        await queryRunner.commitTransaction();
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

  async deleteBankTransaction(deleteBankTransactionDto: DeleteBankTransactionDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { id, companyId } = deleteBankTransactionDto;

      const bankTransactions = await this.bankTransactionRepository.find({ cache: false, where: { id: In(id), company: { id: companyId } }, relations: { company: true } });

      if (bankTransactions.length === 0) throw new NotFoundException('No bank transactions found for the given IDs.');

      try {
        await queryRunner.manager.softDelete(
          BankTransaction,
          id.map(id => ({ id })),
        );
      } catch (e) {
        throw e;
      }

      return;
    } catch (error) {
      throw error;
    }
  }

  async updateBulk(bulkUpdateBankTransactionStatusDto: BulkUpdateBankTransactionStatusDto, req: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const {
        id,
        transactionType,
        partyLedger,
        partyLedgerGUID,
        voucherType,
        voucherTypeGUID,
        gstRegistration,
        gstRegistrationGUID,
        gstRegistrationNumber,
        gstRegistrationState,
        companyGstRegistrationType,
        costCenter,
        costCenterGUID,
        voucherSeries,
        companyId,
      } = bulkUpdateBankTransactionStatusDto;

      const userId = req.userDetails.userId;
      const ipAddress = CommonUtils.getIpFromReq(req);

      if (id.length > CommonConstants.MAX_BANK_ALLOWED_ENTRIES) throw new BadRequestException(responseMessage.maxEntries(CommonConstants.MAX_BANK_ALLOWED_ENTRIES));

      const transactionList = await this.bankTransactionRepository.find({
        cache: false,
        where: { id: In(id), company: { id: companyId } },
      });
      if (transactionList.length === 0) throw new BadRequestException(responseMessage.notFoundForGiven('Transaction', 'IDs'));

      const updatedTransaction: BankTransaction[] = [];

      for (const item of transactionList) {
        if (item.processStatus == EBankFileStatus.APPROVED || item.processStatus == EBankFileStatus.ARCHIVED || item.processStatus == EBankFileStatus.UNDER_REVIEW)
          throw new BadRequestException('Approved or UnderReview entries can not be revert!');

        item.updatedBy = userId;
        item.updatedByIp = ipAddress;

        updatedTransaction.push(item);
      }
      try {
        await queryRunner.startTransaction();
        if (updatedTransaction.length > 0) {
          const updateData = {
            partyLedgerGUID,
            partyLedger,
            updatedBy: userId,
            updatedByIp: ipAddress,
            voucherType,
            voucherTypeGUID,
            gstRegistration,
            gstRegistrationGUID,
            gstRegistrationNumber,
            gstRegistrationState,
            companyGstRegistrationType,
            costCenter,
            costCenterGUID,
            voucherSeries,
          };
          if (transactionType) {
            updateData['type'] = transactionType;
          }
          const updateQuery = queryRunner.manager
            .createQueryBuilder()
            .update(BankTransaction)
            .set(updateData)
            .where('id IN (:...ids)', { ids: updatedTransaction.map(item => item.id) })
            .andWhere('companyId = :companyId', { companyId: +companyId });
          await updateQuery.execute();

          await Promise.all([
            queryRunner.manager.delete(BankSetOff, { bankTransactionId: In(updatedTransaction.map(item => item.id)), companyId: companyId }),
            queryRunner.manager.delete(BankSplitEntry, { bankTransactionId: In(updatedTransaction.map(item => item.id)), companyId: companyId }),
          ]);
        }
        await queryRunner.commitTransaction();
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
}

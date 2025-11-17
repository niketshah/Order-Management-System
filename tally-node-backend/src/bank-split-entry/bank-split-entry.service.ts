import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BankSplitEntry } from 'src/entities/bank-split-entry.entity';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { DataSource, In, Repository } from 'typeorm';
import { CreateBankSplitEntryDto } from './dto/create-bank-split-entry.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { BankSetOff } from 'src/entities/bank-set-off.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { EBankSetOffType } from 'src/common/utilities/db.utils';
import * as ExcelJS from 'exceljs';
import { RuleMaster } from 'src/entities/ruleMaster.entity';

@Injectable()
export class BankSplitEntryService {
  constructor(
    private dataSource: DataSource,

    @InjectRepository(BankTransaction)
    private readonly bankTransactionRepository: Repository<BankTransaction>,

    @InjectRepository(BankSplitEntry)
    private readonly bankSplitEntryRepository: Repository<BankSplitEntry>,

    @InjectRepository(BankSetOff)
    private readonly bankSetOffRepository: Repository<BankSetOff>,

    @InjectRepository(RuleMaster)
    private readonly ruleMasterRepository: Repository<RuleMaster>,
  ) {}

  async addSplitEntry(companyId: number, bankTransactionId: number, createBankSplitEntryDto: CreateBankSplitEntryDto, req: any) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    if (!bankTransactionId) throw new BadRequestException(responseMessage.requiredField('bankTransactionId'));

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { splitEntryList } = createBankSplitEntryDto;

      /** Find bank Transaction */
      const bankTransactionInfo = await this.bankTransactionRepository.findOne({ where: { id: bankTransactionId } });

      if (!bankTransactionInfo) {
        throw new NotFoundException(responseMessage.notFoundMessage('Bank Transaction'));
      }

      if (bankTransactionInfo.partyLedgerGUID) {
        throw new BadRequestException(responseMessage.notAllowed('Bank Split'));
      }

      /** Validate all split entry total and bankTransaction Amount should be same */
      const totalSplitEntryAmount = splitEntryList.reduce((prev, cur) => prev + cur.amount, 0);

      if (totalSplitEntryAmount !== bankTransactionInfo.amount) {
        throw new BadRequestException(responseMessage.invalidField('amount'));
      }

      /** delete All Existing saved set off */
      await this.bankSetOffRepository.softDelete({ bankTransactionId });

      /** Find All Existing saved split entry */
      const existingSplitEntryList = await this.bankSplitEntryRepository.find({ where: { bankTransactionId } });

      try {
        // Delete removed entities
        const toDelete = existingSplitEntryList.filter(ee => !splitEntryList.some(se => se.id === ee.id));

        await queryRunner.startTransaction();
        if (toDelete.length > 0) {
          /** Delete all previous set-off of this split entry */
          await queryRunner.manager.softDelete(BankSetOff, { bankSplitEntryId: In(toDelete.map(ee => ee.id)) });

          /** Delete removed split entry */
          await queryRunner.manager.softDelete(
            BankSplitEntry,
            toDelete.map(ee => ee.id),
          );
        }

        const latestEntities = [];
        const againstRefList = [];
        for (const splitEntry of splitEntryList) {
          const isUpdate = existingSplitEntryList.find(ee => ee.id === splitEntry.id);
          if (isUpdate) {
            isUpdate.updatedBy = req.userDetails.userId;
            isUpdate.updatedByIp = CommonUtils.getIpFromReq(req);
            isUpdate.companyId = companyId;
            Object.assign(isUpdate, splitEntry);
            latestEntities.push(isUpdate);
          } else {
            const newBankSplitEntry = new BankSplitEntry();
            Object.assign(newBankSplitEntry, splitEntry);
            newBankSplitEntry.bankTransactionId = bankTransactionId;
            newBankSplitEntry.companyId = companyId;
            newBankSplitEntry.createdBy = req.userDetails.userId;
            newBankSplitEntry.createdByIp = CommonUtils.getIpFromReq(req);
            latestEntities.push(newBankSplitEntry);
          }
          if (splitEntry.bankSetOff.length) {
            againstRefList.push(...splitEntry.bankSetOff.filter(e => e.type === EBankSetOffType.AGAINST_REFERENCE)?.map(e => e.refNo));
          }
        }

        if (latestEntities.length) {
          const savedEntities: BankSplitEntry[] = await queryRunner.manager.save(BankSplitEntry, latestEntities);

          const latestSetOffEntities = [];

          /** Find All Against Ref SetOff of all refNo  */
          // const setOffTotalSettledAmt = againstRefList.length
          //   ? await this.bankSetOffRepository
          //     .createQueryBuilder('bankSetOff')
          //     .where('bankSetOff.refNo IN (:...refNo) AND bankSetOff.type = :type AND companyId = :companyId AND bankSetOff.bankTransactionId != :bankTransactionId', {
          //       type: EBankSetOffType.AGAINST_REFERENCE,
          //       refNo: againstRefList,
          //       companyId,
          //       bankTransactionId,
          //     })
          //     .groupBy('bankSetOff.refNo')
          //     .select(['SUM(bankSetOff.adjustedAmt) as totalSettledAmount', 'refNo'])
          //     .getRawMany()
          //   : [];

          savedEntities.forEach((e, i) => {
            const splitEntry = splitEntryList[i];
            if (splitEntry.bankSetOff?.length) {
              splitEntry.bankSetOff
                .filter(x => x.adjustedAmt !== 0)
                .forEach(setOff => {
                  // if (EBankSetOffType.AGAINST_REFERENCE === setOff.type) {
                  //   const settledAmount = setOffTotalSettledAmt.find(e => e.refNo === setOff.refNo)?.totalSettledAmount ?? 0;

                  //   const canNotGreaterThenAmt = setOff.tallyAmt - +settledAmount;
                  //   if (canNotGreaterThenAmt < setOff.adjustedAmt) {
                  //     throw new BadRequestException(responseMessage.invalidField(`${setOff.refNo}-adjustedAmt(required : ${canNotGreaterThenAmt})`));
                  //   }
                  // }
                  const newBankSetOff = new BankSetOff();
                  delete setOff.id;
                  Object.assign(newBankSetOff, setOff);
                  newBankSetOff.bankTransactionId = bankTransactionId;
                  newBankSetOff.companyId = companyId;
                  newBankSetOff.bankSplitEntryId = e.id;
                  newBankSetOff.createdBy = req.userDetails.userId;
                  newBankSetOff.createdByIp = CommonUtils.getIpFromReq(req);
                  latestSetOffEntities.push(newBankSetOff);
                });
            }
          });

          if (latestSetOffEntities.length) {
            await queryRunner.manager.save(BankSetOff, latestSetOffEntities);
          }
        }

        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      }

      return;
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getSplitEntry(companyId: number, bankTransactionId: number) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    if (!bankTransactionId) throw new BadRequestException(responseMessage.requiredField('bankTransactionId'));

    return this.bankSplitEntryRepository.find({ where: { bankTransactionId }, relations: { bankSetOff: true } });
  }

  async processExcelSplitEntry(file: Express.Multer.File, companyId: number) {
    try {
      if (!file) {
        throw new BadRequestException('File is missing');
      }

      // Fetch bank rules for the specified company
      const bankRules = await this.ruleMasterRepository.find({
        where: { company: { id: companyId } },
      });

      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(file.path);

      const worksheet = workbook.worksheets[0];

      const entries: any[] = [];

      worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        if (rowNumber === 1) return;

        const description = row.getCell(1).value?.toString().trim(); // column A
        const amount = Number(row.getCell(2).value); // column B

        if (!description || isNaN(amount)) {
          throw new BadRequestException(`Invalid data format in Excel file at row ${rowNumber}`);
        }

        // Find a matching rule for the description
        const matchingRule = bankRules.find(rule => description.includes(rule.description));

        entries.push({
          partyLedger: matchingRule ? matchingRule.partyLedger : null,
          partyLedgerGUID: matchingRule ? matchingRule.partyLedgerGUID : null,
          description,
          amount,
        });
      });

      return entries;
    } catch (error) {
      throw error;
    }
  }
}

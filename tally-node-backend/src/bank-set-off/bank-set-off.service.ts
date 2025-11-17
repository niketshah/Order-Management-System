import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BankSetOff } from 'src/entities/bank-set-off.entity';
import { Brackets, DataSource, Repository } from 'typeorm';
import { CreateBankSetOffDto } from './dto/create-bank-set-off.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { EAgainstRefModelType, EBankSetOffType } from 'src/common/utilities/db.utils';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { GetSettledAmtDto } from './dto/get-settled-amt.dto';
import { LookupMasterDataConstant } from 'src/common/constants/lookup-master-data.constant';

@Injectable()
export class BankSetOffService {
  constructor(
    private dataSource: DataSource,

    @InjectRepository(BankTransaction)
    private readonly bankTransactionRepository: Repository<BankTransaction>,

    @InjectRepository(BankSetOff)
    private readonly bankSetOffRepository: Repository<BankSetOff>,
  ) {}

  async addSetOff(companyId: number, bankTransactionId: number, createBankSetOffDto: CreateBankSetOffDto, req: any) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    if (!bankTransactionId) throw new BadRequestException(responseMessage.requiredField('bankTransactionId'));

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { setOffList } = createBankSetOffDto;

      /** Find bank Transaction */
      const bankTransactionInfo = await this.bankTransactionRepository.findOne({ where: { id: bankTransactionId } });

      if (!bankTransactionInfo) {
        throw new NotFoundException(responseMessage.notFoundMessage('Bank Transaction'));
      }

      if (!bankTransactionInfo.partyLedgerGUID) {
        throw new BadRequestException(responseMessage.notAllowed('Bank Set Off'));
      }

      /** Validate all setoff total and bankTransaction Amount should be same */
      const totalSetOffAmount = setOffList.reduce((prev, cur) => prev + cur.adjustedAmt, 0);

      if (totalSetOffAmount !== bankTransactionInfo.amount) {
        throw new BadRequestException(responseMessage.invalidField('adjustedAmt'));
      }

      /** Find All Existing saved set off */
      const existingSetOffList = await this.bankSetOffRepository.find({ where: { bankTransactionId } });

      try {
        // Delete removed entities
        const toDelete = existingSetOffList.filter(ee => !setOffList.some(se => se.id === ee.id));

        await queryRunner.startTransaction();
        if (toDelete.length > 0) {
          await queryRunner.manager.softDelete(
            BankSetOff,
            toDelete.map(ee => ee.id),
          );
        }

        const latestEntities = [];

        for (const setOff of setOffList.filter(x => x.adjustedAmt !== 0)) {
          if (!setOff.refNo && (setOff.type === EBankSetOffType.NEW_REFERENCE || setOff.type === EBankSetOffType.ADVANCE)) {
            throw new BadRequestException(responseMessage.requiredField(` ${setOff.type} Ref No`));
          }

          const isUpdate = existingSetOffList.find(ee => ee.id === setOff.id);
          if (isUpdate) {
            isUpdate.updatedBy = req.userDetails.userId;
            isUpdate.updatedByIp = CommonUtils.getIpFromReq(req);
            isUpdate.companyId = companyId;
            Object.assign(isUpdate, setOff);
            if (EBankSetOffType.AGAINST_REFERENCE === setOff.type) {
              isUpdate.actualAdjustedAmt = this.getActualAdjAmt(setOff.adjustedAmt, bankTransactionInfo.type, setOff.againstRefType);
            }
            latestEntities.push(setOff);
          } else {
            const newBankSetOff = new BankSetOff();
            Object.assign(newBankSetOff, setOff);
            newBankSetOff.bankTransactionId = bankTransactionId;
            newBankSetOff.companyId = companyId;
            newBankSetOff.createdBy = req.userDetails.userId;
            newBankSetOff.createdByIp = CommonUtils.getIpFromReq(req);
            if (EBankSetOffType.AGAINST_REFERENCE === setOff.type) {
              newBankSetOff.actualAdjustedAmt = this.getActualAdjAmt(setOff.adjustedAmt, bankTransactionInfo.type, setOff.againstRefType);
            }
            latestEntities.push(newBankSetOff);
          }
        }

        if (latestEntities.length) {
          await queryRunner.manager.save(BankSetOff, latestEntities);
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

  async getSetOff(companyId: number, bankTransactionId: number) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    if (!bankTransactionId) throw new BadRequestException(responseMessage.requiredField('bankTransactionId'));

    return this.bankSetOffRepository.find({ where: { bankTransactionId } });
  }

  async getSettledAmt(companyId: number, getSettledAmtDto: GetSettledAmtDto) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    const query = this.bankSetOffRepository
      .createQueryBuilder('bankSetOff')
      .where('bankSetOff.type = :type AND bankSetOff.companyId = :companyId AND bankSetOff.isArchived = false', {
        type: EBankSetOffType.AGAINST_REFERENCE,
        companyId,
      });

    // Dynamically create multiple OR conditions
    if (getSettledAmtDto.ref.length > 0) {
      query.andWhere(
        new Brackets(qb => {
          getSettledAmtDto.ref.forEach(({ refNo, againstRefType }, index) => {
            qb.orWhere(`(bankSetOff.refNo = :refNo${index} AND bankSetOff.againstRefType = :againstRefType${index})`, {
              [`refNo${index}`]: refNo,
              [`againstRefType${index}`]: againstRefType,
            });
          });
        }),
      );
    }

    return query.groupBy('bankSetOff.refNo').select(['CONVERT(SUM(bankSetOff.actualAdjustedAmt), FLOAT) as settleAmt', 'refNo']).getRawMany();
  }

  getActualAdjAmt(adjustedAmt: number, bankTransactionType: string, againstRefType: EAgainstRefModelType): number {
    if (
      (EAgainstRefModelType.PAYABLE === againstRefType && LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.RECEIPT === bankTransactionType) ||
      (EAgainstRefModelType.RECEIVABLE === againstRefType && LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.RECEIPT === bankTransactionType)
    ) {
      return adjustedAmt;
    } else if (
      (EAgainstRefModelType.PAYABLE === againstRefType && LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.PAYMENT === bankTransactionType) ||
      (EAgainstRefModelType.RECEIVABLE === againstRefType && LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.PAYMENT === bankTransactionType)
    ) {
      return adjustedAmt * -1;
    }
  }

  async deleteAllSetOffByCompanyId(companyId: number): Promise<void> {
    try {
      await this.bankSetOffRepository.softDelete({ companyId, isArchived: false });
      return;
    } catch (error) {
      throw error;
    }
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LookupMasterDataConstant } from 'src/common/constants/lookup-master-data.constant';
import { IBankResponseData } from 'src/common/models/accomationOcr.model';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { EUploadBankFile } from 'src/common/utilities/db.utils';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { BankFileUpload } from 'src/entities/bankFileUpload.entity';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class BankHelperService {
  constructor(
    private entityManager: EntityManager,

    @InjectRepository(BankFileUpload)
    private readonly bankFileUploadRepository: Repository<BankFileUpload>,

    @InjectRepository(BankTransaction)
    private readonly bankTransactionRepository: Repository<BankTransaction>,
  ) {}
  /**
   * @description this method is calling from accomation OCR Job Webhook and will convert parsedData into our Expense Payload.
   * @param bankFileUploadId
   * @param parsedData data which we got from accomation OCR
   * @returns
   */
  async processTransactionFromAccomationOcrJob(bankFileUploadId: number, parsedData: any, isError: boolean, req: any) {
    /** File bankFileUpload by bankFileUploadId*/
    const bankFileUpload = await this.bankFileUploadRepository.findOne({
      where: { id: bankFileUploadId },
      relations: { company: true, createdBy: true },
      select: { company: { id: true }, createdBy: { id: true } },
    });

    /** if we found bankFileUpload then we need to update our data based on parsedData*/
    if (bankFileUpload) {
      if (isError) {
        /** update processStatus to error if there is any error while fetching data from ocr */
        bankFileUpload.uploadStatus = EUploadBankFile.ERROR;
        this.bankFileUploadRepository.save(bankFileUpload);
      } else if (parsedData) {
        /** Save ParsedData into Expense File Upload */

        /** Convert OCR Payload to Bank Transaction Payload */
        const bankTransactions = this.convertAccomationResponseToBank(bankFileUpload, bankFileUpload.company.id, parsedData, req);

        /** Add Bank Transactions */
        if (bankTransactions.length) {
          const chunkSize = 500;
          for (let i = 0; i < bankTransactions.length; i += chunkSize) {
            await this.bankTransactionRepository.insert(bankTransactions.slice(i, i + chunkSize));
          }
          await this.entityManager.query('CALL updateCreditAvailable(?,?)', [bankFileUpload.company.id, bankTransactions.length]);
          await this.entityManager.query('CALL UpdateBankTransactionWithRules (?,?)', [bankFileUpload.company.id, +bankFileUploadId]);
          await this.entityManager.query('CALL MarkDuplicateBankTransactions(?)', [bankFileUploadId]);
          await this.entityManager.query('CALL UpdateBankTransactionSrNo(?)', [bankFileUploadId]);
        }

        /** Save Status File Upload */
        await this.bankFileUploadRepository.update({ id: bankFileUploadId }, { uploadStatus: EUploadBankFile.COMPLETED, isProcess: 1 });
      }
    }
    return;
  }

  convertAccomationResponseToBank(bankFileUpload: BankFileUpload, companyId: number, accomationOcrResponse: IBankResponseData[], req) {
    const bankTransactions: BankTransaction[] = [];
    if (accomationOcrResponse?.length) {
      accomationOcrResponse.forEach((transaction, index) => {
        const type = CommonUtils.extractNumericValues(transaction.withdrawal)
          ? LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.PAYMENT
          : LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.RECEIPT;
        const bankTransactionInfo = new BankTransaction();
        bankTransactionInfo.companyId = companyId;
        bankTransactionInfo.bankFileId = bankFileUpload.id;
        bankTransactionInfo.date = transaction.transaction_date ? transaction.transaction_date : null;
        bankTransactionInfo.description = transaction.description;
        bankTransactionInfo.amount = CommonUtils.extractNumericValues(transaction.withdrawal) || CommonUtils.extractNumericValues(transaction.deposit);
        bankTransactionInfo.type = type;
        bankTransactionInfo.actualType = type;
        bankTransactionInfo.paymentMode = LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.PAYMENT_MODE.ONLINE;
        bankTransactionInfo.createdByIp = CommonUtils.getIpFromReq(req);
        bankTransactionInfo.createdBy = bankFileUpload.createdBy as any as number;
        bankTransactionInfo.indexKey = this.getIndexKeyForBankTransaction(
          companyId,
          bankFileUpload.id,
          type,
          bankTransactionInfo.amount,
          bankTransactionInfo.date,
          bankTransactionInfo.description,
        );
        bankTransactions.push(bankTransactionInfo);
      });
    }
    return bankTransactions;
  }

  getIndexKeyForBankTransaction(companyId: number, bankId: number, type: string, amount: number, date: string, description: string) {
    if (type && amount && date && description) {
      return `${companyId}~${bankId}~${type}~${+amount}~${date}~${CommonUtils.stripToLowerText(description)}`;
    }
    return null;
  }
}

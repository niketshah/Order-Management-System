import { BadRequestException, Injectable } from '@nestjs/common';
import { UpdateBankTransactionDto } from '../dto/update-bank-transaction.dto';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import moment from 'moment';

@Injectable()
export class BankTransactionHelperService {
  isDeletedOldSetoffAndSplit(updateBankTransactionDto: UpdateBankTransactionDto, bankTransactionInfo: BankTransaction): boolean {
    let isPartyLedgerChanged = false;
    if (!updateBankTransactionDto.partyLedgerGUID && bankTransactionInfo.partyLedgerGUID) {
      isPartyLedgerChanged = true;
    } else if (updateBankTransactionDto.partyLedgerGUID && !bankTransactionInfo.partyLedgerGUID) {
      isPartyLedgerChanged = true;
    } else if (bankTransactionInfo.partyLedgerGUID !== updateBankTransactionDto.partyLedgerGUID) {
      isPartyLedgerChanged = true;
    }

    let isAmountChanged = false;
    if (!updateBankTransactionDto.amount && bankTransactionInfo.amount) {
      isAmountChanged = true;
    } else if (updateBankTransactionDto.amount && !bankTransactionInfo.amount) {
      isAmountChanged = true;
    } else if (CommonUtils.toFixedNumber(bankTransactionInfo.amount) !== CommonUtils.toFixedNumber(updateBankTransactionDto.amount)) {
      isAmountChanged = true;
    }

    let isTypeChanged = false;
    if (!updateBankTransactionDto.type && bankTransactionInfo.type) {
      isTypeChanged = true;
    } else if (updateBankTransactionDto.type && !bankTransactionInfo.type) {
      isTypeChanged = true;
    } else if (bankTransactionInfo.type !== updateBankTransactionDto.type) {
      isTypeChanged = true;
    }

    let isDateChanged = false;
    if (!updateBankTransactionDto.date && bankTransactionInfo.date) {
      isDateChanged = true;
    } else if (updateBankTransactionDto.date && !bankTransactionInfo.date) {
      isDateChanged = true;
    } else if (bankTransactionInfo.date !== moment(updateBankTransactionDto.date).format('YYYY-MM-DD')) {
      isDateChanged = true;
    }

    return isPartyLedgerChanged || isAmountChanged || isTypeChanged || isDateChanged;
  }

  /**
   * this method is a helper method which will validate BankTransaction.
   * this method will call when user move bank transaction into UnderReview(Push To Review Button in frontend) Status
   * @param bankTransaction
   */
  validateBankTransactionPayload(bankTransaction: BankTransaction) {
    if (!bankTransaction.date) throw new BadRequestException(responseMessage.requiredField('Date'));
    if (!bankTransaction.amount) throw new BadRequestException(responseMessage.requiredField('Amount'));
    if (!bankTransaction.type) throw new BadRequestException(responseMessage.requiredField('Type'));

    if (!bankTransaction.bankSplitEntry?.length) {
      if (!bankTransaction.partyLedger) throw new BadRequestException(responseMessage.requiredField('Party Ledger'));
      if (!bankTransaction.partyLedgerGUID) throw new BadRequestException(responseMessage.requiredField('Party Ledger'));
    }
  }

  getIndexKeyForBankTransaction(
    companyId: number,
    bankTransactionInfo: BankTransaction,
    updateBankTransactionDto: UpdateBankTransactionDto,
    oldIndexKey: string | null,
  ): string | null {
    if (updateBankTransactionDto.type && updateBankTransactionDto.amount && updateBankTransactionDto.date && updateBankTransactionDto.description) {
      if (
        !bankTransactionInfo.indexKey ||
        bankTransactionInfo.type !== updateBankTransactionDto.type ||
        bankTransactionInfo.amount !== updateBankTransactionDto.amount ||
        moment(bankTransactionInfo.date).format('YYYY-MM-DD') !== moment(updateBankTransactionDto.date).format('YYYY-MM-DD') ||
        CommonUtils.stripToLowerText(bankTransactionInfo.description) !== CommonUtils.stripToLowerText(updateBankTransactionDto.description)
      ) {
        return `${companyId}~${bankTransactionInfo.bankFile.bank.id}~${updateBankTransactionDto.type}~${+updateBankTransactionDto.amount}~${moment(updateBankTransactionDto.date).format('YYYY-MM-DD')}~${CommonUtils.stripToLowerText(updateBankTransactionDto.description)}`;
      } else {
        return oldIndexKey;
      }
    }
    return null;
  }
}

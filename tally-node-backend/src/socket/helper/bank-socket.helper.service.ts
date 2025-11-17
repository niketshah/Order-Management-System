import { ConflictException, Injectable } from '@nestjs/common';
import { SocketUtilityHelperService } from './socket-utility.helper.service';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthenticatedSocket, ITallyCompanyModel } from 'src/gateways/gateway.adapter';
import { SocketConstants } from 'src/common/constants/socket.constant';
import { CommonUtils } from 'src/common/utilities/common.utils';
import moment from 'moment';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { LookupMasterDataConstant } from 'src/common/constants/lookup-master-data.constant';
import { EBankFileStatus, EBankSetOffType } from 'src/common/utilities/db.utils';
import { BankSetOff } from 'src/entities/bank-set-off.entity';
import { BankSplitEntry } from 'src/entities/bank-split-entry.entity';
import { CompanyConfig } from 'src/entities/companyConfig.entity';
import { CompanyConfigService } from 'src/company-config/company-config.service';

@Injectable()
export class BankSocketHelperService {
  constructor(
    private dataSource: DataSource,

    private readonly socketUtilityHelperService: SocketUtilityHelperService,
    private readonly companyConfigService: CompanyConfigService,

    @InjectRepository(BankTransaction)
    private readonly bankTransactionRepository: Repository<BankTransaction>,

    @InjectRepository(CompanyConfig)
    private readonly c: Repository<CompanyConfig>,
  ) {}

  async handleDefaultSetOffType(companyId: number, againRefXml: string, amount: number, type: 'payment' | 'receipt'): Promise<string> {
    try {
      const companyConfig = await this.companyConfigService.getCompanyConfig(companyId);

      let wholeBankPaymentAgainstRef = '';
      if (companyConfig?.setOffType === EBankSetOffType.NEW_REFERENCE) {
        if (againRefXml) {
          wholeBankPaymentAgainstRef += againRefXml
            .replaceAll('${refNo}', CommonUtils.getCurrentTimeString() || '')
            .replaceAll('${type}', EBankSetOffType.NEW_REFERENCE || '')
            .replaceAll('${adjustedAmt}', type === 'payment' ? (amount * -1)?.toString() : amount?.toString() || '');
        }
      }
      return wholeBankPaymentAgainstRef;
    } catch (error) {
      throw error;
    }
  }

  //Handle Bank Payment
  async handleBankPayment(myJsonObject: any, xmlText: string, tallySelectedCompany: ITallyCompanyModel, clientDetails: AuthenticatedSocket) {
    const transactionId = myJsonObject.transactionId;
    try {
      const transactionInfo = await this.findBankTransactionInfo(transactionId, clientDetails.companyId);
      const xmlTextList = await this.socketUtilityHelperService.findTallyXmlText([
        SocketConstants.XML_FILE_TYPE.BANK_PAYMENT_WITH_AGAINST_REF_TAG,
        SocketConstants.XML_FILE_TYPE.BANK_PAYMENT_WITH_SPLIT_ENTRIES_TAG,
      ]);
      /** Parse Against Reg */
      let wholeBankPaymentAgainstRef = '';
      const againRefXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.BANK_PAYMENT_WITH_AGAINST_REF_TAG)?.['xmlText'];
      if (transactionInfo.bankSetOff?.length) {
        transactionInfo.bankSetOff.map(item => {
          if (againRefXml) {
            wholeBankPaymentAgainstRef += againRefXml
              .replaceAll('${refNo}', item.refNo || '')
              .replaceAll('${type}', item.type || '')
              .replaceAll('${adjustedAmt}', (item.adjustedAmt * -1)?.toString() || '');
          }
        });
      } else {
        wholeBankPaymentAgainstRef += await this.handleDefaultSetOffType(clientDetails.companyId, againRefXml, transactionInfo.amount, 'payment');
      }

      /** Parse Split Entries and Against Ref */
      let wholeBankPaymentSplitEntries = '';

      if (transactionInfo.bankSplitEntry?.length) {
        transactionInfo.bankSplitEntry.forEach(async item => {
          // Fetch XML for split entries
          const splitEntriesXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.BANK_PAYMENT_WITH_SPLIT_ENTRIES_TAG)?.['xmlText'];

          // Fetch XML for bank setoff (against ref)
          const setOffEntriesXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.BANK_PAYMENT_WITH_AGAINST_REF_TAG)?.['xmlText'];

          let wholeBankPaymentSplitAgainstRef = '';
          if (item.bankSetOff?.length && setOffEntriesXml) {
            item.bankSetOff.forEach(setOffItem => {
              wholeBankPaymentSplitAgainstRef += setOffEntriesXml
                .replaceAll('${refNo}', setOffItem.refNo || '')
                .replaceAll('${type}', setOffItem.type || '')
                .replaceAll('${adjustedAmt}', (setOffItem.adjustedAmt * -1)?.toString() || '');
            });
          } else {
            wholeBankPaymentSplitAgainstRef += await this.handleDefaultSetOffType(clientDetails.companyId, setOffEntriesXml, item.amount, 'payment');
          }

          // Process split entries XML
          if (splitEntriesXml) {
            wholeBankPaymentSplitEntries += splitEntriesXml
              .replaceAll('${amount}', transactionInfo.amount.toString() || '')
              .replaceAll('${costCenter}', transactionInfo.costCenter || '')
              .replaceAll('${splitPartyLedger}', item.partyLedger || '')
              .replaceAll('${splitAmount}', (item.amount < 0 ? Math.abs(item.amount) : item.amount * -1)?.toString() || '')
              .replaceAll('${splitDeemPositive}', item.amount < 0 ? 'No' : 'Yes')
              .replaceAll('${splitLastDeemPositive}', item.amount < 0 ? 'No' : 'Yes')
              .replaceAll('${splitAgainRefData}', wholeBankPaymentSplitAgainstRef || '');
          }
          // Process against ref (setoff) XML if bankSetOff exists
        });
      }

      let wholeBankNarrationTagXml = '';
      wholeBankNarrationTagXml = await this.socketUtilityHelperService.generateBankNarration(transactionInfo, clientDetails);

      const parsedXml = xmlText
        .replaceAll('${randomRemoteId}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${randomVchKey}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${tallyCompanyGUID}', tallySelectedCompany?.tallyGuid || '')
        .replaceAll('${tallyCompanyName}', tallySelectedCompany?.tallyCompanyName || '')
        .replaceAll('${date}', transactionInfo.date ? moment(transactionInfo.date, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${chequeNo}', transactionInfo.chequeNumber ? transactionInfo.chequeNumber : '')
        .replaceAll('${description}', wholeBankNarrationTagXml || '')
        .replaceAll('${partyLedger}', transactionInfo.partyLedger || '')
        .replaceAll('${amount}', transactionInfo.amount.toString() || '')
        .replaceAll('${bankLedger}', transactionInfo?.bankFile?.bank?.bankLedger)
        .replaceAll('${gstRegistration}', transactionInfo.gstRegistration || '')
        .replaceAll('${companyGstRegistrationType}', transactionInfo.companyGstRegistrationType || '')
        .replaceAll('${gstRegistrationNumber}', transactionInfo.gstRegistrationNumber || '')
        .replaceAll('${gstRegistrationState}', transactionInfo.gstRegistrationState || '')
        .replaceAll('${voucherSeries}', transactionInfo.voucherSeries || 'Default')
        .replaceAll('${voucherType}', transactionInfo.voucherType || '')
        .replaceAll('${alterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${masterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${againRefData}', wholeBankPaymentAgainstRef || '')
        .replaceAll('${splitRefData}', wholeBankPaymentSplitEntries || '')
        .replaceAll('${isCostCenter}', transactionInfo.costCenter ? 'Yes' : 'No')
        .replaceAll('${costCenter}', transactionInfo.costCenter || '');

      return CommonUtils.sanitizeXmlText(parsedXml);
    } catch (error) {
      await this.bankTransactionRepository.update({ id: transactionId }, { isTallyProcessing: false });
      throw error;
    }
  }

  //Handle Bank RECEIPT
  async handleBankReceipt(myJsonObject: any, xmlText: string, tallySelectedCompany: ITallyCompanyModel, clientDetails: AuthenticatedSocket) {
    const transactionId = myJsonObject.transactionId;
    try {
      const transactionInfo = await this.findBankTransactionInfo(transactionId, clientDetails.companyId);

      const xmlTextList = await this.socketUtilityHelperService.findTallyXmlText([
        SocketConstants.XML_FILE_TYPE.BANK_RECEIPT_WITH_AGAINST_REF_TAG,
        SocketConstants.XML_FILE_TYPE.BANK_RECEIPT_WITH_SPLIT_ENTRIES_TAG,
      ]);

      /** Parse Against Reg */
      let wholeBankPaymentAgainstRef = '';
      const againRefXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.BANK_RECEIPT_WITH_AGAINST_REF_TAG)?.['xmlText'];
      if (transactionInfo.bankSetOff?.length) {
        transactionInfo.bankSetOff.map(item => {
          if (againRefXml) {
            wholeBankPaymentAgainstRef += againRefXml
              .replaceAll('${refNo}', item.refNo || '')
              .replaceAll('${type}', item.type || '')
              .replaceAll('${adjustedAmt}', item.adjustedAmt?.toString() || '');
          }
        });
      } else {
        wholeBankPaymentAgainstRef += await this.handleDefaultSetOffType(clientDetails.companyId, againRefXml, transactionInfo.amount, 'receipt');
      }

      /** Handle split and against ref */
      let wholeBankPaymentSplitEntries = '';
      if (transactionInfo.bankSplitEntry?.length) {
        transactionInfo.bankSplitEntry.forEach(async item => {
          // Fetch XML for split entries
          const splitEntriesXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.BANK_RECEIPT_WITH_SPLIT_ENTRIES_TAG)?.['xmlText'];

          // Fetch XML for bank setoff (against ref)
          const setOffEntriesXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.BANK_RECEIPT_WITH_AGAINST_REF_TAG)?.['xmlText'];

          let wholeBankPaymentAgainstRef = '';
          if (item.bankSetOff?.length && setOffEntriesXml) {
            item.bankSetOff.forEach(setOffItem => {
              wholeBankPaymentAgainstRef += setOffEntriesXml
                .replaceAll('${refNo}', setOffItem.refNo || '')
                .replaceAll('${type}', setOffItem.type || '')
                .replaceAll('${adjustedAmt}', setOffItem.adjustedAmt?.toString() || '');
            });
          } else {
            wholeBankPaymentAgainstRef += await this.handleDefaultSetOffType(clientDetails.companyId, setOffEntriesXml, item.amount, 'receipt');
          }

          // Process split entries XML
          if (splitEntriesXml) {
            wholeBankPaymentSplitEntries += splitEntriesXml
              .replaceAll('${amount}', transactionInfo.amount.toString() || '')
              .replaceAll('${costCenter}', transactionInfo.costCenter || '')
              .replaceAll('${splitPartyLedger}', item.partyLedger || '')
              .replaceAll('${splitAmount}', item.amount?.toString() || '')
              .replaceAll('${againRefData}', wholeBankPaymentAgainstRef || '');
          }
          // Process against ref (setoff) XML if bankSetOff exists
        });
      }

      let wholeBankNarrationTagXml = '';
      wholeBankNarrationTagXml = await this.socketUtilityHelperService.generateBankNarration(transactionInfo, clientDetails);
      const parsedXml = xmlText
        .replaceAll('${randomRemoteId}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${randomVchKey}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${tallyCompanyGUID}', tallySelectedCompany?.tallyGuid || '')
        .replaceAll('${tallyCompanyName}', tallySelectedCompany?.tallyCompanyName || '')
        .replaceAll('${date}', transactionInfo.date ? moment(transactionInfo.date, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${chequeNo}', transactionInfo.chequeNumber ? transactionInfo.chequeNumber : '')
        .replaceAll('${description}', wholeBankNarrationTagXml || '')
        .replaceAll('${partyLedger}', transactionInfo.partyLedger || '')
        .replaceAll('${gstRegistration}', transactionInfo.gstRegistration || '')
        .replaceAll('${companyGstRegistrationType}', transactionInfo.companyGstRegistrationType || '')
        .replaceAll('${gstRegistrationNumber}', transactionInfo.gstRegistrationNumber || '')
        .replaceAll('${gstRegistrationState}', transactionInfo.gstRegistrationState || '')
        .replaceAll('${voucherSeries}', transactionInfo.voucherSeries || 'Default')
        .replaceAll('${voucherType}', transactionInfo.voucherType || '')
        .replaceAll('${amount}', transactionInfo.amount.toString() || '')
        .replaceAll('${bankLedger}', transactionInfo?.bankFile?.bank?.bankLedger)
        .replaceAll('${alterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${masterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${againRefData}', wholeBankPaymentAgainstRef || '')
        .replaceAll('${splitRefData}', wholeBankPaymentSplitEntries || '')
        .replaceAll('${isCostCenter}', transactionInfo.costCenter ? 'Yes' : 'No')
        .replaceAll('${costCenter}', transactionInfo.costCenter || '');

      return CommonUtils.sanitizeXmlText(parsedXml);
    } catch (error) {
      await this.bankTransactionRepository.update({ id: transactionId }, { isTallyProcessing: false });
      throw error;
    }
  }

  //Handle Bank Contra
  async handleBankContra(myJsonObject: any, xmlText: string, tallySelectedCompany: ITallyCompanyModel, clientDetails: AuthenticatedSocket) {
    const transactionId = myJsonObject.transactionId;
    try {
      const transactionInfo = await this.findBankTransactionInfo(transactionId, clientDetails.companyId);

      const xmlTextList = await this.socketUtilityHelperService.findTallyXmlText([SocketConstants.XML_FILE_TYPE.BANK_CONTRA_WITH_SPLIT_ENTRIES_TAG]);

      let mainAmount = '';
      let bankAmount = '';
      let partyAmount = '';
      let partyDeemPositive = '';
      let bankDeemPositive = '';
      let partyLedger = '';
      let bankLedger = '';
      let splitDeemPositive = '';
      let splitLastDeemPositive = '';

      if (transactionInfo.actualType === LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.PAYMENT) {
        mainAmount = transactionInfo.amount?.toString();
        bankAmount = transactionInfo.amount?.toString();
        partyAmount = (transactionInfo.amount * -1)?.toString();
        partyDeemPositive = 'Yes';
        bankDeemPositive = 'No';
        partyLedger = transactionInfo.partyLedger;
        bankLedger = transactionInfo?.bankFile?.bank?.bankLedger;
        splitDeemPositive = 'Yes';
        splitLastDeemPositive = 'Yes';
        if (transactionInfo.bankSplitEntry?.length > 0) {
          partyLedger = '';
          partyAmount = '';
        }
      } else {
        mainAmount = transactionInfo.amount?.toString();
        bankAmount = (transactionInfo.amount * -1)?.toString();
        partyAmount = (transactionInfo.amount * -1)?.toString();
        partyDeemPositive = 'Yes';
        bankDeemPositive = 'No';
        partyLedger = transactionInfo?.bankFile?.bank?.bankLedger;
        bankLedger = transactionInfo.partyLedger;
        splitDeemPositive = 'No';
        splitLastDeemPositive = 'No';
        if (transactionInfo.bankSplitEntry?.length > 0) {
          partyDeemPositive = 'No';
          bankDeemPositive = 'Yes';
          bankLedger = transactionInfo?.bankFile?.bank?.bankLedger;
          partyLedger = '';
          partyAmount = '';
          mainAmount = (transactionInfo.amount * -1)?.toString();
        }
      }

      /** Parse Against Reg */
      let wholeBankPaymentSplitEntries = '';
      if (transactionInfo.bankSplitEntry?.length) {
        transactionInfo.bankSplitEntry.map(item => {
          const splitEntriesXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.BANK_CONTRA_WITH_SPLIT_ENTRIES_TAG)?.['xmlText'];
          if (splitEntriesXml) {
            let amount: string;
            if (transactionInfo.actualType === LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.PAYMENT) {
              if (item.amount < 0) {
                splitDeemPositive = 'No';
                splitLastDeemPositive = 'No';
              }
              amount = (item.amount < 0 ? Math.abs(item.amount) : item.amount * -1)?.toString() || '';
            } else {
              amount = item.amount?.toString() || '';
            }
            wholeBankPaymentSplitEntries += splitEntriesXml
              .replaceAll('${amount}', transactionInfo.amount.toString() || '')
              .replaceAll('${costCenter}', transactionInfo.costCenter || '')
              .replaceAll('${splitPartyLedger}', item.partyLedger || '')
              .replaceAll('${splitDeemPositive}', splitDeemPositive || '')
              .replaceAll('${splitLastDeemPositive}', splitLastDeemPositive || '')
              .replaceAll('${splitAmount}', amount || '');
          }
        });
      }

      let wholeBankNarrationTagXml = '';
      wholeBankNarrationTagXml = await this.socketUtilityHelperService.generateBankNarration(transactionInfo, clientDetails);
      const parsedXml = xmlText
        .replaceAll('${randomRemoteId}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${randomVchKey}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${tallyCompanyGUID}', tallySelectedCompany?.tallyGuid || '')
        .replaceAll('${tallyCompanyName}', tallySelectedCompany?.tallyCompanyName || '')
        .replaceAll('${date}', transactionInfo.date ? moment(transactionInfo.date, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${chequeNo}', transactionInfo.chequeNumber ? transactionInfo.chequeNumber : '')
        .replaceAll('${description}', wholeBankNarrationTagXml || '')
        .replaceAll('${isCostCenter}', transactionInfo.costCenter ? 'Yes' : 'No')
        .replaceAll('${costCenter}', transactionInfo.costCenter || '')
        .replaceAll('${partyLedger}', partyLedger || '')
        .replaceAll('${mainAmount}', mainAmount || '')
        .replaceAll('${partyAmount}', partyAmount || '')
        .replaceAll('${bankAmount}', bankAmount || '')
        .replaceAll('${bankLedger}', bankLedger)
        .replaceAll('${gstRegistration}', transactionInfo.gstRegistration || '')
        .replaceAll('${companyGstRegistrationType}', transactionInfo.companyGstRegistrationType || '')
        .replaceAll('${gstRegistrationNumber}', transactionInfo.gstRegistrationNumber || '')
        .replaceAll('${gstRegistrationState}', transactionInfo.gstRegistrationState || '')
        .replaceAll('${paymentMode}', transactionInfo.paymentMode)
        .replaceAll('${alterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${masterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${voucherType}', transactionInfo.voucherType || '')
        .replaceAll('${voucherSeries}', transactionInfo.voucherSeries || 'Default')
        .replaceAll('${splitRefData}', wholeBankPaymentSplitEntries || '')
        .replaceAll('${partyDeemPositive}', partyDeemPositive || '')
        .replaceAll('${bankDeemPositive}', bankDeemPositive || '');

      return CommonUtils.sanitizeXmlText(parsedXml);
    } catch (error) {
      await this.bankTransactionRepository.update({ id: transactionId }, { isTallyProcessing: false });
      throw error;
    }
  }

  async findBankTransactionInfo(transactionId: number, companyId: number): Promise<BankTransaction> {
    if (!transactionId) {
      throw new ConflictException(responseMessage.requiredField('transactionId'));
    }
    /** Find bank transaction info */
    const transactionInfo = await this.bankTransactionRepository.findOne({
      where: { id: transactionId, companyId },
      relations: {
        company: true,
        createdByUser: true,
        bankSetOff: true,
        bankSplitEntry: {
          bankSetOff: true, // Include bank_set_off inside bankSplitEntry
        },
        bankFile: { bank: true }, // Ensure bank is fetched inside bankFile
      },
    });

    if (!transactionInfo) {
      throw new ConflictException(responseMessage.notFoundMessage('transactionInfo'));
    }

    if (transactionInfo.processStatus === EBankFileStatus.ARCHIVED) {
      throw new ConflictException(responseMessage.canNotPushAgain());
    }

    if (transactionInfo.isTallyProcessing) {
      throw new ConflictException(responseMessage.processing('transaction'));
    }

    await this.bankTransactionRepository.update({ id: transactionId }, { isTallyProcessing: true });

    return transactionInfo;
  }

  async updateBankTransactionAfterTallyResponse(transactionId: number, errorMsg: string, client: AuthenticatedSocket) {
    if (transactionId) {
      const update = {
        processStatus: EBankFileStatus.ARCHIVED,
        updatedBy: client.userDetails.userId,
        updatedByIp: client.userDetails.userIpAddress,
        errorMsg: null,
        isTallyProcessing: false,
      };
      if (errorMsg) {
        update.errorMsg = errorMsg;
        update.processStatus = EBankFileStatus.ERROR_FROM_TALLY;
      }

      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();

      try {
        /** Start db transaction */
        await queryRunner.startTransaction();

        /** Update Bank Transaction */
        await queryRunner.manager.update(BankTransaction, { id: transactionId }, update);

        /** Update Bank Transaction Setoff And Split Entry */
        if (!errorMsg) {
          await Promise.all([
            queryRunner.manager.update(BankSetOff, { bankTransactionId: transactionId }, { isArchived: true }),
            queryRunner.manager.update(BankSplitEntry, { bankTransactionId: transactionId }, { isArchived: true }),
          ]);
        }

        /** Commit db transaction */
        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        await queryRunner.release();
      }
    }
  }
}

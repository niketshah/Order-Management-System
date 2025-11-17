import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import moment from 'moment';
import { SocketConstants } from 'src/common/constants/socket.constant';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { Expense } from 'src/entities/expense.entity';
import { AuthenticatedSocket, ITallyCompanyModel } from 'src/gateways/gateway.adapter';
import { Repository } from 'typeorm';
import { SocketUtilityHelperService } from './socket-utility.helper.service';
import { EEventType, EExpenseProcessStatus, EInvoiceSource } from 'src/common/utilities/db.utils';
import { SQSUtils } from 'src/common/utilities/sqs.utils';

@Injectable()
export class ExpenseSocketHelperService {
  constructor(
    private readonly socketUtilityHelperService: SocketUtilityHelperService,

    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
  ) {}

  //Handle Create Expense Without item
  async handleCreateExpenseWithoutItem(myJsonObject: any, xmlText: string, tallySelectedCompany: ITallyCompanyModel, clientDetails: AuthenticatedSocket) {
    const expenseId = myJsonObject.expenseId;
    try {
      /** Find expense info */
      const expenseInfo = await this.findExpenseInfo(expenseId, clientDetails.companyId);

      const xmlTextList = await this.socketUtilityHelperService.findTallyXmlText([
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_DETAILS_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ADD_DETAILS_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ROUND_OFF_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_GST_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TDS_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TCS_TAG,
      ]);

      /** Parse Expense Details */
      let wholeExpenseDetailTagXml = '';
      let wholeExpenseGstTagXml = '';
      if (expenseInfo.expenseDetails?.length) {
        const isBulkExpense = expenseInfo.source === EInvoiceSource.BULK;
        expenseInfo.expenseDetails.forEach(item => {
          const expenseDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_DETAILS_TAG)?.['xmlText'];
          if (expenseDetailTagXml) {
            wholeExpenseDetailTagXml += expenseDetailTagXml
              .replaceAll('${purchaseExpenseLedger}', item.purchaseExpenseLedger || '')
              .replaceAll('${description}', CommonUtils.buildUserDescriptionXML(item.description, true) || '')
              .replaceAll('${amount}', (item.amount * -1)?.toString() || '');
          }
          if (isBulkExpense) {
            const expenseGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_GST_TAG)?.['xmlText'];
            if (expenseGstTagXml) {
              if (item.IGSTLedger && item.IGSTAmount) {
                wholeExpenseGstTagXml += expenseGstTagXml
                  .replaceAll('${ledgerName}', item.IGSTLedger || '')
                  .replaceAll('${amount}', (item.IGSTAmount < 0 ? Math.abs(item.IGSTAmount) : item.IGSTAmount * -1).toString() || '');
              }
              if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
                wholeExpenseGstTagXml += expenseGstTagXml
                  .replaceAll('${ledgerName}', item.CGSTLedger || '')
                  .replaceAll('${amount}', (item.CGSTAmount < 0 ? Math.abs(item.CGSTAmount) : item.CGSTAmount * -1)?.toString() || '');

                wholeExpenseGstTagXml += expenseGstTagXml
                  .replaceAll('${ledgerName}', item.SGSTLedger || '')
                  .replaceAll('${amount}', (item.SGSTAmount < 0 ? Math.abs(item.SGSTAmount) : item.SGSTAmount * -1)?.toString() || '');
              }
            }
          }
        });
      }

      /** Parse Expense Add Item Details */
      let wholeExpenseAddItemDetailTagXml = '';
      if (expenseInfo.expenseAddItemDetails?.length) {
        expenseInfo.expenseAddItemDetails.map(item => {
          const expenseAddItemDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ADD_DETAILS_TAG)?.['xmlText'];
          if (expenseAddItemDetailTagXml) {
            wholeExpenseAddItemDetailTagXml += expenseAddItemDetailTagXml
              .replaceAll('${ledgerName}', item.ledgerName || '')
              .replaceAll('${amount}', (item.amount < 0 ? Math.abs(item.amount) : item.amount * -1).toString() || '')
              .replaceAll('${isDemmePositive}', 'Yes')
              .replaceAll('${isLasteDemmePositive}', 'Yes');
          }
        });
      }

      /** Parse Expense GST */
      if (expenseInfo.expenseGstDetails?.length && expenseInfo.source !== EInvoiceSource.BULK) {
        expenseInfo.expenseGstDetails.map(item => {
          const expenseGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_GST_TAG)?.['xmlText'];
          if (expenseGstTagXml) {
            if (item.IGSTLedger && item.IGSTAmount) {
              wholeExpenseGstTagXml += expenseGstTagXml
                .replaceAll('${ledgerName}', item.IGSTLedger || '')
                .replaceAll('${amount}', (item.IGSTAmount < 0 ? Math.abs(item.IGSTAmount) : item.IGSTAmount * -1).toString() || '');
            }
            if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
              wholeExpenseGstTagXml += expenseGstTagXml
                .replaceAll('${ledgerName}', item.CGSTLedger || '')
                .replaceAll('${amount}', (item.CGSTAmount < 0 ? Math.abs(item.CGSTAmount) : item.CGSTAmount * -1)?.toString() || '');

              wholeExpenseGstTagXml += expenseGstTagXml
                .replaceAll('${ledgerName}', item.SGSTLedger || '')
                .replaceAll('${amount}', (item.SGSTAmount < 0 ? Math.abs(item.SGSTAmount) : item.SGSTAmount * -1)?.toString() || '');
            }
          }
        });
      }

      /** Parse Expense TCS */
      let wholeExpenseTCSTagXml = '';
      if (expenseInfo.expenseTcsDetails?.length) {
        expenseInfo.expenseTcsDetails.map(item => {
          const expenseTCSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TCS_TAG)?.['xmlText'];
          if (expenseTCSTagXml) {
            wholeExpenseTCSTagXml += expenseTCSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', (item.amount < 0 ? Math.abs(item.amount) : item.amount * -1)?.toString() || '')
              .replaceAll('${isDemmePositive}', 'Yes')
              .replaceAll('${isLasteDemmePositive}', 'Yes');
          }
        });
      }

      /** Parse Expense TDS */
      let wholeExpenseTDSTagXml = '';
      if (expenseInfo.expenseTdsDetails?.length) {
        expenseInfo.expenseTdsDetails.map(item => {
          const expenseTDSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TDS_TAG)?.['xmlText'];
          if (expenseTDSTagXml) {
            wholeExpenseTDSTagXml += expenseTDSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', item.amount?.toString() || '')
              .replaceAll('${isDemmePositive}', 'Yes')
              .replaceAll('${isLasteDemmePositive}', 'Yes');
          }
        });
      }

      /** Parse Expense Round off ledger */
      let wholeExpenseRoundOffTagXml = '';
      if (expenseInfo.roundOfLedger && expenseInfo.roundOfAmount) {
        const expenseRoundOffTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ROUND_OFF_TAG)?.['xmlText'];
        if (expenseRoundOffTagXml) {
          wholeExpenseRoundOffTagXml += expenseRoundOffTagXml
            .replaceAll('${roundOfLedger}', expenseInfo.roundOfLedger || '')
            .replaceAll('${roundOfAmount}', (expenseInfo.roundOfAmount < 0 ? Math.abs(expenseInfo.roundOfAmount) : expenseInfo.roundOfAmount * -1).toString() || '')
            .replaceAll('${isDemmePositive}', 'Yes')
            .replaceAll('${isLasteDemmePositive}', 'Yes');
        }
      }
      //Narration
      let wholeExpenseNarrationTagXml = '';
      wholeExpenseNarrationTagXml = await this.socketUtilityHelperService.generateNarration(expenseInfo, 'expense', clientDetails);

      const parsedXml = xmlText
        .replaceAll('${randomRemoteId}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${randomVchKey}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${tallyCompanyGUID}', tallySelectedCompany?.tallyGuid || '')
        .replaceAll('${tallyCompanyName}', tallySelectedCompany?.tallyCompanyName || '')
        .replaceAll('${invoiceDate}', expenseInfo.invoiceDate ? moment(expenseInfo.invoiceDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${voucherDate}', expenseInfo.voucherDate ? moment(expenseInfo.voucherDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${narration}', wholeExpenseNarrationTagXml)
        .replaceAll('${partyName}', expenseInfo.partyName || '')
        .replaceAll('${partyMailingAddress}', expenseInfo.partyMailingAddress || '')
        .replaceAll('${partyAddressLine1}', expenseInfo.partyAddressLine1 || '')
        .replaceAll('${partyAddressLine2}', expenseInfo.partyAddressLine2 || '')
        .replaceAll('${partyAddressLine3}', expenseInfo.partyAddressLine3 || '')
        .replaceAll('${partyAddressLine4}', expenseInfo.partyAddressLine4 || '')
        .replaceAll('${partyAddressLine5}', expenseInfo.partyAddressLine5 || '')
        .replaceAll('${partyPinCode}', expenseInfo.partyPinCode || '')
        .replaceAll('${state}', expenseInfo.state || '')
        .replaceAll('${partyCountry}', expenseInfo.partyCountry || '')
        .replaceAll('${partyGstRegistrationType}', expenseInfo.partyGstRegistrationType || '')
        .replaceAll('${companyGstRegistrationType}', expenseInfo.companyGstRegistrationType || '')
        .replaceAll('${partyGSTIN}', expenseInfo.partyGSTIN || '')
        .replaceAll('${isCostCenter}', expenseInfo.costCenter ? 'Yes' : 'No')
        .replaceAll('${costCenter}', expenseInfo.costCenter || '')
        .replaceAll('${gstRegistration}', expenseInfo.gstRegistration || '')
        .replaceAll('${gstRegistrationNumber}', expenseInfo.gstRegistrationNumber || '')
        .replaceAll('${gstRegistrationPOS}', expenseInfo.gstRegistrationPOS || '')
        .replaceAll('${gstRegistrationState}', expenseInfo.gstRegistrationState || '')
        .replaceAll('${voucherType}', expenseInfo.voucherType || 'Purchase')
        .replaceAll('${voucherNumberSerial}', expenseInfo.voucherNumberSerial || '')
        .replaceAll('${partyLedger}', expenseInfo.partyLedger || '')
        .replaceAll('${voucherNumber}', expenseInfo.voucherNumber || '')
        .replaceAll('${invoiceNo}', expenseInfo.invoiceNo || '')
        .replaceAll('${alterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${masterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${grandTotal}', (expenseInfo.grandTotal - expenseInfo.TDS).toString() || '')
        .replaceAll('${expenseDetails}', wholeExpenseDetailTagXml)
        .replaceAll('${expenseAddItemDetails}', wholeExpenseAddItemDetailTagXml)
        .replaceAll('${expenseGstDetails}', wholeExpenseGstTagXml)
        .replaceAll('${expenseTcsDetails}', wholeExpenseTCSTagXml)
        .replaceAll('${expenseTdsDetails}', wholeExpenseTDSTagXml)
        .replaceAll('${roundOfLedger}', wholeExpenseRoundOffTagXml)
        .replaceAll('${costCenterData}', '');

      return CommonUtils.sanitizeXmlText(parsedXml);
    } catch (error) {
      await this.expenseRepository.update({ id: expenseId }, { isTallyProcessing: false });
      throw error;
    }
  }

  //Handle Create Expense With Items
  async handleCreateExpenseWithItem(myJsonObject: any, xmlText: string, tallySelectedCompany: ITallyCompanyModel, clientDetails: AuthenticatedSocket) {
    const expenseId = myJsonObject.expenseId;
    try {
      /** Find expense info */
      const expenseInfo = await this.findExpenseInfo(expenseId, clientDetails.companyId);

      const xmlTextList = await this.socketUtilityHelperService.findTallyXmlText([
        SocketConstants.XML_FILE_TYPE.EXPENSE_WITH_ITEM_STOCK_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ADD_DETAILS_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ROUND_OFF_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_GST_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TDS_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TCS_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_JOURNAL_LEDGER_GST_TAG,
      ]);
      let wholeExpenseGstTagXml = '';
      let wholeExpenseDetailTagXml = '';
      let wholeExpenseAddItemDetailTagXml = '';
      if (expenseInfo.expenseDetails?.length) {
        expenseInfo.expenseDetails.map(item => {
          const expenseDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WITH_ITEM_STOCK_TAG)?.['xmlText'];
          const expenseDetailGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_JOURNAL_LEDGER_GST_TAG)?.['xmlText'];

          if (expenseInfo.source !== EInvoiceSource.BULK) {
            if (expenseDetailTagXml) {
              let gstTagXml = '';
              if (expenseDetailGstTagXml) {
                const sgstRate = item.SGSTRate || 0;
                const igstRate = item.IGSTRate || 0;
                const cgstRate = item.CGSTRate || 0;
                const sgstGstRate = sgstRate > 0 ? sgstRate : igstRate > 0 ? igstRate / 2 : 0;
                const cgstGstRate = cgstRate > 0 ? cgstRate : igstRate > 0 ? igstRate / 2 : 0;
                const igstGstRate = igstRate > 0 ? igstRate : cgstRate > 0 && sgstRate > 0 ? cgstRate + sgstRate : 0;
                gstTagXml += expenseDetailGstTagXml
                  .replaceAll('${cgstRate}', cgstGstRate?.toString() || '0')
                  .replaceAll('${sgstRate}', sgstGstRate?.toString() || '0')
                  .replaceAll('${igstRate}', igstGstRate?.toString() || '0');
              }
              wholeExpenseDetailTagXml += expenseDetailTagXml
                .replaceAll('${stockItemLedger}', item.stockItemLedger || '')
                .replaceAll('${taxabilityType}', item.taxabilityType || '')
                .replaceAll('${stockItemUnit}', item.stockItemUnit || '&#4; Not Applicable')
                .replaceAll('${description}', CommonUtils.buildUserDescriptionXML(item.description, false) || '')
                .replaceAll('${rate}', item.rate?.toString() || '')
                .replaceAll('${amount}', item.amount?.toString() || '')
                .replaceAll('${quantity}', item.quantity?.toString() || '')
                .replaceAll('${discount}', item.discount?.toString() || '')
                .replaceAll('${hasDiscount}', item.discount > 0 ? 'Yes' : 'No')
                .replaceAll('${ledgerName}', expenseInfo.purchaseExpenseLedger || '')
                .replaceAll('${costCenterData}', '')
                .replaceAll('${itcIneligible}', item.isItcInEligible ? '&#4; Applicable' : '&#4; Not Applicable')
                .replaceAll('${reverseChargeApplicable}', item.isRcmApplicable ? '&#4; Applicable' : '&#4; Not Applicable')
                .replaceAll('${gstData}', gstTagXml);
            }
          } else {
            if (item.quantity) {
              if (expenseDetailTagXml) {
                let gstTagXml = '';
                if (expenseDetailGstTagXml) {
                  const sgstRate = item.SGSTRate || 0;
                  const igstRate = item.IGSTRate || 0;
                  const cgstRate = item.CGSTRate || 0;
                  const sgstGstRate = sgstRate > 0 ? sgstRate : igstRate > 0 ? igstRate / 2 : 0;
                  const cgstGstRate = cgstRate > 0 ? cgstRate : igstRate > 0 ? igstRate / 2 : 0;
                  const igstGstRate = igstRate > 0 ? igstRate : cgstRate > 0 && sgstRate > 0 ? cgstRate + sgstRate : 0;
                  gstTagXml += expenseDetailGstTagXml
                    .replaceAll('${cgstRate}', cgstGstRate?.toString() || '0')
                    .replaceAll('${sgstRate}', sgstGstRate?.toString() || '0')
                    .replaceAll('${igstRate}', igstGstRate?.toString() || '0');
                }
                wholeExpenseDetailTagXml += expenseDetailTagXml
                  .replaceAll('${stockItemLedger}', item.stockItemLedger || '')
                  .replaceAll('${taxabilityType}', item.taxabilityType || '')
                  .replaceAll('${stockItemUnit}', item.stockItemUnit || '&#4; Not Applicable')
                  .replaceAll('${description}', CommonUtils.buildUserDescriptionXML(item.description, false) || '')
                  .replaceAll('${rate}', item.rate?.toString() || '')
                  .replaceAll('${amount}', item.amount?.toString() || '')
                  .replaceAll('${quantity}', item.quantity?.toString() || '')
                  .replaceAll('${discount}', item.discount?.toString() || '')
                  .replaceAll('${hasDiscount}', item.discount > 0 ? 'Yes' : 'No')
                  .replaceAll('${ledgerName}', expenseInfo.purchaseExpenseLedger || '')
                  .replaceAll('${costCenterData}', '')
                  .replaceAll('${itcIneligible}', item.isItcInEligible ? '&#4; Applicable' : '&#4; Not Applicable')
                  .replaceAll('${reverseChargeApplicable}', item.isRcmApplicable ? '&#4; Applicable' : '&#4; Not Applicable')
                  .replaceAll('${gstData}', gstTagXml);
              }

              const expenseGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_GST_TAG)?.['xmlText'];
              if (expenseGstTagXml) {
                if (item.IGSTLedger && item.IGSTAmount) {
                  wholeExpenseGstTagXml += expenseGstTagXml
                    .replaceAll('${ledgerName}', item.IGSTLedger || '')
                    .replaceAll('${amount}', (item.IGSTAmount < 0 ? Math.abs(item.IGSTAmount) : item.IGSTAmount * -1)?.toString() || '');
                }
                if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
                  wholeExpenseGstTagXml += expenseGstTagXml
                    .replaceAll('${ledgerName}', item.CGSTLedger || '')
                    .replaceAll('${amount}', (item.CGSTAmount < 0 ? Math.abs(item.CGSTAmount) : item.CGSTAmount * -1)?.toString() || '');
                  wholeExpenseGstTagXml += expenseGstTagXml
                    .replaceAll('${ledgerName}', item.SGSTLedger || '')
                    .replaceAll('${amount}', (item.SGSTAmount < 0 ? Math.abs(item.SGSTAmount) : item.SGSTAmount * -1)?.toString() || '');
                }
              }
            } else {
              const expenseAddItemDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ADD_DETAILS_TAG)?.['xmlText'];
              if (expenseAddItemDetailTagXml) {
                wholeExpenseAddItemDetailTagXml += expenseAddItemDetailTagXml
                  .replaceAll('${ledgerName}', item.purchaseExpenseLedger || '')
                  .replaceAll('${amount}', (item.amount < 0 ? Math.abs(item.amount) : item.amount * -1).toString() || '')
                  .replaceAll('${isDemmePositive}', 'Yes')
                  .replaceAll('${isLasteDemmePositive}', 'Yes');
              }
              const expenseGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_GST_TAG)?.['xmlText'];
              if (expenseGstTagXml) {
                if (item.IGSTLedger && item.IGSTAmount) {
                  wholeExpenseGstTagXml += expenseGstTagXml
                    .replaceAll('${ledgerName}', item.IGSTLedger || '')
                    .replaceAll('${amount}', (item.IGSTAmount < 0 ? Math.abs(item.IGSTAmount) : item.IGSTAmount * -1)?.toString() || '');
                }
                if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
                  wholeExpenseGstTagXml += expenseGstTagXml
                    .replaceAll('${ledgerName}', item.CGSTLedger || '')
                    .replaceAll('${amount}', (item.CGSTAmount < 0 ? Math.abs(item.CGSTAmount) : item.CGSTAmount * -1)?.toString() || '');
                  wholeExpenseGstTagXml += expenseGstTagXml
                    .replaceAll('${ledgerName}', item.SGSTLedger || '')
                    .replaceAll('${amount}', (item.SGSTAmount < 0 ? Math.abs(item.SGSTAmount) : item.SGSTAmount * -1)?.toString() || '');
                }
              }
            }
          }
        });
      }

      /** Parse Expense Add Item Details */

      if (expenseInfo.expenseAddItemDetails?.length) {
        expenseInfo.expenseAddItemDetails.map(item => {
          const expenseAddItemDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ADD_DETAILS_TAG)?.['xmlText'];
          if (expenseAddItemDetailTagXml) {
            wholeExpenseAddItemDetailTagXml += expenseAddItemDetailTagXml
              .replaceAll('${ledgerName}', item.ledgerName || '')
              .replaceAll('${amount}', (item.amount < 0 ? Math.abs(item.amount) : item.amount * -1).toString() || '')
              .replaceAll('${isDemmePositive}', 'Yes')
              .replaceAll('${isLasteDemmePositive}', 'Yes');
          }
        });
      }

      /** Parse Expense GST */

      if (expenseInfo.expenseGstDetails?.length) {
        expenseInfo.expenseGstDetails.map(item => {
          const expenseGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_GST_TAG)?.['xmlText'];
          if (expenseGstTagXml) {
            if (item.IGSTLedger && item.IGSTAmount) {
              wholeExpenseGstTagXml += expenseGstTagXml
                .replaceAll('${ledgerName}', item.IGSTLedger || '')
                .replaceAll('${amount}', (item.IGSTAmount < 0 ? Math.abs(item.IGSTAmount) : item.IGSTAmount * -1)?.toString() || '');
            }
            if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
              wholeExpenseGstTagXml += expenseGstTagXml
                .replaceAll('${ledgerName}', item.CGSTLedger || '')
                .replaceAll('${amount}', (item.CGSTAmount < 0 ? Math.abs(item.CGSTAmount) : item.CGSTAmount * -1)?.toString() || '');
              wholeExpenseGstTagXml += expenseGstTagXml
                .replaceAll('${ledgerName}', item.SGSTLedger || '')
                .replaceAll('${amount}', (item.SGSTAmount < 0 ? Math.abs(item.SGSTAmount) : item.SGSTAmount * -1)?.toString() || '');
            }
          }
        });
      }

      /** Parse Expense TCS */
      let wholeExpenseTCSTagXml = '';
      if (expenseInfo.expenseTcsDetails?.length) {
        expenseInfo.expenseTcsDetails.map(item => {
          const expenseTCSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TCS_TAG)?.['xmlText'];
          if (expenseTCSTagXml) {
            wholeExpenseTCSTagXml += expenseTCSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', (item.amount * -1)?.toString() || '')
              .replaceAll('${isDemmePositive}', 'Yes')
              .replaceAll('${isLasteDemmePositive}', 'Yes');
          }
        });
      }

      /** Parse Expense TDS */
      let wholeExpenseTDSTagXml = '';
      if (expenseInfo.expenseTdsDetails?.length) {
        expenseInfo.expenseTdsDetails.map(item => {
          const expenseTDSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TDS_TAG)?.['xmlText'];
          if (expenseTDSTagXml) {
            wholeExpenseTDSTagXml += expenseTDSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', item.amount?.toString() || '')
              .replaceAll('${isDemmePositive}', 'Yes')
              .replaceAll('${isLasteDemmePositive}', 'Yes');
          }
        });
      }

      /** Parse Expense Round off ledger */
      let wholeExpenseRoundOffTagXml = '';
      if (expenseInfo.roundOfLedger && expenseInfo.roundOfAmount) {
        const expenseRoundOffTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ROUND_OFF_TAG)?.['xmlText'];
        if (expenseRoundOffTagXml) {
          wholeExpenseRoundOffTagXml += expenseRoundOffTagXml
            .replaceAll('${roundOfLedger}', expenseInfo.roundOfLedger || '')
            .replaceAll('${roundOfAmount}', (expenseInfo.roundOfAmount < 0 ? Math.abs(expenseInfo.roundOfAmount) : expenseInfo.roundOfAmount * -1).toString() || '')
            .replaceAll('${isDemmePositive}', 'Yes')
            .replaceAll('${isLasteDemmePositive}', 'Yes');
        }
      }

      let wholeExpenseNarrationTagXml = '';
      wholeExpenseNarrationTagXml = await this.socketUtilityHelperService.generateNarration(expenseInfo, 'expense', clientDetails);

      const parsedXml = xmlText

        .replaceAll('${randomRemoteId}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${randomVchKey}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${tallyCompanyGUID}', tallySelectedCompany?.tallyGuid || '')
        .replaceAll('${tallyCompanyName}', tallySelectedCompany?.tallyCompanyName || '')
        .replaceAll('${invoiceDate}', expenseInfo.invoiceDate ? moment(expenseInfo.invoiceDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${voucherDate}', expenseInfo.voucherDate ? moment(expenseInfo.voucherDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${narration}', wholeExpenseNarrationTagXml)
        .replaceAll('${partyName}', expenseInfo.partyName || '')
        .replaceAll('${partyMailingAddress}', expenseInfo.partyMailingAddress || '')
        .replaceAll('${partyAddressLine1}', expenseInfo.partyAddressLine1 || '')
        .replaceAll('${partyAddressLine2}', expenseInfo.partyAddressLine2 || '')
        .replaceAll('${partyAddressLine3}', expenseInfo.partyAddressLine3 || '')
        .replaceAll('${partyAddressLine4}', expenseInfo.partyAddressLine4 || '')
        .replaceAll('${partyAddressLine5}', expenseInfo.partyAddressLine5 || '')
        .replaceAll('${partyPinCode}', expenseInfo.partyPinCode || '')
        .replaceAll('${state}', expenseInfo.state || '')
        .replaceAll('${partyCountry}', expenseInfo.partyCountry || '')
        .replaceAll('${partyGstRegistrationType}', expenseInfo.partyGstRegistrationType || '')
        .replaceAll('${companyGstRegistrationType}', expenseInfo.companyGstRegistrationType || '')
        .replaceAll('${partyGSTIN}', expenseInfo.partyGSTIN || '')
        .replaceAll('${gstRegistration}', expenseInfo.gstRegistration || '')
        .replaceAll('${gstRegistrationNumber}', expenseInfo.gstRegistrationNumber || '')
        .replaceAll('${gstRegistrationPOS}', expenseInfo.gstRegistrationPOS || '')
        .replaceAll('${gstRegistrationState}', expenseInfo.gstRegistrationState || '')
        .replaceAll('${voucherType}', expenseInfo.voucherType || 'Purchase')
        .replaceAll('${voucherNumberSerial}', expenseInfo.voucherNumberSerial || '')
        .replaceAll('${partyLedger}', expenseInfo.partyLedger || '')
        .replaceAll('${voucherNumber}', expenseInfo.voucherNumber || '')
        .replaceAll('${invoiceNo}', expenseInfo.invoiceNo || '')
        .replaceAll('${alterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${masterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${grandTotal}', (expenseInfo.grandTotal - expenseInfo.TDS).toString() || '')
        .replaceAll('${expenseDetails}', wholeExpenseDetailTagXml)
        .replaceAll('${expenseAddItemDetails}', wholeExpenseAddItemDetailTagXml)
        .replaceAll('${expenseGstDetails}', wholeExpenseGstTagXml)
        .replaceAll('${expenseTcsDetails}', wholeExpenseTCSTagXml)
        .replaceAll('${expenseTdsDetails}', wholeExpenseTDSTagXml)
        .replaceAll('${roundOfLedger}', wholeExpenseRoundOffTagXml)
        .replaceAll('${isCostCenter}', expenseInfo.costCenter ? 'Yes' : 'No')
        .replaceAll('${costCenter}', expenseInfo.costCenter || '')
        .replaceAll('${costCenterData}', '');

      return CommonUtils.sanitizeXmlText(parsedXml);
    } catch (error) {
      await this.expenseRepository.update({ id: expenseId }, { isTallyProcessing: false });
      throw error;
    }
  }

  // Handle Create Expense Journal
  async handleCreateExpenseJournal(myJsonObject: any, xmlText: string, tallySelectedCompany: ITallyCompanyModel, clientDetails: AuthenticatedSocket) {
    const expenseId = myJsonObject.expenseId;
    try {
      /** Find expense info */
      const expenseInfo = await this.findExpenseInfo(expenseId, clientDetails.companyId);

      const xmlTextList = await this.socketUtilityHelperService.findTallyXmlText([
        SocketConstants.XML_FILE_TYPE.EXPENSE_JOURNAL_LEDGER_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ADD_DETAILS_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ROUND_OFF_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_GST_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TDS_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TCS_TAG,
        SocketConstants.XML_FILE_TYPE.EXPENSE_JOURNAL_LEDGER_GST_TAG,
      ]);

      let wholeExpenseGstTagXml = '';
      let wholeExpenseDetailTagXml = '';
      if (expenseInfo.expenseDetails?.length) {
        expenseInfo.expenseDetails.forEach(item => {
          const expenseDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_JOURNAL_LEDGER_TAG)?.['xmlText'];
          const expenseDetailGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_JOURNAL_LEDGER_GST_TAG)?.['xmlText'];
          if (expenseDetailTagXml) {
            let gstTagXml = '';
            if (expenseDetailGstTagXml) {
              const sgstRate = item.SGSTRate || 0;
              const igstRate = item.IGSTRate || 0;
              const cgstRate = item.CGSTRate || 0;
              const sgstGstRate = sgstRate > 0 ? sgstRate : igstRate > 0 ? igstRate / 2 : 0;
              const cgstGstRate = cgstRate > 0 ? cgstRate : igstRate > 0 ? igstRate / 2 : 0;
              const igstGstRate = igstRate > 0 ? igstRate : cgstRate > 0 && sgstRate > 0 ? cgstRate + sgstRate : 0;
              gstTagXml += expenseDetailGstTagXml
                .replaceAll('${cgstRate}', cgstGstRate?.toString() || '0')
                .replaceAll('${sgstRate}', sgstGstRate?.toString() || '0')
                .replaceAll('${igstRate}', igstGstRate?.toString() || '0');
            }
            wholeExpenseDetailTagXml += expenseDetailTagXml
              .replaceAll('${purchaseExpenseLedger}', item.purchaseExpenseLedger || '')
              .replaceAll('${description}', CommonUtils.buildUserDescriptionXML(item.description, true) || '')
              .replaceAll('${amount}', item.amount?.toString() || '')
              .replaceAll('${costCenterData}', '')
              .replaceAll('${gstData}', gstTagXml)
              .replaceAll('${itcIneligible}', item.isItcInEligible ? '&#4; Applicable' : '&#4; Not Applicable')
              .replaceAll('${reverseChargeApplicable}', item.isRcmApplicable ? '&#4; Applicable' : '&#4; Not Applicable')
              .replaceAll('${taxabilityType}', item.taxabilityType || '');

            if (expenseInfo.source === EInvoiceSource.BULK) {
              const expenseGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_GST_TAG)?.['xmlText'];
              if (expenseGstTagXml) {
                if (item.IGSTLedger && item.IGSTAmount) {
                  wholeExpenseGstTagXml += expenseGstTagXml
                    .replaceAll('${ledgerName}', item.IGSTLedger || '')
                    .replaceAll('${amount}', (item.IGSTAmount < 0 ? Math.abs(item.IGSTAmount) : item.IGSTAmount * -1)?.toString() || '');
                }
                if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
                  wholeExpenseGstTagXml += expenseGstTagXml
                    .replaceAll('${ledgerName}', item.CGSTLedger || '')
                    .replaceAll('${amount}', (item.CGSTAmount < 0 ? Math.abs(item.CGSTAmount) : item.CGSTAmount * -1)?.toString() || '');
                  wholeExpenseGstTagXml += expenseGstTagXml
                    .replaceAll('${ledgerName}', item.SGSTLedger || '')
                    .replaceAll('${amount}', (item.SGSTAmount < 0 ? Math.abs(item.SGSTAmount) : item.SGSTAmount * -1)?.toString() || '');
                }
              }
            }
          }
        });
      }
      /** Parse Expense Add Item Details */
      let wholeExpenseAddItemDetailTagXml = '';
      if (expenseInfo.expenseAddItemDetails?.length) {
        expenseInfo.expenseAddItemDetails.map(item => {
          const expenseAddItemDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ADD_DETAILS_TAG)?.['xmlText'];
          if (expenseAddItemDetailTagXml) {
            const amount = item.amount < 0 ? Math.abs(item.amount) : item.amount * -1;
            wholeExpenseAddItemDetailTagXml += expenseAddItemDetailTagXml
              .replaceAll('${ledgerName}', item.ledgerName || '')
              .replaceAll('${amount}', amount.toString() || '')
              .replaceAll('${isDemmePositive}', amount < 0 ? 'Yes' : 'No')
              .replaceAll('${isLasteDemmePositive}', amount < 0 ? 'Yes' : 'No');
          }
        });
      }

      /** Parse Expense GST */

      if (expenseInfo.expenseGstDetails?.length) {
        expenseInfo.expenseGstDetails.map(item => {
          const expenseGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_GST_TAG)?.['xmlText'];
          if (expenseGstTagXml) {
            if (item.IGSTLedger && item.IGSTAmount) {
              wholeExpenseGstTagXml += expenseGstTagXml
                .replaceAll('${ledgerName}', item.IGSTLedger || '')
                .replaceAll('${amount}', (item.IGSTAmount < 0 ? Math.abs(item.IGSTAmount) : item.IGSTAmount * -1)?.toString() || '');
            }
            if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
              wholeExpenseGstTagXml += expenseGstTagXml
                .replaceAll('${ledgerName}', item.CGSTLedger || '')
                .replaceAll('${amount}', (item.CGSTAmount < 0 ? Math.abs(item.CGSTAmount) : item.CGSTAmount * -1)?.toString() || '');
              wholeExpenseGstTagXml += expenseGstTagXml
                .replaceAll('${ledgerName}', item.SGSTLedger || '')
                .replaceAll('${amount}', (item.SGSTAmount < 0 ? Math.abs(item.SGSTAmount) : item.SGSTAmount * -1)?.toString() || '');
            }
          }
        });
      }

      /** Parse Expense TCS */
      let wholeExpenseTCSTagXml = '';
      if (expenseInfo.expenseTcsDetails?.length) {
        expenseInfo.expenseTcsDetails.map(item => {
          const expenseTCSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TCS_TAG)?.['xmlText'];
          if (expenseTCSTagXml) {
            wholeExpenseTCSTagXml += expenseTCSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', (item.amount * -1)?.toString() || '')
              .replaceAll('${isDemmePositive}', 'Yes')
              .replaceAll('${isLasteDemmePositive}', 'Yes');
          }
        });
      }

      /** Parse Expense TDS */
      let wholeExpenseTDSTagXml = '';
      if (expenseInfo.expenseTdsDetails?.length) {
        expenseInfo.expenseTdsDetails.map(item => {
          const expenseTDSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_TDS_TAG)?.['xmlText'];
          if (expenseTDSTagXml) {
            wholeExpenseTDSTagXml += expenseTDSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', item.amount?.toString() || '')
              .replaceAll('${isDemmePositive}', 'No')
              .replaceAll('${isLasteDemmePositive}', 'No');
          }
        });
      }

      /** Parse Expense Round off ledger */
      let wholeExpenseRoundOffTagXml = '';
      if (expenseInfo.roundOfLedger && expenseInfo.roundOfAmount) {
        const expenseRoundOffTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.EXPENSE_WO_ITEM_ROUND_OFF_TAG)?.['xmlText'];
        if (expenseRoundOffTagXml) {
          const roundOfAmount = expenseInfo.roundOfAmount < 0 ? Math.abs(expenseInfo.roundOfAmount) : expenseInfo.roundOfAmount * -1;
          wholeExpenseRoundOffTagXml += expenseRoundOffTagXml
            .replaceAll('${roundOfLedger}', expenseInfo.roundOfLedger || '')
            .replaceAll('${roundOfAmount}', roundOfAmount.toString() || '')
            .replaceAll('${isDemmePositive}', roundOfAmount < 0 ? 'Yes' : 'No')
            .replaceAll('${isLasteDemmePositive}', roundOfAmount < 0 ? 'Yes' : 'No');
        }
      }

      //Narration
      let wholeExpenseNarrationTagXml = '';
      wholeExpenseNarrationTagXml = await this.socketUtilityHelperService.generateNarration(expenseInfo, 'expense', clientDetails);

      const parsedXml = xmlText
        .replaceAll('${randomRemoteId}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${randomVchKey}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${tallyCompanyGUID}', tallySelectedCompany?.tallyGuid || '')
        .replaceAll('${tallyCompanyName}', tallySelectedCompany?.tallyCompanyName || '')
        .replaceAll('${invoiceDate}', expenseInfo.invoiceDate ? moment(expenseInfo.invoiceDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${voucherDate}', expenseInfo.voucherDate ? moment(expenseInfo.voucherDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${narration}', wholeExpenseNarrationTagXml)
        .replaceAll('${partyName}', expenseInfo.partyName || '')
        .replaceAll('${partyMailingAddress}', expenseInfo.partyMailingAddress || '')
        .replaceAll('${partyAddressLine1}', expenseInfo.partyAddressLine1 || '')
        .replaceAll('${partyAddressLine2}', expenseInfo.partyAddressLine2 || '')
        .replaceAll('${partyAddressLine3}', expenseInfo.partyAddressLine3 || '')
        .replaceAll('${partyAddressLine4}', expenseInfo.partyAddressLine4 || '')
        .replaceAll('${partyAddressLine5}', expenseInfo.partyAddressLine5 || '')
        .replaceAll('${partyPinCode}', expenseInfo.partyPinCode || '')
        .replaceAll('${state}', expenseInfo.state || '')
        .replaceAll('${partyCountry}', expenseInfo.partyCountry || '')
        .replaceAll('${partyGstRegistrationType}', expenseInfo.partyGstRegistrationType || '')
        .replaceAll('${companyGstRegistrationType}', expenseInfo.companyGstRegistrationType || '')
        .replaceAll('${partyGSTIN}', expenseInfo.partyGSTIN || '')
        .replaceAll('${isCostCenter}', expenseInfo.costCenter ? 'Yes' : 'No')
        .replaceAll('${costCenter}', expenseInfo.costCenter || '')
        .replaceAll('${gstRegistration}', expenseInfo.gstRegistration || '')
        .replaceAll('${gstRegistrationNumber}', expenseInfo.gstRegistrationNumber || '')
        .replaceAll('${gstRegistrationPOS}', expenseInfo.gstRegistrationPOS || '')
        .replaceAll('${gstRegistrationState}', expenseInfo.gstRegistrationState || '')
        .replaceAll('${voucherType}', expenseInfo.voucherType || 'Purchase')
        .replaceAll('${voucherNumberSerial}', expenseInfo.voucherNumberSerial || '')
        .replaceAll('${partyLedger}', expenseInfo.partyLedger || '')
        .replaceAll('${voucherNumber}', expenseInfo.voucherNumber || '')
        .replaceAll('${invoiceNo}', expenseInfo.invoiceNo || '')
        .replaceAll('${alterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${masterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${grandTotal}', (expenseInfo.grandTotal - expenseInfo.TDS).toString() || '')
        .replaceAll('${expenseDetails}', wholeExpenseDetailTagXml)
        .replaceAll('${expenseAddItemDetails}', wholeExpenseAddItemDetailTagXml)
        .replaceAll('${expenseGstDetails}', wholeExpenseGstTagXml)
        .replaceAll('${expenseTcsDetails}', wholeExpenseTCSTagXml)
        .replaceAll('${expenseTdsDetails}', wholeExpenseTDSTagXml)
        .replaceAll('${roundOfLedger}', wholeExpenseRoundOffTagXml)
        .replaceAll('${costCenterData}', '');

      return CommonUtils.sanitizeXmlText(parsedXml);
    } catch (error) {
      await this.expenseRepository.update({ id: expenseId }, { isTallyProcessing: false });
      throw error;
    }
  }

  async findExpenseInfo(expenseId: number, companyId: number): Promise<Expense> {
    if (!expenseId) {
      throw new ConflictException(responseMessage.requiredField('expenseId'));
    }

    /** Find expense info */
    const expenseInfo = await this.expenseRepository.findOne({
      where: { id: expenseId, companyId },
      relations: {
        company: true,
        createdByUser: true,
        expenseDetails: true,
        expenseAddItemDetails: true,
        expenseGstDetails: true,
        expenseTdsDetails: true,
        expenseTcsDetails: true,
      },
    });

    if (!expenseInfo) {
      throw new ConflictException(responseMessage.notFoundMessage('Purchase/Expense info'));
    }

    if (expenseInfo.processStatus === EExpenseProcessStatus.ARCHIVED) {
      throw new ConflictException(responseMessage.canNotPushAgain());
    }

    if (expenseInfo.processStatus === EExpenseProcessStatus.PROCESSING || expenseInfo.isTallyProcessing) {
      throw new ConflictException(responseMessage.processing('expense'));
    }

    await this.expenseRepository.update({ id: expenseId }, { isTallyProcessing: true });

    return expenseInfo;
  }

  async updateExpenseAfterTallyResponse(expenseId: number, errorMsg: string, client: AuthenticatedSocket) {
    if (expenseId) {
      const update = {
        processStatus: EExpenseProcessStatus.ARCHIVED,
        updatedBy: client.userDetails.userId,
        updatedByIp: client.userDetails.userIpAddress,
        errorMsg: null,
        isTallyProcessing: false,
      };
      if (errorMsg) {
        update.errorMsg = errorMsg;
        update.processStatus = EExpenseProcessStatus.ERROR_FROM_TALLY;
      }
      await this.expenseRepository.update({ id: expenseId }, update);
      SQSUtils.createEvent({
        eventType: EEventType.PUSHED_TO_TALLY,
        refId: expenseId,
        refName: this.expenseRepository.metadata.tableName,
        userId: client.userDetails.userId,
        userName: client.userDetails.userDisplayName,
        companyId: client.companyId,
      });
    }
  }
}

import { ConflictException, Injectable } from '@nestjs/common';
import { SocketUtilityHelperService } from './socket-utility.helper.service';
import { AuthenticatedSocket, ITallyCompanyModel } from 'src/gateways/gateway.adapter';
import { SocketConstants } from 'src/common/constants/socket.constant';
import { CommonUtils } from 'src/common/utilities/common.utils';
import moment from 'moment';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sale } from 'src/entities/sale.entity';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { EInvoiceSource, ESaleProcessStatus } from 'src/common/utilities/db.utils';

@Injectable()
export class SaleSocketHelperService {
  constructor(
    private readonly socketUtilityHelperService: SocketUtilityHelperService,

    @InjectRepository(Sale)
    private readonly saleRepository: Repository<Sale>,
  ) {}

  async handleCreateSalesWithoutItem(myJsonObject: any, xmlText: string, tallySelectedCompany: ITallyCompanyModel, clientDetails: AuthenticatedSocket) {
    const salesId = myJsonObject.salesId;

    /** Find sales info */
    try {
      const salesInfo = await this.findSaleInfo(salesId, clientDetails.companyId);
      const xmlTextList = await this.socketUtilityHelperService.findTallyXmlText([
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_DETAILS_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ADD_DETAILS_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ROUND_OFF_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_GST_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TDS_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TCS_TAG,
      ]);

      /** Parse Sales Details */
      let wholeSalesDetailTagXml = '';
      let wholeSalesGstTagXml = '';
      if (salesInfo.saleDetails?.length) {
        const isBulkSales = salesInfo.source === EInvoiceSource.BULK;
        salesInfo.saleDetails.forEach(item => {
          const salesDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_DETAILS_TAG)?.['xmlText'];
          if (salesDetailTagXml) {
            wholeSalesDetailTagXml += salesDetailTagXml
              .replaceAll('${salesLedger}', item.saleLedger || '')
              .replaceAll('${description}', CommonUtils.buildUserDescriptionXML(item.description, true) || '')
              .replaceAll('${amount}', item.amount?.toString() || '');
          }
          if (isBulkSales) {
            const salesGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_GST_TAG)?.['xmlText'];
            if (salesGstTagXml) {
              if (item.IGSTLedger && item.IGSTAmount) {
                wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.IGSTLedger || '').replaceAll('${amount}', item.IGSTAmount?.toString() || '');
              }
              if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
                wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.CGSTLedger || '').replaceAll('${amount}', item.CGSTAmount?.toString() || '');

                wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.SGSTLedger || '').replaceAll('${amount}', item.SGSTAmount?.toString() || '');
              }
            }
          }
        });
      }

      /** Parse Sales Add Item Details */
      let wholeSalesAddItemDetailTagXml = '';
      if (salesInfo.saleAddItemDetails?.length) {
        salesInfo.saleAddItemDetails.forEach(item => {
          const salesAddItemDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ADD_DETAILS_TAG)?.['xmlText'];
          if (salesAddItemDetailTagXml) {
            wholeSalesAddItemDetailTagXml += salesAddItemDetailTagXml
              .replaceAll('${ledgerName}', item.ledgerName || '')
              .replaceAll('${amount}', item.amount?.toString() || '')
              .replaceAll('${isDemmePositive}', 'No')
              .replaceAll('${isLasteDemmePositive}', 'No');
          }
        });
      }

      /** Parse Sales GST */
      if (salesInfo.saleGstDetails?.length) {
        salesInfo.saleGstDetails.forEach(item => {
          const salesGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_GST_TAG)?.['xmlText'];
          if (salesGstTagXml) {
            if (item.IGSTLedger && item.IGSTAmount) {
              wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.IGSTLedger || '').replaceAll('${amount}', item.IGSTAmount?.toString() || '');
            }
            if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
              wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.CGSTLedger || '').replaceAll('${amount}', item.CGSTAmount?.toString() || '');

              wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.SGSTLedger || '').replaceAll('${amount}', item.SGSTAmount?.toString() || '');
            }
          }
        });
      }

      /** Parse Sales TCS */
      let wholeSalesTCSTagXml = '';
      if (salesInfo.saleTcsDetails?.length) {
        salesInfo.saleTcsDetails.forEach(item => {
          const salesTCSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TCS_TAG)?.['xmlText'];
          if (salesTCSTagXml) {
            wholeSalesTCSTagXml += salesTCSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', item.amount?.toString() || '')
              .replaceAll('${isDemmePositive}', 'No')
              .replaceAll('${isLasteDemmePositive}', 'No');
          }
        });
      }

      /** Parse Sales TDS */
      let wholeSalesTDSTagXml = '';
      if (salesInfo.saleTdsDetails?.length) {
        salesInfo.saleTdsDetails.forEach(item => {
          const salesTDSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TDS_TAG)?.['xmlText'];
          if (salesTDSTagXml) {
            wholeSalesTDSTagXml += salesTDSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', (item.amount * -1)?.toString() || '')
              .replaceAll('${isDemmePositive}', 'No')
              .replaceAll('${isLasteDemmePositive}', 'No');
          }
        });
      }

      /** Parse Sales Round off ledger */
      let wholeSalesRoundOffTagXml = '';
      if (salesInfo.roundOfLedger && salesInfo.roundOfAmount) {
        const salesRoundOffTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ROUND_OFF_TAG)?.['xmlText'];
        if (salesRoundOffTagXml) {
          wholeSalesRoundOffTagXml += salesRoundOffTagXml
            .replaceAll('${roundOfLedger}', salesInfo.roundOfLedger || '')
            .replaceAll('${roundOfAmount}', salesInfo.roundOfAmount.toString() || '')
            .replaceAll('${isDemmePositive}', 'No')
            .replaceAll('${isLasteDemmePositive}', 'No');
          // .replaceAll(
          //     '${isDemmePositive}',
          //     salesInfo.roundOfAmount < 0 ? 'Yes' : 'No',
          // )
          // .replaceAll(
          //     '${isLasteDemmePositive}',
          //     salesInfo.roundOfAmount < 0 ? 'Yes' : 'No',
          // );
        }
      }
      //Narration
      let wholeSalesNarrationTagXml = '';
      wholeSalesNarrationTagXml = await this.socketUtilityHelperService.generateNarration(salesInfo, 'sales', clientDetails);

      const parsedXml = xmlText
        .replaceAll('${randomRemoteId}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${randomVchKey}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${tallyCompanyGUID}', tallySelectedCompany?.tallyGuid || '')
        .replaceAll('${tallyCompanyName}', tallySelectedCompany?.tallyCompanyName || '')
        .replaceAll('${invoiceDate}', salesInfo.invoiceDate ? moment(salesInfo.invoiceDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${voucherDate}', salesInfo.voucherDate ? moment(salesInfo.voucherDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${narration}', wholeSalesNarrationTagXml)
        .replaceAll('${partyName}', salesInfo.partyName || '')
        .replaceAll('${partyMailingAddress}', salesInfo.partyMailingAddress || '')
        .replaceAll('${partyAddressLine1}', salesInfo.partyAddressLine1 || '')
        .replaceAll('${partyAddressLine2}', salesInfo.partyAddressLine2 || '')
        .replaceAll('${partyAddressLine3}', salesInfo.partyAddressLine3 || '')
        .replaceAll('${partyAddressLine4}', salesInfo.partyAddressLine4 || '')
        .replaceAll('${partyAddressLine5}', salesInfo.partyAddressLine5 || '')
        .replaceAll('${partyPinCode}', salesInfo.partyPinCode || '')
        .replaceAll('${state}', salesInfo.state || '')
        .replaceAll('${partyCountry}', salesInfo.partyCountry || '')
        .replaceAll('${partyGstRegistrationType}', salesInfo.partyGstRegistrationType || '')
        .replaceAll('${companyGstRegistrationType}', salesInfo.companyGstRegistrationType || '')
        .replaceAll('${partyGSTIN}', salesInfo.partyGSTIN || '')
        .replaceAll('${isCostCenter}', salesInfo.costCenter ? 'Yes' : 'No')
        .replaceAll('${costCenter}', salesInfo.costCenter || '')
        .replaceAll('${gstRegistration}', salesInfo.gstRegistration || '')
        .replaceAll('${gstRegistrationNumber}', salesInfo.gstRegistrationNumber || '')
        .replaceAll('${gstRegistrationPOS}', salesInfo.gstRegistrationPOS || '')
        .replaceAll('${gstRegistrationState}', salesInfo.gstRegistrationState || '')
        .replaceAll('${voucherType}', salesInfo.voucherType || 'Sales')
        .replaceAll('${voucherNumberSerial}', salesInfo.voucherNumberSerial || '')
        .replaceAll('${partyLedger}', salesInfo.partyLedger || '')
        .replaceAll('${voucherNumber}', salesInfo.voucherNumber || '')
        .replaceAll('${invoiceNo}', salesInfo.invoiceNo || '')
        .replaceAll('${alterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${masterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${grandTotal}', (salesInfo.grandTotal - salesInfo.TDS).toString() || '')
        .replaceAll('${salesDetails}', wholeSalesDetailTagXml)
        .replaceAll('${salesAddItemDetails}', wholeSalesAddItemDetailTagXml)
        .replaceAll('${salesGstDetails}', wholeSalesGstTagXml)
        .replaceAll('${salesTcsDetails}', wholeSalesTCSTagXml)
        .replaceAll('${salesTdsDetails}', wholeSalesTDSTagXml)
        .replaceAll('${roundOfLedger}', wholeSalesRoundOffTagXml)
        .replaceAll('${costCenterData}', '');
      return CommonUtils.sanitizeXmlText(parsedXml);
    } catch (error) {
      await this.saleRepository.update({ id: salesId }, { isTallyProcessing: false });
      throw error;
    }
  }

  async handleCreateSalesJournal(myJsonObject: any, xmlText: string, tallySelectedCompany: ITallyCompanyModel, clientDetails: AuthenticatedSocket) {
    const salesId = myJsonObject.salesId;

    /** Find sales info */
    try {
      const salesInfo = await this.findSaleInfo(salesId, clientDetails.companyId);

      const xmlTextList = await this.socketUtilityHelperService.findTallyXmlText([
        SocketConstants.XML_FILE_TYPE.SALES_JOURNAL_LEDGER_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ADD_DETAILS_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ROUND_OFF_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_GST_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TDS_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TCS_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_JOURNAL_LEDGER_GST_TAG,
      ]);

      let wholeSalesDetailTagXml = '';
      let wholeSalesGstTagXml = '';
      if (salesInfo.saleDetails?.length) {
        salesInfo.saleDetails.forEach(item => {
          const salesDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_JOURNAL_LEDGER_TAG)?.['xmlText'];
          const salesDetailGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_JOURNAL_LEDGER_GST_TAG)?.['xmlText'];
          if (salesDetailTagXml) {
            let gstTagXml = '';
            if (salesDetailGstTagXml) {
              const sgstRate = item.SGSTRate || 0;
              const igstRate = item.IGSTRate || 0;
              const cgstRate = item.CGSTRate || 0;
              const sgstGstRate = sgstRate > 0 ? sgstRate : igstRate > 0 ? igstRate / 2 : 0;
              const cgstGstRate = cgstRate > 0 ? cgstRate : igstRate > 0 ? igstRate / 2 : 0;
              const igstGstRate = igstRate > 0 ? igstRate : cgstRate > 0 && sgstRate > 0 ? cgstRate + sgstRate : 0;
              gstTagXml += salesDetailGstTagXml
                .replaceAll('${cgstRate}', cgstGstRate?.toString() || '0')
                .replaceAll('${sgstRate}', sgstGstRate?.toString() || '0')
                .replaceAll('${igstRate}', igstGstRate?.toString() || '0');
            }
            wholeSalesDetailTagXml += salesDetailTagXml
              .replaceAll('${salesLedger}', item.saleLedger || '')
              .replaceAll('${description}', CommonUtils.buildUserDescriptionXML(item.description, true) || '')
              .replaceAll('${amount}', item.amount?.toString() || '')
              .replaceAll('${costCenterData}', '')
              .replaceAll('${reverseChargeApplicable}', item.isRcmApplicable ? '&#4; Applicable' : '&#4; Not Applicable')
              .replaceAll('${taxabilityType}', item.taxabilityType || '')
              .replaceAll('${gstData}', gstTagXml);
          }
          if (salesInfo.source === EInvoiceSource.BULK) {
            const saleGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_GST_TAG)?.['xmlText'];
            if (saleGstTagXml) {
              if (item.IGSTLedger && item.IGSTAmount) {
                wholeSalesGstTagXml += saleGstTagXml.replaceAll('${ledgerName}', item.IGSTLedger || '').replaceAll('${amount}', item.IGSTAmount?.toString() || '');
              }
              if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
                wholeSalesGstTagXml += saleGstTagXml.replaceAll('${ledgerName}', item.CGSTLedger || '').replaceAll('${amount}', item.CGSTAmount?.toString() || '');
                wholeSalesGstTagXml += saleGstTagXml.replaceAll('${ledgerName}', item.SGSTLedger || '').replaceAll('${amount}', item.SGSTAmount?.toString() || '');
              }
            }
          }
        });
      }

      /** Parse Sales Add Item Details */
      let wholeSalesAddItemDetailTagXml = '';
      if (salesInfo.saleAddItemDetails?.length) {
        salesInfo.saleAddItemDetails.forEach(item => {
          const salesAddItemDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ADD_DETAILS_TAG)?.['xmlText'];
          if (salesAddItemDetailTagXml) {
            wholeSalesAddItemDetailTagXml += salesAddItemDetailTagXml
              .replaceAll('${ledgerName}', item.ledgerName || '')
              .replaceAll('${amount}', item.amount?.toString() || '')
              .replaceAll('${isDemmePositive}', item.amount < 0 ? 'Yes' : 'No')
              .replaceAll('${isLasteDemmePositive}', item.amount < 0 ? 'Yes' : 'No');
          }
        });
      }

      /** Parse Sales GST */

      if (salesInfo.saleGstDetails?.length) {
        salesInfo.saleGstDetails.forEach(item => {
          const saleGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_GST_TAG)?.['xmlText'];
          if (saleGstTagXml) {
            if (item.IGSTLedger && item.IGSTAmount) {
              wholeSalesGstTagXml += saleGstTagXml.replaceAll('${ledgerName}', item.IGSTLedger || '').replaceAll('${amount}', item.IGSTAmount?.toString() || '');
            }
            if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
              wholeSalesGstTagXml += saleGstTagXml.replaceAll('${ledgerName}', item.CGSTLedger || '').replaceAll('${amount}', item.CGSTAmount?.toString() || '');
              wholeSalesGstTagXml += saleGstTagXml.replaceAll('${ledgerName}', item.SGSTLedger || '').replaceAll('${amount}', item.SGSTAmount?.toString() || '');
            }
          }
        });
      }

      /** Parse sales TCS */
      let wholeSalesTCSTagXml = '';
      if (salesInfo.saleTcsDetails?.length) {
        salesInfo.saleTcsDetails.forEach(item => {
          const salesTCSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TCS_TAG)?.['xmlText'];
          if (salesTCSTagXml) {
            wholeSalesTCSTagXml += salesTCSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', item.amount?.toString() || '')
              .replaceAll('${isDemmePositive}', 'No')
              .replaceAll('${isLasteDemmePositive}', 'No');
          }
        });
      }

      /** Parse Sales TDS */
      let wholeSalesTDSTagXml = '';
      if (salesInfo.saleTdsDetails?.length) {
        salesInfo.saleTdsDetails.forEach(item => {
          const saleTDSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TDS_TAG)?.['xmlText'];
          if (saleTDSTagXml) {
            wholeSalesTDSTagXml += saleTDSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', (item.amount * -1)?.toString() || '')
              .replaceAll('${isDemmePositive}', 'Yes')
              .replaceAll('${isLasteDemmePositive}', 'Yes');
          }
        });
      }

      /** Parse Sales Round off ledger */
      let wholeSalesRoundOffTagXml = '';
      if (salesInfo.roundOfLedger && salesInfo.roundOfAmount) {
        const salesRoundOffTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ROUND_OFF_TAG)?.['xmlText'];
        if (salesRoundOffTagXml) {
          wholeSalesRoundOffTagXml += salesRoundOffTagXml
            .replaceAll('${roundOfLedger}', salesInfo.roundOfLedger || '')
            .replaceAll('${roundOfAmount}', salesInfo.roundOfAmount.toString() || '')
            .replaceAll('${isDemmePositive}', salesInfo.roundOfAmount < 0 ? 'Yes' : 'No')
            .replaceAll('${isLasteDemmePositive}', salesInfo.roundOfAmount < 0 ? 'Yes' : 'No');
        }
      }

      //Narration
      let wholeSalesNarrationTagXml = '';
      wholeSalesNarrationTagXml = await this.socketUtilityHelperService.generateNarration(salesInfo, 'sales', clientDetails);

      const parsedXml = xmlText
        .replaceAll('${randomRemoteId}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${randomVchKey}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${tallyCompanyGUID}', tallySelectedCompany?.tallyGuid || '')
        .replaceAll('${tallyCompanyName}', tallySelectedCompany?.tallyCompanyName || '')
        .replaceAll('${invoiceDate}', salesInfo.invoiceDate ? moment(salesInfo.invoiceDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${voucherDate}', salesInfo.voucherDate ? moment(salesInfo.voucherDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${narration}', wholeSalesNarrationTagXml)
        .replaceAll('${partyName}', salesInfo.partyName || '')
        .replaceAll('${partyMailingAddress}', salesInfo.partyMailingAddress || '')
        .replaceAll('${partyAddressLine1}', salesInfo.partyAddressLine1 || '')
        .replaceAll('${partyAddressLine2}', salesInfo.partyAddressLine2 || '')
        .replaceAll('${partyAddressLine3}', salesInfo.partyAddressLine3 || '')
        .replaceAll('${partyAddressLine4}', salesInfo.partyAddressLine4 || '')
        .replaceAll('${partyAddressLine5}', salesInfo.partyAddressLine5 || '')
        .replaceAll('${partyPinCode}', salesInfo.partyPinCode || '')
        .replaceAll('${state}', salesInfo.state || '')
        .replaceAll('${partyCountry}', salesInfo.partyCountry || '')
        .replaceAll('${partyGstRegistrationType}', salesInfo.partyGstRegistrationType || '')
        .replaceAll('${companyGstRegistrationType}', salesInfo.companyGstRegistrationType || '')
        .replaceAll('${partyGSTIN}', salesInfo.partyGSTIN || '')
        .replaceAll('${isCostCenter}', salesInfo.costCenter ? 'Yes' : 'No')
        .replaceAll('${costCenter}', salesInfo.costCenter || '')
        .replaceAll('${gstRegistration}', salesInfo.gstRegistration || '')
        .replaceAll('${gstRegistrationNumber}', salesInfo.gstRegistrationNumber || '')
        .replaceAll('${gstRegistrationPOS}', salesInfo.gstRegistrationPOS || '')
        .replaceAll('${gstRegistrationState}', salesInfo.gstRegistrationState || '')
        .replaceAll('${voucherType}', salesInfo.voucherType || 'Sales')
        .replaceAll('${voucherNumberSerial}', salesInfo.voucherNumberSerial || '')
        .replaceAll('${partyLedger}', salesInfo.partyLedger || '')
        .replaceAll('${voucherNumber}', salesInfo.voucherNumber || '')
        .replaceAll('${invoiceNo}', salesInfo.invoiceNo || '')
        .replaceAll('${alterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${masterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${grandTotal}', (salesInfo.grandTotal - salesInfo.TDS).toString() || '')
        .replaceAll('${salesDetails}', wholeSalesDetailTagXml)
        .replaceAll('${salesAddItemDetails}', wholeSalesAddItemDetailTagXml)
        .replaceAll('${salesGstDetails}', wholeSalesGstTagXml)
        .replaceAll('${salesTcsDetails}', wholeSalesTCSTagXml)
        .replaceAll('${salesTdsDetails}', wholeSalesTDSTagXml)
        .replaceAll('${roundOfLedger}', wholeSalesRoundOffTagXml)
        .replaceAll('${costCenterData}', '');

      return CommonUtils.sanitizeXmlText(parsedXml);
    } catch (error) {
      await this.saleRepository.update({ id: salesId }, { isTallyProcessing: false });
      throw error;
    }
  }

  async handleCreateSalesWithItem(myJsonObject: any, xmlText: string, tallySelectedCompany: ITallyCompanyModel, clientDetails: AuthenticatedSocket) {
    const salesId = myJsonObject.salesId;
    try {
      /** Find sales info */
      const salesInfo = await this.findSaleInfo(salesId, clientDetails.companyId);

      if (!salesInfo) {
        throw new ConflictException(responseMessage.notFoundMessage('salesInfo'));
      }

      const xmlTextList = await this.socketUtilityHelperService.findTallyXmlText([
        SocketConstants.XML_FILE_TYPE.SALES_WITH_ITEM_STOCK_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ADD_DETAILS_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ROUND_OFF_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_GST_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TDS_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TCS_TAG,
        SocketConstants.XML_FILE_TYPE.SALES_JOURNAL_LEDGER_GST_TAG,
      ]);

      let wholeSalesDetailTagXml = '';
      let wholeSalesGstTagXml = '';
      let wholeSalesAddItemDetailTagXml = '';
      if (salesInfo.saleDetails?.length) {
        salesInfo.saleDetails.forEach((item, index) => {
          const salesDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WITH_ITEM_STOCK_TAG)?.['xmlText'];
          const salesDetailGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_JOURNAL_LEDGER_GST_TAG)?.['xmlText'];
          if (salesInfo.source !== EInvoiceSource.BULK) {
            if (salesDetailTagXml) {
              let gstTagXml = '';
              if (salesDetailGstTagXml) {
                const sgstRate = item.SGSTRate || 0;
                const igstRate = item.IGSTRate || 0;
                const cgstRate = item.CGSTRate || 0;
                const sgstGstRate = sgstRate > 0 ? sgstRate : igstRate > 0 ? igstRate / 2 : 0;
                const cgstGstRate = cgstRate > 0 ? cgstRate : igstRate > 0 ? igstRate / 2 : 0;
                const igstGstRate = igstRate > 0 ? igstRate : cgstRate > 0 && sgstRate > 0 ? cgstRate + sgstRate : 0;
                gstTagXml += salesDetailGstTagXml
                  .replaceAll('${cgstRate}', cgstGstRate?.toString() || '0')
                  .replaceAll('${sgstRate}', sgstGstRate?.toString() || '0')
                  .replaceAll('${igstRate}', igstGstRate?.toString() || '0');
              }
              wholeSalesDetailTagXml += salesDetailTagXml
                .replaceAll('${stockItemLedger}', item.stockItemLedger || '')
                .replaceAll('${taxabilityType}', item.taxabilityType || '')
                .replaceAll('${stockItemUnit}', item.stockItemUnit || '&#4; Not Applicable')
                .replaceAll('${description}', CommonUtils.buildUserDescriptionXML(item.description, false) || '')
                .replaceAll('${rate}', item.rate?.toString() || '')
                .replaceAll('${amount}', item.amount?.toString() || '')
                .replaceAll('${quantity}', item.quantity?.toString() || '')
                .replaceAll('${discount}', item.discount?.toString() || '')
                .replaceAll('${hasDiscount}', item.discount > 0 ? 'Yes' : 'No')
                .replaceAll('${ledgerName}', salesInfo.saleLedger || '')
                .replaceAll('${costCenterData}', '')
                .replaceAll('${reverseChargeApplicable}', item.isRcmApplicable ? '&#4; Applicable' : '&#4; Not Applicable')
                .replaceAll('${gstData}', gstTagXml)
                .replaceAll('${godown}', salesInfo.godown || 'Main Location');
            }
          } else {
            if (item.quantity) {
              if (salesDetailTagXml) {
                let gstTagXml = '';
                if (salesDetailGstTagXml) {
                  const sgstRate = item.SGSTRate || 0;
                  const igstRate = item.IGSTRate || 0;
                  const cgstRate = item.CGSTRate || 0;
                  const sgstGstRate = sgstRate > 0 ? sgstRate : igstRate > 0 ? igstRate / 2 : 0;
                  const cgstGstRate = cgstRate > 0 ? cgstRate : igstRate > 0 ? igstRate / 2 : 0;
                  const igstGstRate = igstRate > 0 ? igstRate : cgstRate > 0 && sgstRate > 0 ? cgstRate + sgstRate : 0;
                  gstTagXml += salesDetailGstTagXml
                    .replaceAll('${cgstRate}', cgstGstRate?.toString() || '0')
                    .replaceAll('${sgstRate}', sgstGstRate?.toString() || '0')
                    .replaceAll('${igstRate}', igstGstRate?.toString() || '0');
                }
                /** calculate amount here in sap because of fright */
                const amount = clientDetails.userDetails.isSapOrganization ? CommonUtils.toFixedNumber(item.quantity * item.rate * (1 - (item.discount ?? 0) / 100)) : item.amount;
                wholeSalesDetailTagXml += salesDetailTagXml
                  .replaceAll('${stockItemLedger}', item.stockItemLedger || '')
                  .replaceAll('${taxabilityType}', item.taxabilityType || '')
                  .replaceAll('${stockItemUnit}', item.stockItemUnit || '&#4; Not Applicable')
                  .replaceAll('${description}', CommonUtils.buildUserDescriptionXML(item.description, false))
                  .replaceAll('${rate}', item.rate?.toString() || '')
                  .replaceAll('${amount}', amount?.toString() || '')
                  .replaceAll('${quantity}', item.quantity?.toString() || '')
                  .replaceAll('${discount}', item.discount?.toString() || '')
                  .replaceAll('${hasDiscount}', item.discount > 0 ? 'Yes' : 'No')
                  .replaceAll('${ledgerName}', salesInfo.saleLedger || '')
                  .replaceAll('${costCenterData}', '')
                  .replaceAll('${reverseChargeApplicable}', item.isRcmApplicable ? '&#4; Applicable' : '&#4; Not Applicable')
                  .replaceAll('${gstData}', gstTagXml)
                  .replaceAll('${godown}', salesInfo.godown || 'Main Location');
              }

              /** if it is not a sap organization then send gst item wise */
              if (!clientDetails.userDetails.isSapOrganization) {
                const salesGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_GST_TAG)?.['xmlText'];
                if (salesGstTagXml) {
                  if (item.IGSTLedger && item.IGSTAmount) {
                    wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.IGSTLedger || '').replaceAll('${amount}', item.IGSTAmount?.toString() || '');
                  }
                  if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
                    wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.CGSTLedger || '').replaceAll('${amount}', item.CGSTAmount?.toString() || '');
                    wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.SGSTLedger || '').replaceAll('${amount}', item.SGSTAmount?.toString() || '');
                  }
                }
              }
            } else {
              const salesAddItemDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ADD_DETAILS_TAG)?.['xmlText'];
              if (salesAddItemDetailTagXml) {
                wholeSalesAddItemDetailTagXml += salesAddItemDetailTagXml
                  .replaceAll('${ledgerName}', item.saleLedger || '')
                  .replaceAll('${amount}', item.amount.toString() || '')
                  .replaceAll('${isDemmePositive}', 'No')
                  .replaceAll('${isLasteDemmePositive}', 'No');
              }
              /** if it is not a sap organization then send gst item wise */
              if (!clientDetails.userDetails.isSapOrganization) {
                const salesGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_GST_TAG)?.['xmlText'];
                if (salesGstTagXml) {
                  if (item.IGSTLedger && item.IGSTAmount) {
                    wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.IGSTLedger || '').replaceAll('${amount}', item.IGSTAmount?.toString() || '');
                  }
                  if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
                    wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.CGSTLedger || '').replaceAll('${amount}', item.CGSTAmount?.toString() || '');
                    wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.SGSTLedger || '').replaceAll('${amount}', item.SGSTAmount?.toString() || '');
                  }
                }
              }
            }
          }
        });

        /** if it is sap organization club all item's gst and send only one tag */
        if (clientDetails.userDetails.isSapOrganization) {
          const salesGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_GST_TAG)?.['xmlText'];
          if (salesGstTagXml) {
            const { IGSTAmount, SGSTAmount, CGSTAmount } = salesInfo.saleDetails.reduce(
              (totals, { IGSTAmount, SGSTAmount, CGSTAmount }) => {
                totals.IGSTAmount += IGSTAmount;
                totals.SGSTAmount += SGSTAmount;
                totals.CGSTAmount += CGSTAmount;
                return totals;
              },
              { IGSTAmount: 0, SGSTAmount: 0, CGSTAmount: 0 },
            );
            if (salesInfo.saleDetails[0].IGSTLedger && IGSTAmount) {
              wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', salesInfo.saleDetails[0].IGSTLedger || '').replaceAll('${amount}', IGSTAmount?.toString() || '');
            }
            if (salesInfo.saleDetails[0].SGSTLedger && SGSTAmount && salesInfo.saleDetails[0].CGSTLedger && CGSTAmount) {
              wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', salesInfo.saleDetails[0].CGSTLedger || '').replaceAll('${amount}', CGSTAmount?.toString() || '');
              wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', salesInfo.saleDetails[0].SGSTLedger || '').replaceAll('${amount}', SGSTAmount?.toString() || '');
            }
          }
        }
      }

      /** Parse sales Add Item Details */

      if (salesInfo.saleAddItemDetails?.length) {
        salesInfo.saleAddItemDetails.forEach(item => {
          const salesAddItemDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ADD_DETAILS_TAG)?.['xmlText'];
          if (salesAddItemDetailTagXml) {
            wholeSalesAddItemDetailTagXml += salesAddItemDetailTagXml
              .replaceAll('${ledgerName}', item.ledgerName || '')
              .replaceAll('${amount}', item.amount.toString() || '')
              .replaceAll('${isDemmePositive}', 'No')
              .replaceAll('${isLasteDemmePositive}', 'No');
          }
        });
      }

      if (salesInfo.freightDiscountLedger) {
        const salesAddItemDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ADD_DETAILS_TAG)?.['xmlText'];
        if (salesAddItemDetailTagXml) {
          wholeSalesAddItemDetailTagXml += salesAddItemDetailTagXml
            .replaceAll('${ledgerName}', salesInfo.freightDiscountLedger || '')
            .replaceAll('${amount}', (salesInfo.freightDiscountTotal ? salesInfo.freightDiscountTotal * -1 : 0).toString() || '')
            .replaceAll('${isDemmePositive}', 'No')
            .replaceAll('${isLasteDemmePositive}', 'No')
            .replaceAll('${freightLaunchDiscountAsGST}', 'GST')
            .replaceAll('${freightLaunchDiscountGoods}', 'Goods')
            .replaceAll('${freightLaunchDiscountQuantity}', 'Based on Quantity');
        }
      }

      if (salesInfo.launchDiscountLedger) {
        const salesAddItemDetailTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ADD_DETAILS_TAG)?.['xmlText'];
        if (salesAddItemDetailTagXml) {
          wholeSalesAddItemDetailTagXml += salesAddItemDetailTagXml
            .replaceAll('${ledgerName}', salesInfo.launchDiscountLedger || '')
            .replaceAll('${amount}', (salesInfo.launchDiscountTotal ? salesInfo.launchDiscountTotal * -1 : 0).toString() || '')
            .replaceAll('${isDemmePositive}', 'No')
            .replaceAll('${isLasteDemmePositive}', 'No')
            .replaceAll('${freightLaunchDiscountAsGST}', 'GST')
            .replaceAll('${freightLaunchDiscountGoods}', 'Goods')
            .replaceAll('${freightLaunchDiscountQuantity}', 'Based on Quantity');
        }
      }

      /** Parse Sales GST */

      if (salesInfo.saleGstDetails?.length) {
        salesInfo.saleGstDetails.forEach(item => {
          const salesGstTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_GST_TAG)?.['xmlText'];
          if (salesGstTagXml) {
            if (item.IGSTLedger && item.IGSTAmount) {
              wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.IGSTLedger || '').replaceAll('${amount}', item.IGSTAmount?.toString() || '');
            }
            if (item.SGSTLedger && item.SGSTAmount && item.CGSTLedger && item.CGSTAmount) {
              wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.CGSTLedger || '').replaceAll('${amount}', item.CGSTAmount?.toString() || '');
              wholeSalesGstTagXml += salesGstTagXml.replaceAll('${ledgerName}', item.SGSTLedger || '').replaceAll('${amount}', item.SGSTAmount?.toString() || '');
            }
          }
        });
      }

      /** Parse Sales TCS */
      let wholeSalesTCSTagXml = '';
      if (salesInfo.saleTcsDetails?.length) {
        salesInfo.saleTcsDetails.forEach(item => {
          const salesTCSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TCS_TAG)?.['xmlText'];
          if (salesTCSTagXml) {
            wholeSalesTCSTagXml += salesTCSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', item.amount?.toString() || '')
              .replaceAll('${isDemmePositive}', 'No')
              .replaceAll('${isLasteDemmePositive}', 'No');
          }
        });
      }

      /** Parse Sales TDS */
      let wholeSalesTDSTagXml = '';
      if (salesInfo.saleTdsDetails?.length) {
        salesInfo.saleTdsDetails.forEach(item => {
          const salesTDSTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_TDS_TAG)?.['xmlText'];
          if (salesTDSTagXml) {
            wholeSalesTDSTagXml += salesTDSTagXml
              .replaceAll('${ledgerName}', item.ledger || '')
              .replaceAll('${amount}', (item.amount * -1)?.toString() || '')
              .replaceAll('${isDemmePositive}', 'No')
              .replaceAll('${isLasteDemmePositive}', 'No');
          }
        });
      }

      /** Parse Sales Round off ledger */
      let wholeSalesRoundOffTagXml = '';
      if (salesInfo.roundOfLedger && salesInfo.roundOfAmount) {
        const salesRoundOffTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.SALES_WO_ITEM_ROUND_OFF_TAG)?.['xmlText'];
        if (salesRoundOffTagXml) {
          wholeSalesRoundOffTagXml += salesRoundOffTagXml
            .replaceAll('${roundOfLedger}', salesInfo.roundOfLedger || '')
            .replaceAll('${roundOfAmount}', salesInfo.roundOfAmount.toString() || '')
            .replaceAll('${isDemmePositive}', 'No')
            .replaceAll('${isLasteDemmePositive}', 'No');

          // .replaceAll(
          //     '${isDemmePositive}',
          //     salesInfo.roundOfAmount < 0 ? 'Yes' : 'No',
          // )
          // .replaceAll(
          //     '${isLasteDemmePositive}',
          //     salesInfo.roundOfAmount < 0 ? 'Yes' : 'No',
          // );
        }
      }

      let wholeSalesNarrationTagXml = '';
      wholeSalesNarrationTagXml = await this.socketUtilityHelperService.generateNarration(salesInfo, 'sales', clientDetails);

      let parsedXml = xmlText

        .replaceAll('${randomRemoteId}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${randomVchKey}', CommonUtils.generateRandomNumber(8).toString())
        .replaceAll('${tallyCompanyGUID}', tallySelectedCompany?.tallyGuid || '')
        .replaceAll('${tallyCompanyName}', tallySelectedCompany?.tallyCompanyName || '')
        .replaceAll('${invoiceDate}', salesInfo.invoiceDate ? moment(salesInfo.invoiceDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${voucherDate}', salesInfo.voucherDate ? moment(salesInfo.voucherDate, 'YYYY-MM-DD').format('YYYYMMDD') : '')
        .replaceAll('${narration}', wholeSalesNarrationTagXml)
        .replaceAll('${partyName}', salesInfo.partyName || '')
        .replaceAll('${partyMailingAddress}', salesInfo.partyMailingAddress || '')
        .replaceAll('${partyAddressLine1}', salesInfo.partyAddressLine1 || '')
        .replaceAll('${partyAddressLine2}', salesInfo.partyAddressLine2 || '')
        .replaceAll('${partyAddressLine3}', salesInfo.partyAddressLine3 || '')
        .replaceAll('${partyAddressLine4}', salesInfo.partyAddressLine4 || '')
        .replaceAll('${partyAddressLine5}', salesInfo.partyAddressLine5 || '')
        .replaceAll('${partyPinCode}', salesInfo.partyPinCode || '')
        .replaceAll('${state}', salesInfo.state || '')
        .replaceAll('${partyCountry}', salesInfo.partyCountry || '')
        .replaceAll('${partyGstRegistrationType}', salesInfo.partyGstRegistrationType || '')
        .replaceAll('${companyGstRegistrationType}', salesInfo.companyGstRegistrationType || '')
        .replaceAll('${partyGSTIN}', salesInfo.partyGSTIN || '')
        .replaceAll('${gstRegistration}', salesInfo.gstRegistration || '')
        .replaceAll('${gstRegistrationNumber}', salesInfo.gstRegistrationNumber || '')
        .replaceAll('${gstRegistrationPOS}', salesInfo.gstRegistrationPOS || '')
        .replaceAll('${gstRegistrationState}', salesInfo.gstRegistrationState || '')
        .replaceAll('${voucherType}', salesInfo.voucherType || 'Sales')
        .replaceAll('${voucherNumberSerial}', salesInfo.voucherNumberSerial || '')
        .replaceAll('${partyLedger}', salesInfo.partyLedger || '')
        .replaceAll('${voucherNumber}', salesInfo.voucherNumber || '')
        .replaceAll('${invoiceNo}', salesInfo.invoiceNo || '')
        .replaceAll('${alterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${masterId}', CommonUtils.generateRandomNumber(5).toString())
        .replaceAll('${grandTotal}', (salesInfo.grandTotal - salesInfo.TDS).toString() || '')
        .replaceAll('${salesDetails}', wholeSalesDetailTagXml)
        .replaceAll('${salesAddItemDetails}', wholeSalesAddItemDetailTagXml)
        .replaceAll('${salesGstDetails}', wholeSalesGstTagXml)
        .replaceAll('${salesTcsDetails}', wholeSalesTCSTagXml)
        .replaceAll('${salesTdsDetails}', wholeSalesTDSTagXml)
        .replaceAll('${roundOfLedger}', wholeSalesRoundOffTagXml)
        .replaceAll('${isCostCenter}', salesInfo.costCenter ? 'Yes' : 'No')
        .replaceAll('${costCenter}', salesInfo.costCenter || '')
        .replaceAll('${costCenterData}', '');

      if (clientDetails.userDetails.isSapOrganization) {
        parsedXml = parsedXml
          .replaceAll('${transporterName}', salesInfo.transporterName || '')
          .replaceAll('${dispatchThru}', salesInfo.dispatchThru || '')
          .replaceAll('${dispatchDocNo}', salesInfo.dispatchDocNo || '')
          .replaceAll('${destinationRH}', salesInfo.destinationRH || '')
          .replaceAll('${vehicleNumber}', salesInfo.vehicleNumber || '')
          .replaceAll('${consigneeLedger}', salesInfo.consigneeLedger || '')
          .replaceAll('${consigneeGSTIN}', salesInfo.consigneeGSTIN || '')
          .replaceAll('${consigneeMailingAddress}', salesInfo.consigneeMailingAddress || '')
          .replaceAll('${consigneeAddressLine1}', salesInfo.consigneeAddressLine1 || '')
          .replaceAll('${consigneeAddressLine2}', salesInfo.consigneeAddressLine2 || '')
          .replaceAll('${consigneeAddressLine3}', salesInfo.consigneeAddressLine3 || '')
          .replaceAll('${consigneeAddressLine4}', salesInfo.consigneeAddressLine4 || '')
          .replaceAll('${consigneeAddressLine5}', salesInfo.consigneeAddressLine5 || '')
          .replaceAll('${consigneeState}', salesInfo.consigneeState || '')
          .replaceAll('${consigneeCountry}', salesInfo.consigneeCountry || '');
      }

      return CommonUtils.sanitizeXmlText(parsedXml);
    } catch (error) {
      await this.saleRepository.update({ id: salesId }, { isTallyProcessing: false });
      throw error;
    }
  }

  async findSaleInfo(salesId: number, companyId: number): Promise<Sale> {
    if (!salesId) {
      throw new ConflictException(responseMessage.requiredField('salesId'));
    }

    const salesInfo = await this.saleRepository.findOne({
      where: { id: salesId, companyId },
      relations: {
        company: true,
        createdByUser: true,
        saleDetails: true,
        saleAddItemDetails: true,
        saleGstDetails: true,
        saleTdsDetails: true,
        saleTcsDetails: true,
      },
    });

    if (!salesInfo) {
      throw new ConflictException(responseMessage.notFoundMessage('salesInfo'));
    }

    if (salesInfo.processStatus === ESaleProcessStatus.ARCHIVED) {
      throw new ConflictException(responseMessage.canNotPushAgain());
    }

    if (salesInfo.processStatus === ESaleProcessStatus.PROCESSING || salesInfo.isTallyProcessing) {
      throw new ConflictException(responseMessage.processing('sale'));
    }

    await this.saleRepository.update({ id: salesId }, { isTallyProcessing: true });

    return salesInfo;
  }

  async updateSaleAfterTallyResponse(salesId: number, errorMsg: string, client: AuthenticatedSocket) {
    if (salesId) {
      const update = {
        processStatus: ESaleProcessStatus.ARCHIVED,
        updatedBy: client.userDetails.userId,
        updatedByIp: client.userDetails.userIpAddress,
        errorMsg: null,
        isTallyProcessing: false,
      };
      if (errorMsg) {
        update.errorMsg = errorMsg;
        update.processStatus = ESaleProcessStatus.ERROR_FROM_TALLY;
      }
      await this.saleRepository.update({ id: salesId }, update);
    }
  }
}

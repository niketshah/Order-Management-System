import { BadRequestException, Injectable } from '@nestjs/common';
import { SocketConstants } from 'src/common/constants/socket.constant';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { ELedgerGroupType, EMasterDataType } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { AuthenticatedSocket, ITallyCompanyModel } from 'src/gateways/gateway.adapter';
import { parseStringPromise } from 'xml2js';
import { ExpenseSocketHelperService } from './expense-socket.helper.service';
import { SaleSocketHelperService } from './sale-socket.helper.service';
import { BankSocketHelperService } from './bank-socket.helper.service';
import { IInventoryVoucherByLedger, ITallyCompanyInfo } from 'src/common/models/tally-master-data.model';
import { ExcelUtils } from 'src/common/utilities/excel.utils';
import { join } from 'path';
import { InjectRepository } from '@nestjs/typeorm';
import { Company } from 'src/entities/company.entity';
import { Repository } from 'typeorm';
import { StockMasterService } from 'src/stock-master/stock-master.service';
import { CommonService } from 'src/common/service/common.service';
import { TallyMasterData } from 'src/entities/tallyMasterData.entity';
import { LedgerMasterService } from 'src/ledger-master/ledger-master.service';
import { SocketUtilityHelperService } from './socket-utility.helper.service';
import { LedgerMaster } from 'src/entities/ledger-master.entity';
import { StockMaster } from 'src/entities/stock-master.entity';

@Injectable()
export class SocketHelperService {
  constructor(
    private readonly expenseSocketHelperService: ExpenseSocketHelperService,
    private readonly saleSocketHelperService: SaleSocketHelperService,
    private readonly bankSocketHelperService: BankSocketHelperService,
    private readonly stockMasterService: StockMasterService,
    private readonly ledgerMasterService: LedgerMasterService,
    private readonly commonService: CommonService,
    private readonly socketUtilityHelperService: SocketUtilityHelperService,

    @InjectRepository(TallyMasterData)
    private tallyMasterDataRepository: Repository<TallyMasterData>,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  // Map xmlType to EMasterDataType
  getMasterDataTypeFromXmlType(xmlType: string): EMasterDataType {
    switch (xmlType) {
      case SocketConstants.XML_FILE_TYPE.GET_ALL_COMPANY:
        return EMasterDataType.COMPANY_LIST;
      case SocketConstants.XML_FILE_TYPE.GET_CURRENT_COMPANY:
        return EMasterDataType.CURRENT_COMPANY;
      case SocketConstants.XML_FILE_TYPE.GET_STOCK_ITEMS:
        return EMasterDataType.STOCK_ITEMS;
      case SocketConstants.XML_FILE_TYPE.GET_STOCK_UNITS:
        return EMasterDataType.STOCK_UNITS;
      case SocketConstants.XML_FILE_TYPE.GET_STOCK_GROUPS:
        return EMasterDataType.STOCK_GROUPS;
      case SocketConstants.XML_FILE_TYPE.GET_LEDGER_GROUPS:
        return EMasterDataType.LEDGER_GROUPS;
      case SocketConstants.XML_FILE_TYPE.GET_LEDGERS:
        return EMasterDataType.LEDGERS;
      case SocketConstants.XML_FILE_TYPE.GET_COST_CENTERS:
        return EMasterDataType.COST_CENTERS;
      case SocketConstants.XML_FILE_TYPE.GET_COMPANY_MULTIPLE_GST:
        return EMasterDataType.COMPANY_GST_DETAILS;
      case SocketConstants.XML_FILE_TYPE.GET_COMPANY_VOUCHER_TYPE:
        return EMasterDataType.VOUCHER_TYPE;
      case SocketConstants.XML_FILE_TYPE.GET_AGAINST_REFERENCE_RECEIVABLE:
        return EMasterDataType.AGAINST_REFERENCE_RECEIVABLE;
      case SocketConstants.XML_FILE_TYPE.GET_AGAINST_REFERENCE_PAYABLE:
        return EMasterDataType.AGAINST_REFERENCE_PAYABLE;
      case SocketConstants.XML_FILE_TYPE.GET_AGAINST_REFERENCE_PAYABLE:
        return EMasterDataType.AGAINST_REFERENCE_PAYABLE;
      case SocketConstants.XML_FILE_TYPE.GET_AGAINST_REFERENCE_BY_LEDGER:
        return EMasterDataType.AGAINST_REFERENCE_BY_LEDGER;
      case SocketConstants.XML_FILE_TYPE.GET_SALES_VOUCHER_NUMBER_SERIES:
        return EMasterDataType.SALES_VOUCHER_NUMBER_SERIES;
      case SocketConstants.XML_FILE_TYPE.GET_PURCHASE_VOUCHER_NUMBER_SERIES:
        return EMasterDataType.PURCHASE_VOUCHER_NUMBER_SERIES;
      case SocketConstants.XML_FILE_TYPE.GET_TRIAL_BALANCE_SHEET:
        return EMasterDataType.TRIAL_BALANCE_SHEET;
      case SocketConstants.XML_FILE_TYPE.GET_GST_CLASSIFICATION:
        return EMasterDataType.GST_CLASSIFICATION;
      case SocketConstants.XML_FILE_TYPE.GET_INVENTORY_VOUCHER_BY_LEDGER:
        return EMasterDataType.LEDGER_VOUCHERS;
      case SocketConstants.XML_FILE_TYPE.GET_COMPANY_INFO:
        return EMasterDataType.TALLY_COMPANY_INFO;
      case SocketConstants.XML_FILE_TYPE.GET_GODOWNS:
        return EMasterDataType.GODOWNS;
      default:
        return null;
    }
  }

  // Main method to convert XML to JSON
  async convertXmlToJson(xmlText: string, xmlType: string, companyId: number) {
    switch (xmlType) {
      case SocketConstants.XML_FILE_TYPE.GET_ALL_COMPANY:
        return this.handleGetAllCompany(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_CURRENT_COMPANY:
        return this.handleGetCurrentCompany(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_STOCK_ITEMS:
        return this.handleGetStockItems(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_STOCK_UNITS:
        return this.handleGetStockUnits(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_STOCK_GROUPS:
        return this.handleGetStockGroups(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_LEDGER_GROUPS:
        return this.handleGetLedgerGroups(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_LEDGERS:
        return this.handleGetLedgers(xmlText, companyId);
      case SocketConstants.XML_FILE_TYPE.GET_COST_CENTERS:
        return this.handleCostCenters(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_COMPANY_MULTIPLE_GST:
        return this.handleCompanyMultipleGst(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_COMPANY_VOUCHER_TYPE:
        return this.handleCompanyPurchaseVoucherType(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_AGAINST_REFERENCE_RECEIVABLE:
      case SocketConstants.XML_FILE_TYPE.GET_AGAINST_REFERENCE_PAYABLE:
        return this.handleCompanyAgainstReference(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_AGAINST_REFERENCE_BY_LEDGER:
        return this.handleCompanyAgainstReferenceByLedger(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_PURCHASE_VOUCHER_NUMBER_SERIES:
        return this.handleVoucherPurchaseNumberSeries(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_SALES_VOUCHER_NUMBER_SERIES:
        return this.handleVoucherSalesNumberSeries(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_TRIAL_BALANCE_SHEET:
        return this.handleTrialBalanceSheet(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_GST_CLASSIFICATION:
        return this.handleGstClassificationSheet(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_INVENTORY_VOUCHER_BY_LEDGER:
        return this.handleGetInventoryVoucherByLedger(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_MASTER_DATA:
        return this.handleSyncMasterData();
      case SocketConstants.XML_FILE_TYPE.GET_COMPANY_INFO:
        return this.handleCompanyInfo(xmlText);
      case SocketConstants.XML_FILE_TYPE.GET_GODOWNS:
        return this.handleGetGodowns(xmlText);
      case SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER:
      case SocketConstants.XML_FILE_TYPE.POST_COMPANY_STOCK:
      case SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITHOUT_ITEM:
      case SocketConstants.XML_FILE_TYPE.POST_EXPENSE_JOURNAL:
      case SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITH_ITEM:
      case SocketConstants.XML_FILE_TYPE.POST_SALES_WITHOUT_ITEM:
      case SocketConstants.XML_FILE_TYPE.POST_SALES_JOURNAL:
      case SocketConstants.XML_FILE_TYPE.POST_SALES_WITH_ITEM:
      case SocketConstants.XML_FILE_TYPE.BANK_PAYMENT:
      case SocketConstants.XML_FILE_TYPE.BANK_RECEIPT:
      case SocketConstants.XML_FILE_TYPE.BANK_CONTRA:
      case SocketConstants.XML_FILE_TYPE.POST_MASTER_DATA:
      case SocketConstants.XML_FILE_TYPE.GET_COMPANY_INFO:
        return this.convertPostResponseJsonToXml(xmlText);

      default:
        throw new Error('Unsupported XML Type');
    }
  }

  // Handler for GET_ALL_COMPANY
  private async handleGetAllCompany(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
      trim: true,
    });

    const rawCompanyList = jsonResponse?.ENVELOPE?.BODY?.DATA?.COLLECTION?.COMPANY;
    if (!rawCompanyList) {
      return [];
    }

    let companyList = CommonUtils.convertObjectIntoArray(rawCompanyList);

    return companyList.map(e => ({
      name: e.NAME?._ || null,
      guid: e.GUID?._ || null,
    }));
  }

  // Handler for GET_CURRENT_COMPANY
  private async handleGetCurrentCompany(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
      trim: true,
    });

    const rawCompanyData = jsonResponse?.ENVELOPE?.BODY?.DATA?.COLLECTION?.CURRENTCOMPANY;
    const companyName = rawCompanyData?.CURRENTCOMPANY?._;

    return {
      current_Company: {
        name: companyName || 'Unknown',
      },
    };
  }

  // Handler for Stock Items
  private async handleGetStockUnits(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
    });

    const stockUnitsRaw = jsonResponse?.ENVELOPE?.BODY?.DATA?.COLLECTION?.UNIT;

    if (!stockUnitsRaw) {
      return [];
    }

    const stockUnits = CommonUtils.convertObjectIntoArray(stockUnitsRaw);

    return stockUnits.map(unit => ({
      name: unit?.$?.NAME || null,
      guid: unit?.GUID?._ || null,
    }));
  }

  // Handler for Stock Units
  private async handleGetStockItems(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
      trim: true,
    });
    const envelope = jsonResponse?.ENVELOPE;

    if (!envelope || !envelope.STOCKITEM) {
      return [];
    }

    let stockItems = CommonUtils.convertObjectIntoArray(envelope.STOCKITEM);

    return stockItems.map(e => ({
      stockItem: e.STOCKITEM || null,
      guid: e.GUID || null,
      alterId: e.ALTERID || null,
      stockUnit: e.STOCKUNIT && !e.STOCKUNIT.includes('Not Applicable') ? e.STOCKUNIT : null,
      openingBalance: e.OPENINGBALANCE || null,
      closingBalance: e.CLOSINGBALANCE || null,
      closingRate: e.CLOSINGRATE || null,
      closingValue: e.CLOSINGVALUE || null,
    }));
  }

  // Handler for Master Data
  private async handleSyncMasterData() {
    //   this._socketService.sendMessage({
    //     event: SocketConstants.EVENT_TYPE.GET_XML_DATA,
    //     data: {
    //       xmlType: SocketConstants.XML_FILE_TYPE.GET_LEDGERS,
    //       companyId: companyId,
    //       mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid
    //     }
    //   });
    // }
  }

  // Handler for Stock Groups
  private async handleGetStockGroups(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
    });
    const stockGroupsRaw = jsonResponse?.ENVELOPE?.BODY?.DATA?.COLLECTION?.STOCKGROUP;
    if (!stockGroupsRaw) {
      return [];
    }

    const stockGroups = CommonUtils.convertObjectIntoArray(stockGroupsRaw);

    return stockGroups.map(group => ({
      name: group?.$?.NAME || null,
      guid: group?.GUID?._ || null,
    }));
  }

  // Handler for Cost center
  private async handleCostCenters(xmlText: string) {
    try {
      const jsonResponse = await parseStringPromise(xmlText, {
        explicitArray: false,
      });

      const rawCostCenter = jsonResponse?.ENVELOPE?.COSTCENTER;
      if (!rawCostCenter) {
        return [];
      }

      const costCenters = CommonUtils.convertObjectIntoArray(rawCostCenter);
      return costCenters.map(e => ({
        name: e.COSTCENTRENAME || null,
        parent_group: e.PARENTCOSTCENTRE || null,
        guid: e.COSTCENTREUUID || null,
      }));
    } catch (error) {
      throw error;
    }
  }

  private async handleCompanyMultipleGst(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
    });

    const taxUnitsRaw = jsonResponse?.ENVELOPE?.BODY?.DATA?.COLLECTION?.TAXUNIT;
    if (!taxUnitsRaw) {
      return [];
    }

    const taxUnits = CommonUtils.convertObjectIntoArray(taxUnitsRaw);

    return taxUnits.map(unit => {
      const gstDetails = unit?.GSTREGISTRATIONDETAILS || unit?.['GSTREGISTRATIONDETAILS.LIST'] || {};
      return {
        name: unit?.$?.NAME || '',
        guid: unit?.GUID?._ || '',
        gstNumber: typeof unit?.GSTREGNUMBER === 'object' ? unit?.GSTREGNUMBER?._ || '' : unit?.GSTREGNUMBER || '',
        fromDate: gstDetails?.FROMDATE || '',
        state: gstDetails?.STATE || '',
        placeOfSupply: gstDetails?.PLACEOFSUPPLY || '',
        gstr1Periodicity: gstDetails?.GSTR1PERIODICITY || '',
        registrationType: gstDetails?.REGISTRATIONTYPE || '',
      };
    });
  }

  private async handleGetLedgerGroups(xmlText: string) {
    const result = await parseStringPromise(xmlText, { explicitArray: false });

    const rawLedgerGroup = result?.ENVELOPE?.LEDGERGROUP;
    if (!rawLedgerGroup) {
      return [];
    }

    // Step 1: Convert XML data into structured objects
    const groups = CommonUtils.convertObjectIntoArray(rawLedgerGroup).map(e => ({
      groupName: e.SUBGROUP,
      parentGroupName: e.PARENTGROUP || null,
      guid: e.GUID,
      masterId: e.MASTERID,
      alterId: e.ALTERID,
      reservedName: e.RESERVEDNAME,
      children: [],
    }));

    // Step 2: Create a lookup map to track groups by name
    const groupMap = {};

    groups.forEach(group => {
      groupMap[group.groupName] = group;
    });

    // Step 3: Recursively assign child groups to their respective parents
    const rootGroups = [];

    groups.forEach(group => {
      if (group.parentGroupName && groupMap[group.parentGroupName]) {
        // If the parent exists, push this group into the parent's children array
        groupMap[group.parentGroupName].children.push(group);
      } else {
        // If there's no parent, it's a root group
        rootGroups.push(group);
      }
    });

    return rootGroups; // Returns an array of root parent groups with nested children
  }

  //Handle Ledger Group
  private async handleGetLedgers(xmlText: string, companyId: number) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
      trim: true,
    });
    const envelope = jsonResponse?.ENVELOPE;

    if (!envelope?.LEDGER) {
      return {};
    }

    let ledgers = CommonUtils.convertObjectIntoArray(envelope.LEDGER);
    let ledgersReservedGroups = CommonUtils.convertObjectIntoArray(envelope.LEDGERGROUP);

    const findTopLevelReservedGroupName = (groupName: string): string | null => {
      const group = ledgersReservedGroups.find(e => e.SUBGROUP === groupName);
      if (group) {
        if (group.RESERVEDNAME) {
          return group.RESERVEDNAME;
        } else if (group.PARENTGROUP) {
          return findTopLevelReservedGroupName(group.PARENTGROUP);
        }
        return null;
      }
    };

    const companyInfo = await this.companyRepository.findOne({ where: { id: companyId }, select: { isShowPinArea: true } });
    const csvRows = companyInfo?.isShowPinArea ? await ExcelUtils.readCSVFile(join('./pincode_area.csv')) : [];

    const ledgerWithType = ledgers.reduce((acc, curr) => {
      let groupName: string = findTopLevelReservedGroupName(curr.TYPE);
      const ADDRESS = CommonUtils.convertObjectIntoArray(curr.ADDRESSES?.ADDRESS);
      if (groupName?.length) {
        const ledger = {
          ledger: curr.NAME,
          guid: curr.GUID || null,
          subGroup: curr.TYPE || null,
          masterId: curr.MASTERID || null,
          alterId: curr.ALTERID || null,
          mailingName: curr.MAILINGNAME || null,
          state: curr.STATE || null,
          country: curr.COUNTRY || null,
          gstin: curr.GSTIN || null,
          placeOfSupply: curr.PLACEOFSUPPLY || null,
          gstRegistrationType: curr.REGISTRATIONTYPE || null,
          addressLine1: ADDRESS?.[0] || null,
          addressLine2: ADDRESS?.[1] || null,
          addressLine3: ADDRESS?.[2] || null,
          addressLine4: ADDRESS?.[3] || null,
          addressLine5: ADDRESS?.[4] || null,
          pinCode: curr.PINCODE || null,
          topLevelReservedGroup: groupName,
          area: curr.PINCODE && csvRows?.length ? csvRows?.find(e => e.Pincode == curr.PINCODE)?.AreaName?.split?.('|') : [],
        };
        (acc[groupName.toLowerCase()] ||= []).push(ledger);
      }
      return acc;
    }, {});
    return ledgerWithType;
  }

  private async handleCompanyPurchaseVoucherType(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
      trim: true,
    });

    const collection = jsonResponse?.ENVELOPE?.BODY?.DATA?.COLLECTION;

    if (!collection) {
      throw [];
    }

    // Ensure VOUCHERTYPE is always an array
    const voucherTypes = CommonUtils.convertObjectIntoArray(collection.VOUCHERTYPE);

    const findPatentGroupName = name => {
      const parentVoucherType = voucherTypes.find(e => e.$.NAME === name);
      if (parentVoucherType) {
        return parentVoucherType.$.RESERVEDNAME || parentVoucherType.$.NAME;
      } else {
        return null;
      }
    };

    // Map the data into structured objects
    const voucherTypeItems = voucherTypes.map((item: any) => {
      const seriesList = item['VOUCHERNUMBERSERIES.LIST'];
      const normalizedSeriesList = Array.isArray(seriesList) ? seriesList : seriesList ? [seriesList] : [];

      return {
        purchaseVoucherType: item.$.NAME,
        guid: item.GUID._,
        parent: findPatentGroupName(item.PARENT._),
        voucherNumberSeries: normalizedSeriesList.map(series => {
          // Normalize PREFIXLIST.LIST to always be an array
          const prefixList = series['PREFIXLIST.LIST'];
          const normalizedPrefixList = Array.isArray(prefixList) ? prefixList : prefixList ? [prefixList] : [];

          // Normalize SUFFIXLIST.LIST to always be an array
          const suffixList = series['SUFFIXLIST.LIST'];
          const normalizedSuffixList = Array.isArray(suffixList) ? suffixList : suffixList ? [suffixList] : [];

          return {
            name: series.NAME,
            numberingMethod: series.NUMBERINGMETHOD,
            numberingSubMethod: series.NUMBERINGSUBMETHOD,
            preventDuplicates: series.PREVENTDUPLICATES,
            prefillZero: series.PREFILLZERO,
            isDefault: series.ISDEFAULT,
            useDeletedVchNum: series.USEDELETEDVCHNUM,
            beginningNumber: series.BEGINNINGNUMBER,
            widthOfNumber: series.WIDTHOFNUMBER,
            prevMasterId: series.PREVMASTERID,
            prefixList: normalizedPrefixList.map(prefix => ({
              date: prefix.DATE,
              name: prefix.NAME,
            })),
            suffixList: normalizedSuffixList.map(suffix => ({
              date: suffix.DATE,
              name: suffix.NAME,
            })),
            restartFromList: series['RESTARTFROMLIST.LIST']
              ? {
                  date: series['RESTARTFROMLIST.LIST'].DATE,
                  restartFrom: series['RESTARTFROMLIST.LIST'].RESTARTFROM,
                  periodBeginningNum: series['RESTARTFROMLIST.LIST'].PERIODBEGINNIGNUM,
                }
              : null,
          };
        }),
      };
    });

    return voucherTypeItems;
  }

  private async handleCompanyInfo(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
      trim: true,
    });
    const envelope = jsonResponse?.ENVELOPE?.BODY?.DATA?.COLLECTION?.COMPANY;

    const companyInfo = {
      companyName: envelope?.NAME?._,
      companyGUID: envelope?.GUID?._,
      companyStartDate: envelope?.STARTINGFROM?._,
      companyNumber: envelope?.COMPANYNUMBER?._,
    };

    return companyInfo;
  }

  private async handleGetGodowns(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
      trim: true,
    });
    const godownList = CommonUtils.convertObjectIntoArray(jsonResponse?.ENVELOPE?.GODOWN);
    return godownList?.map(e => ({
      name: e.NAME,
      parent: e.PARENT,
      guid: e.GUID,
    }));
  }

  async convertJsonToXml(myJsonObject: any, xmlType: string, xmlText: string, tallySelectedCompany: ITallyCompanyModel, clientDetails: AuthenticatedSocket) {
    switch (xmlType) {
      case SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER:
        return this.handleCreateLedger(myJsonObject, xmlText, clientDetails);
      case SocketConstants.XML_FILE_TYPE.POST_COMPANY_STOCK:
        return this.handleCreateStock(myJsonObject, xmlText, clientDetails);
      case SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITHOUT_ITEM:
        return this.expenseSocketHelperService.handleCreateExpenseWithoutItem(myJsonObject, xmlText, tallySelectedCompany, clientDetails);
      case SocketConstants.XML_FILE_TYPE.POST_EXPENSE_JOURNAL:
        return this.expenseSocketHelperService.handleCreateExpenseJournal(myJsonObject, xmlText, tallySelectedCompany, clientDetails);
      case SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITH_ITEM:
        return this.expenseSocketHelperService.handleCreateExpenseWithItem(myJsonObject, xmlText, tallySelectedCompany, clientDetails);
      case SocketConstants.XML_FILE_TYPE.BANK_PAYMENT:
        return this.bankSocketHelperService.handleBankPayment(myJsonObject, xmlText, tallySelectedCompany, clientDetails);
      case SocketConstants.XML_FILE_TYPE.BANK_RECEIPT:
        return this.bankSocketHelperService.handleBankReceipt(myJsonObject, xmlText, tallySelectedCompany, clientDetails);
      case SocketConstants.XML_FILE_TYPE.BANK_CONTRA:
        return this.bankSocketHelperService.handleBankContra(myJsonObject, xmlText, tallySelectedCompany, clientDetails);
      case SocketConstants.XML_FILE_TYPE.POST_SALES_WITHOUT_ITEM:
        return this.saleSocketHelperService.handleCreateSalesWithoutItem(myJsonObject, xmlText, tallySelectedCompany, clientDetails);
      case SocketConstants.XML_FILE_TYPE.POST_SALES_JOURNAL:
        return this.saleSocketHelperService.handleCreateSalesJournal(myJsonObject, xmlText, tallySelectedCompany, clientDetails);
      case SocketConstants.XML_FILE_TYPE.POST_SALES_WITH_ITEM:
        return this.saleSocketHelperService.handleCreateSalesWithItem(myJsonObject, xmlText, tallySelectedCompany, clientDetails);
      case SocketConstants.XML_FILE_TYPE.POST_MASTER_DATA:
        return this.postMasterDataEvent(myJsonObject, xmlText, clientDetails);
      default:
        throw new Error('Unsupported XML Type');
    }
  }

  //Handle Create Ledger
  private async handleCreateLedger(myJsonObject: LedgerMaster, xmlText: string, clientDetails: AuthenticatedSocket) {
    const tallyMasterData = await this.tallyMasterDataRepository.findOne({
      where: {
        type: EMasterDataType.TALLY_COMPANY_INFO,
        companyId: clientDetails.companyId,
      },
      select: {
        filePath: true,
      },
    });

    if (!tallyMasterData) {
      throw new BadRequestException(responseMessage.syncDataMsg('creating stock'));
    }

    const tallyCompanyInfo: ITallyCompanyInfo = await this.commonService.findZipJsonFromS3(tallyMasterData.filePath, process.env.AWS_MASTER_DATA_BUCKET);
    let wholeCrDrTag = '';
    let wholeIncExpTag = '';
    if (myJsonObject.ledgerGroupType === ELedgerGroupType.CR_DR) {
      const xmlTextList = await this.socketUtilityHelperService.findTallyXmlText([SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER_CR_DR_TAG]);
      const crDrTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER_CR_DR_TAG)?.['xmlText'];
      if (crDrTagXml) {
        wholeCrDrTag += crDrTagXml
          .replaceAll('${checkForCreditDays}', myJsonObject.checkForCreditDays ? 'Yes' : 'No')
          .replaceAll('${creditLimit}', myJsonObject.creditLimit?.toString() || '')
          .replaceAll('${mailingAddress1}', myJsonObject.mailingAddress1 || '')
          .replaceAll('${mailingAddress2}', myJsonObject.mailingAddress2 || '')
          .replaceAll('${mailingAddress3}', myJsonObject.mailingAddress3 || '')
          .replaceAll('${mailingAddress4}', myJsonObject.mailingAddress4 || '')
          .replaceAll('${mailingAddress5}', myJsonObject.mailingAddress5 || '')
          .replaceAll('${companyStartDate}', tallyCompanyInfo?.companyStartDate)
          .replaceAll('${pinCode}', myJsonObject.pinCode || '')
          .replaceAll('${mailingName}', myJsonObject.mailingName || '')
          .replaceAll('${state}', myJsonObject.state || '')
          .replaceAll('${country}', myJsonObject.country || '')
          .replaceAll('${pan}', myJsonObject.pan || '')
          .replaceAll('${gstRegistrationType}', myJsonObject.gstRegistrationType || '')
          .replaceAll('${placeOfSupply}', myJsonObject.placeOfSupply || '')
          .replaceAll('${gstIn}', myJsonObject.gstIn || '')
          .replaceAll('${otherTerritory}', myJsonObject.otherTerritory ? 'Yes' : 'No');
      }
    } else if (myJsonObject.ledgerGroupType === ELedgerGroupType.INC_EXP) {
      const xmlTextList = await this.socketUtilityHelperService.findTallyXmlText([SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER_INC_EXP_TAG]);
      const incExpTagXml: string = xmlTextList.find(e => e['xmlType'] === SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER_INC_EXP_TAG)?.['xmlText'];
      if (incExpTagXml) {
        wholeIncExpTag += incExpTagXml
          .replaceAll('${appropriateTo}', myJsonObject.appropriateTo || '')
          .replaceAll('${gstApplicable}', myJsonObject.gstApplicable || '')
          .replaceAll('${typeOfSupply}', myJsonObject.typeOfSupply || '')
          .replaceAll('${companyStartDate}', tallyCompanyInfo?.companyStartDate)
          .replaceAll('${hsnSacSource}', myJsonObject.hsnSacSource || '')
          .replaceAll('${hsnClassification}', myJsonObject.hsnClassification || '')
          .replaceAll('${hsnSac}', myJsonObject.hsnSac || '')
          .replaceAll('${hsnDescription}', myJsonObject.hsnDescription || '')
          .replaceAll('${taxabilityType}', myJsonObject.taxabilityType || '')
          .replaceAll('${gstSource}', myJsonObject.gstSource || '')
          .replaceAll('${gstClassification}', myJsonObject.gstClassification || '')
          .replaceAll('${itcIneligible}', myJsonObject.itcIneligible ? '&#4; Not Applicable' : '&#4; Applicable')
          .replaceAll('${rcmApplicable}', myJsonObject.rcmApplicable ? '&#4; Applicable' : '&#4; Not Applicable')
          .replaceAll('${CGST}', myJsonObject.gstRate && !isNaN(myJsonObject.gstRate) ? (Number(myJsonObject.gstRate) / 2).toFixed(2) : '')
          .replaceAll('${SGST}', myJsonObject.gstRate && !isNaN(myJsonObject.gstRate) ? (Number(myJsonObject.gstRate) / 2).toFixed(2) : '')
          .replaceAll('${IGST}', myJsonObject.gstRate && !isNaN(myJsonObject.gstRate) ? myJsonObject.gstRate.toFixed(2) : '');
      }
    }

    const parsedXml = xmlText
      .replaceAll('${ledgerName}', myJsonObject.ledgerName)
      .replaceAll('${ledgerGroup}', myJsonObject.groupName)
      .replaceAll('${maintainBalance}', myJsonObject.maintainBalance ? 'Yes' : 'No')
      .replaceAll('${creditPeriod}', myJsonObject.creditPeriod?.toString() || '')
      .replaceAll('${crDrTag}', wholeCrDrTag || '')
      .replaceAll('${incExpTag}', wholeIncExpTag || '');

    return CommonUtils.sanitizeXmlText(parsedXml);
  }

  //Handle Create Stock Items
  private async handleCreateStock(myJsonObject: StockMaster, xmlText: string, clientDetails: AuthenticatedSocket) {
    const tallyMasterData = await this.tallyMasterDataRepository.findOne({
      where: {
        type: EMasterDataType.TALLY_COMPANY_INFO,
        companyId: clientDetails.companyId,
      },
      select: {
        filePath: true,
      },
    });

    if (!tallyMasterData) {
      throw new BadRequestException(responseMessage.syncDataMsg('creating stock'));
    }

    const tallyCompanyInfo: ITallyCompanyInfo = await this.commonService.findZipJsonFromS3(tallyMasterData.filePath, process.env.AWS_MASTER_DATA_BUCKET);

    const parsedXml = xmlText
      .replaceAll('${stockName}', myJsonObject.stockName)
      .replaceAll('${stockGroup}', myJsonObject.stockGroup ?? '')
      .replaceAll('${unit}', myJsonObject.unit ?? '')
      .replaceAll('${gstApplicable}', myJsonObject.gstApplicable ?? '')
      .replaceAll('${hsnSource}', myJsonObject.hsnSource ?? '')
      .replaceAll('${hsnClassification}', myJsonObject.hsnClassification ?? '')
      .replaceAll('${hsnCode}', myJsonObject.hsnCode ?? '')
      .replaceAll('${gstSource}', myJsonObject.gstSource ?? '')
      .replaceAll('${gstClassification}', myJsonObject.gstClassification ?? '')
      .replaceAll('${typeOfSupply}', myJsonObject.typeOfSupply ?? '')
      .replaceAll('${taxabilityType}', myJsonObject.taxabilityType ?? '')
      .replaceAll('${itcIneligible}', myJsonObject.itcIneligible ? '&#4; Not Applicable' : '&#4; Applicable')
      .replaceAll('${rcmApplicable}', myJsonObject.rcmApplicable ? '&#4; Applicable' : '&#4; Not Applicable')
      .replaceAll('${CGST}', myJsonObject.gstRate && !isNaN(myJsonObject.gstRate) ? (Number(myJsonObject.gstRate) / 2).toFixed(2) : '')
      .replaceAll('${SGST}', myJsonObject.gstRate && !isNaN(myJsonObject.gstRate) ? (Number(myJsonObject.gstRate) / 2).toFixed(2) : '')
      .replaceAll('${IGST}', myJsonObject.gstRate && !isNaN(myJsonObject.gstRate) ? myJsonObject.gstRate.toFixed(2) : '')
      .replaceAll('${companyStartDate}', tallyCompanyInfo?.companyStartDate);
    return CommonUtils.sanitizeXmlText(parsedXml);
  }

  private async postMasterDataEvent(myJsonObject: { [key: string]: any }, xmlText: string, clientDetails: AuthenticatedSocket) {
    switch (myJsonObject.xmlType) {
      case SocketConstants.XML_FILE_TYPE.POST_COMPANY_STOCK: {
        const jsonData = await this.stockMasterService.findAllUnSync({ companyId: clientDetails.companyId });

        let combinedXml = '';
        for (const myJsonObject of jsonData) {
          combinedXml += await this.handleCreateStock(myJsonObject, xmlText, clientDetails);
        }
        return CommonUtils.sanitizeXmlText(combinedXml);
      }
      case SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER: {
        const jsonData = await this.ledgerMasterService.findAllUnSync({ companyId: clientDetails.companyId });

        let combinedXml = '';
        for (const myJsonObject of jsonData) {
          combinedXml += await this.handleCreateLedger(myJsonObject, xmlText, clientDetails);
        }
        return CommonUtils.sanitizeXmlText(combinedXml);
      }
      default:
        break;
    }
  }

  private async handleCompanyAgainstReference(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
      trim: true,
    });

    const envelope = jsonResponse?.ENVELOPE;

    if (!envelope) {
      return [];
    }

    // Ensure BILLFIXED is always an array
    const bills = CommonUtils.convertObjectIntoArray(envelope.BILLFIXED);

    // Extract other standalone values
    const billCL = envelope.BILLCL;
    const billDue = envelope.BILLDUE;
    const billOverdue = envelope.BILLOVERDUE;

    // Map the data into structured objects
    const billItems = bills.map((bill: any, index: number) => ({
      billDate: bill.BILLDATE,
      billRef: bill.BILLREF,
      billParty: bill.BILLPARTY,
      billCL: Array.isArray(billCL) ? billCL[index] : billCL,
      billDue: Array.isArray(billDue) ? billDue[index] : billDue,
      billOverdue: Array.isArray(billOverdue) ? billOverdue[index] : billOverdue,
    }));

    return billItems;
  }

  private async handleCompanyAgainstReferenceByLedger(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false, // Converts single objects into direct properties
      trim: true, // Trims whitespace
    });

    const envelope = jsonResponse?.ENVELOPE;
    if (!envelope) {
      throw new Error('Invalid XML response: Missing ENVELOPE node');
    }

    // Ensure BILLFIXED is always an array
    const bills = Array.isArray(envelope.BILLFIXED) ? envelope.BILLFIXED : envelope.BILLFIXED ? [envelope.BILLFIXED] : [];

    // Extract standalone values
    const billCL = Array.isArray(envelope.BILLCL) ? envelope.BILLCL : [envelope.BILLCL];
    const billDue = Array.isArray(envelope.BILLDUE) ? envelope.BILLDUE : [envelope.BILLDUE];
    const billOverdue = Array.isArray(envelope.BILLOVERDUE) ? envelope.BILLOVERDUE : [envelope.BILLOVERDUE];

    // Map the data into structured objects
    const billItems = bills.map((bill: any, index: number) => ({
      billDate: bill.BILLDATE || null,
      billRef: bill.BILLREF || null,
      billCL: billCL[index] || null,
      billDue: billDue[index] || null,
      billOverdue: billOverdue[index] || null,
    }));

    return billItems;
  }

  private async handleVoucherPurchaseNumberSeries(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false, // Convert single-item arrays to objects
      trim: true,
    });

    const envelope = jsonResponse?.ENVELOPE;
    if (!envelope) {
      console.log('ENVELOPE not found');
      return [];
    }

    // Navigate to VOUCHERTYPE inside the XML structure
    const voucherType = envelope?.BODY?.DATA?.TALLYMESSAGE?.VOUCHERTYPE;
    if (!voucherType) {
      console.log('VOUCHERTYPE not found in parsed JSON');
      return [];
    }

    // Ensure VOUCHERNUMBERSERIES.LIST is always an array
    const voucherSeriesList = voucherType?.['VOUCHERNUMBERSERIES.LIST']
      ? Array.isArray(voucherType['VOUCHERNUMBERSERIES.LIST'])
        ? voucherType['VOUCHERNUMBERSERIES.LIST']
        : [voucherType['VOUCHERNUMBERSERIES.LIST']]
      : [];

    // Function to extract `_` value or return null if not available
    const extractValue = (field: any) => (field && typeof field === 'object' && '_' in field ? field._ : field || null);

    // Format the data properly
    const formattedData = voucherSeriesList.map(series => ({
      name: extractValue(series?.NAME),
      numberingMethod: extractValue(series?.NUMBERINGMETHOD),
      numberingSubMethod: extractValue(series?.NUMBERINGSUBMETHOD),
      preventDuplicates: extractValue(series?.PREVENTDUPLICATES),
      prefillingZero: extractValue(series?.PREFILLZERO),
      isDefault: extractValue(series?.ISDEFAULT),
      beginningNumber: extractValue(series?.BEGINNINGNUMBER),
      widthOfNumber: extractValue(series?.WIDTHOFNUMBER),
      prevMasterId: extractValue(series?.PREVMASTERID),
    }));

    return formattedData;
  }

  private async handleVoucherSalesNumberSeries(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false, // Convert single-item arrays to objects
      trim: true,
    });

    const envelope = jsonResponse?.ENVELOPE;
    if (!envelope) {
      console.log('ENVELOPE not found');
      return [];
    }

    // Navigate to VOUCHERTYPE inside the XML structure
    const voucherType = envelope?.BODY?.DATA?.TALLYMESSAGE?.VOUCHERTYPE;
    if (!voucherType) {
      console.log('VOUCHERTYPE not found in parsed JSON');
      return [];
    }

    // Ensure VOUCHERNUMBERSERIES.LIST is always an array
    const voucherSeriesList = voucherType?.['VOUCHERNUMBERSERIES.LIST']
      ? Array.isArray(voucherType['VOUCHERNUMBERSERIES.LIST'])
        ? voucherType['VOUCHERNUMBERSERIES.LIST']
        : [voucherType['VOUCHERNUMBERSERIES.LIST']]
      : [];

    // Function to extract `_` value or return null if not available
    const extractValue = (field: any) => (field && typeof field === 'object' && '_' in field ? field._ : field || null);

    // Format the data properly
    const formattedData = voucherSeriesList.map(series => ({
      name: extractValue(series?.NAME),
      numberingMethod: extractValue(series?.NUMBERINGMETHOD),
      numberingSubMethod: extractValue(series?.NUMBERINGSUBMETHOD),
      preventDuplicates: extractValue(series?.PREVENTDUPLICATES),
      prefillingZero: extractValue(series?.PREFILLZERO),
      isDefault: extractValue(series?.ISDEFAULT),
      beginningNumber: extractValue(series?.BEGINNINGNUMBER),
      widthOfNumber: extractValue(series?.WIDTHOFNUMBER),
      prevMasterId: extractValue(series?.PREVMASTERID),
    }));

    return formattedData;
  }

  private async handleTrialBalanceSheet(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false, // Convert single-item arrays to objects
      trim: true,
    });

    const envelope = jsonResponse?.ENVELOPE;
    if (!envelope) {
      console.log('ENVELOPE not found');
      return [];
    }

    // Extract DSPACCNAME and DSPACCINFO
    const dspAccNames = envelope?.DSPACCNAME;
    const dspAccInfo = envelope?.DSPACCINFO;

    if (!dspAccNames || !dspAccInfo) {
      console.log('DSPACCNAME or DSPACCINFO not found');
      return [];
    }

    // Extract DSPDISPNAME and related amounts
    const extractValue = (field: any) => (field && typeof field === 'object' && '_' in field ? field._ : field || null);

    const accounts = [];

    // Assuming DSPACCNAME is a list
    const accNameList = Array.isArray(dspAccNames) ? dspAccNames : [dspAccNames];
    const accInfoList = Array.isArray(dspAccInfo) ? dspAccInfo : [dspAccInfo];

    // Combine DSPACCNAME and DSPACCINFO based on their order
    accNameList.forEach((acc, index) => {
      const name = extractValue(acc?.DSPDISPNAME);

      // Access corresponding DSPACCINFO for the same account
      const accInfo = accInfoList[index];
      const drAmt = extractValue(accInfo?.DSPDRAMT?.DSPDRAMTA);
      const crAmt = extractValue(accInfo?.DSPCRAMT?.DSPCRAMTA);
      const clAmt = extractValue(accInfo?.DSPCLAMT?.DSPCLAMTA);

      // Ensure we have a valid name and account info
      if (name) {
        accounts.push({
          name,
          debitAmount: drAmt || '0',
          creditAmount: crAmt || '0',
          closingAmount: clAmt || '0',
        });
      }
    });

    return accounts;
  }

  private async handleGstClassificationSheet(xmlText: string) {
    try {
      const jsonResponse = await parseStringPromise(xmlText, {
        explicitArray: false,
        trim: true,
      });

      const collection = jsonResponse?.ENVELOPE?.BODY?.DATA?.COLLECTION;
      if (!collection) {
        console.log('COLLECTION not found');
        return [];
      }

      const gstClassifications = collection?.GSTCLASSIFICATION;
      if (!gstClassifications) {
        console.log('GSTCLASSIFICATION not found');
        return [];
      }

      const extractedData = [];

      const extractValue = (field: any) => (field && typeof field === 'object' && '_' in field ? field._ : field || null);

      const gstList = Array.isArray(gstClassifications) ? gstClassifications : [gstClassifications];

      gstList.forEach(gstItem => {
        const gstName = extractValue(gstItem?.$?.NAME);
        const gstDetails = gstItem?.['GSTDETAILS.LIST'];
        const stateWiseDetails = gstItem?.['GSTDETAILS.LIST']?.['STATEWISEDETAILS.LIST'];
        const hsnDetails = gstItem?.['HSNDETAILS.LIST'];

        const gstClassification = {
          gstClassificationName: gstName,
          gstDetails: {},
          stateWiseDetails: [],
          hsnDetails: {},
        };

        if (gstDetails) {
          const detail = gstDetails;
          const applicableFrom = extractValue(detail?.APPLICABLEFROM);
          const taxability = extractValue(detail?.TAXABILITY);
          const reverseChargeRate = extractValue(detail?.REVERSECHARGERATE);
          const rcmApplicable = extractValue(detail?.ISREVERSECHARGEAPPLICABLE);
          const itcIneligible = extractValue(detail?.GSTINELIGIBLEITC);

          gstClassification.gstDetails = {
            applicableFrom,
            taxability,
            reverseChargeRate,
            rcmApplicable,
            itcIneligible,
          };
        }

        if (stateWiseDetails) {
          const stateName = extractValue(stateWiseDetails?.STATENAME);
          const rateDetails = stateWiseDetails?.['RATEDETAILS.LIST'];

          if (rateDetails) {
            gstClassification.stateWiseDetails.push({
              stateName,
              rateDetails: rateDetails.map(rateDetail => ({
                dutyHead: extractValue(rateDetail?.GSTRATEDUTYHEAD),
                rate: extractValue(rateDetail?.GSTRATE),
                ratePerUnit: extractValue(rateDetail?.GSTRATEPERUNIT),
                evaluationType: extractValue(rateDetail?.GSTRATEVALUATIONTYPE),
              })),
            });
          }
        }

        if (hsnDetails) {
          const hsnCode = extractValue(hsnDetails?.HSNCODE);
          const hsnDescription = extractValue(hsnDetails?.HSN);
          const applicableFrom = extractValue(hsnDetails?.APPLICABLEFROM);
          const classificationName = extractValue(hsnDetails?.HSNCLASSIFICATIONNAME);
          const hsnSacDetails = extractValue(hsnDetails?.SRCOFHSNDETAILS);

          gstClassification.hsnDetails = {
            hsnCode,
            hsnDescription,
            applicableFrom,
            classificationName,
            hsnSacDetails,
          };
        }

        extractedData.push(gstClassification);
      });

      return extractedData;
    } catch (error) {
      console.error('Error processing the XML:', error);
      return [];
    }
  }

  private async handleGetInventoryVoucherByLedger(xmlText: string): Promise<IInventoryVoucherByLedger[]> {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false, // Convert single-item arrays to objects
      trim: true,
    });

    const voucherRawData = CommonUtils.convertObjectIntoArray(jsonResponse?.ENVELOPE?.BODY?.DATA?.COLLECTION?.VOUCHER);

    return voucherRawData.map(e => ({
      guid: e.GUID,
      date: e.DATE?._,
      voucherNumber: e.VOUCHERNUMBER,
      voucherType: e.VOUCHERTYPENAME,
      partyLedger: e.PARTYLEDGERNAME?._,
      inventoryList: CommonUtils.convertObjectIntoArray(e['ALLINVENTORYENTRIES.LIST']).map(i => ({
        stockItemName: i.STOCKITEMNAME?._,
        amount: i.AMOUNT?._,
        qty: i.ACTUALQTY?._,
        discount: i.DISCOUNT?._,
        rate: i.RATE?._,
      })),
      otherLedgers: CommonUtils.convertObjectIntoArray(e['LEDGERENTRIES.LIST']).map(o => ({
        amount: o.AMOUNT?._,
        ledgerName: o.LEDGERNAME?._,
        isPartyLedger: o.ISPARTYLEDGER?._ === 'Yes',
      })),
    }));
  }

  /**
   * This method will call from socket to update invoice status after user approve
   * @param expenseId
   * @param errorMsg
   * @param client
   */
  async updateInvoiceAfterTallyResponse(xmlType: string, json: object, errorMsg: string, client: AuthenticatedSocket) {
    switch (xmlType) {
      case SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITHOUT_ITEM:
      case SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITH_ITEM:
      case SocketConstants.XML_FILE_TYPE.POST_EXPENSE_JOURNAL:
        await this.expenseSocketHelperService.updateExpenseAfterTallyResponse(json?.['expenseId'], errorMsg, client);
        break;
      case SocketConstants.XML_FILE_TYPE.POST_SALES_WITH_ITEM:
      case SocketConstants.XML_FILE_TYPE.POST_SALES_WITHOUT_ITEM:
      case SocketConstants.XML_FILE_TYPE.POST_SALES_JOURNAL:
        await this.saleSocketHelperService.updateSaleAfterTallyResponse(json?.['salesId'], errorMsg, client);
        break;
      case SocketConstants.XML_FILE_TYPE.BANK_PAYMENT:
      case SocketConstants.XML_FILE_TYPE.BANK_RECEIPT:
      case SocketConstants.XML_FILE_TYPE.BANK_CONTRA:
        await this.bankSocketHelperService.updateBankTransactionAfterTallyResponse(json?.['transactionId'], errorMsg, client);
        break;
      default:
        break;
    }
  }

  async convertPostResponseJsonToXml(xmlText: string) {
    const jsonResponse = await parseStringPromise(xmlText, {
      explicitArray: false,
      trim: true,
      ignoreAttrs: true, // <--- IMPORTANT
    });

    const isCreated =
      jsonResponse?.RESPONSE?.ERRORS &&
      jsonResponse?.RESPONSE?.ERRORS === '0' &&
      (jsonResponse?.RESPONSE?.EXCEPTIONS === undefined || jsonResponse?.RESPONSE?.EXCEPTIONS === '0') &&
      (jsonResponse?.RESPONSE?.CREATED > '0' || jsonResponse?.RESPONSE?.ALTERED > '0');
    const errorMsg = isCreated
      ? null
      : jsonResponse?.RESPONSE?.LINEERROR ||
        (jsonResponse?.RESPONSE?.EXCEPTIONS > '0' || jsonResponse?.RESPONSE?.ERRORS > '0'
          ? `${jsonResponse?.RESPONSE?.EXCEPTIONS || jsonResponse?.RESPONSE?.ERRORS} exception occured in tally`
          : '') ||
        responseMessage.errorOccurred('pushing data into tally');

    return {
      isCreated,
      errorMsg,
    };
  }
}

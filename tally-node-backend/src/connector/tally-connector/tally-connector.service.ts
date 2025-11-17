import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IInventoryVoucherByLedger, ILedgerGroupWise, IStockItemLedgerDataModel, ITrialBalanceSheet, LedgerGroupName } from 'src/common/models/tally-master-data.model';
import { CommonService } from 'src/common/service/common.service';
import { EMasterDataType } from 'src/common/utilities/db.utils';
import { TallyMasterData } from 'src/entities/tallyMasterData.entity';
import { In, Repository } from 'typeorm';
import { FetchRetailerDto } from './dto/fetch-retailer.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { FetchLastFiveOrdersDto } from './dto/ftech-last-five-orders.dto';
import { FetchSkuDto } from './dto/fetch-sku.dto';
import { FetchOutstandingDto } from './dto/fetch-outstanding.dto';
import { TallyCompany } from 'src/entities/tallyMappingCompany.entity';
import { SocketConstants } from 'src/common/constants/socket.constant';
import { TallyConnectorHelperService } from './helper/tally-connector.helper.service';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { ApproveOrdersDto } from './dto/approve-orders.dto';
import { Response } from 'express';
import { ExcelUtils } from 'src/common/utilities/excel.utils';
import { ValidateOrderDto } from './dto/validate-order.dto';

@Injectable()
export class TallyConnectorService {
  constructor(
    private readonly commonService: CommonService,
    private readonly tallyConnectorHelperService: TallyConnectorHelperService,

    @InjectRepository(TallyMasterData)
    private tallyMasterDataRepository: Repository<TallyMasterData>,

    @InjectRepository(TallyCompany)
    private tallyCompanyRepository: Repository<TallyCompany>,
  ) {}

  async fetchRetailer(fetchRetailerDto: FetchRetailerDto, req: any) {
    const companyId = req.userDetails.apiKeyCompany;

    const tallyMasterData = await this.tallyMasterDataRepository.findOne({
      where: {
        type: EMasterDataType.LEDGERS,
        companyId: companyId,
      },
      select: {
        filePath: true,
      },
    });

    if (!tallyMasterData) {
      throw new BadRequestException(responseMessage.syncDataMsg('fetching retailer'));
    }
    const ledgerGroupWise: ILedgerGroupWise = await this.commonService.findZipJsonFromS3(tallyMasterData.filePath, process.env.AWS_MASTER_DATA_BUCKET);

    const retailers = ledgerGroupWise[LedgerGroupName.SUNDRY_DEBTORS];

    let response = retailers
      ?.filter(e => {
        const addressStr = (e.addressLine1 || '') + (e.addressLine2 || '') + (e.addressLine3 || '') + (e.addressLine4 || '') + (e.addressLine5 || '');

        if (fetchRetailerDto.city && !addressStr.toLowerCase().includes(fetchRetailerDto.city.toLowerCase())) {
          return false;
        }

        if (fetchRetailerDto.pincode && e.pinCode !== fetchRetailerDto.pincode) {
          return false;
        }

        if (fetchRetailerDto.name && !e.ledger?.toLowerCase()?.includes(fetchRetailerDto.name?.toLowerCase())) {
          return false;
        }

        return true;
      })
      ?.map(e => ({
        name: e.ledger,
        address: (e.addressLine1 || '') + (e.addressLine2 || '') + (e.addressLine3 || '') + (e.addressLine4 || '') + (e.addressLine5 || ''),
        pincode: e.pinCode,
        area: e.area,
      }));

    if (!response?.length) {
      if (fetchRetailerDto.city) {
        throw new BadRequestException(responseMessage.noDataFoundConnectorMsg('retailers', 'city', fetchRetailerDto.city));
      } else if (fetchRetailerDto.pincode) {
        throw new BadRequestException(responseMessage.noDataFoundConnectorMsg('retailers', 'pincode', fetchRetailerDto.pincode));
      } else if (fetchRetailerDto.name) {
        throw new BadRequestException(responseMessage.noDataFoundConnectorMsg('retailers', 'name', fetchRetailerDto.name));
      } else {
        throw new BadRequestException(responseMessage.notFoundMessage('retailers'));
      }
    }

    if (fetchRetailerDto.sort && fetchRetailerDto.order) {
      response = CommonUtils.sortArray(response, fetchRetailerDto.sort, fetchRetailerDto.order);
    }

    if (+fetchRetailerDto.page && +fetchRetailerDto.limit) {
      return CommonUtils.paginateArray(response, +fetchRetailerDto.page, +fetchRetailerDto.limit);
    } else {
      return CommonUtils.paginateArray(response);
    }
  }

  async fetchLastFiveOrder(retailerId: string, fetchLastFiveOrdersDto: FetchLastFiveOrdersDto, req: any) {
    const companyId = req.userDetails.apiKeyCompany;

    const tallyCompanyInfo = await this.tallyCompanyRepository.findOne({ where: { companyId } });

    if (!tallyCompanyInfo) {
      throw new BadRequestException(responseMessage.subscribeCompanyWithTally());
    }

    const response: IInventoryVoucherByLedger[] = await this.tallyConnectorHelperService.getDataFromTally({
      companyId,
      apiKey: req.userDetails.apiKey,
      tallyGuid: tallyCompanyInfo.tallyGuid,
      tallyCompanyName: tallyCompanyInfo.tallyCompanyName,
      xmlType: SocketConstants.XML_FILE_TYPE.GET_INVENTORY_VOUCHER_BY_LEDGER,
      json: {
        ledgerName: retailerId,
      },
    });
    if (!response?.length) {
      throw new BadRequestException(responseMessage.noDataFoundConnectorMsg('orders', 'retailer', retailerId));
    }
    const orders = response
      .sort((a, b) => +b.date - +a.date)
      .map(e => ({
        order_id: e.voucherNumber,
        order_details: e.inventoryList
          ?.map(i => ({
            name: i.stockItemName || null,
            quantity: i.qty || null,
            unit_price: i.rate || null,
            total_price: i.amount || null,
          }))
          .concat(
            e.otherLedgers
              ?.filter(o => !o.isPartyLedger)
              .map(o => ({
                name: o.ledgerName || null,
                quantity: null,
                unit_price: null,
                total_price: o.amount,
              })) || [],
          ),
        total_amount: e.otherLedgers?.find(o => o.isPartyLedger)?.amount || null,
        retailer: e.partyLedger || null,
      }));
    if (+fetchLastFiveOrdersDto.page && +fetchLastFiveOrdersDto.limit) {
      return CommonUtils.paginateArray(orders, +fetchLastFiveOrdersDto.page, +fetchLastFiveOrdersDto.limit);
    } else {
      return CommonUtils.paginateArray(orders);
    }
  }

  async fetchSKU(fetchSkuDto: FetchSkuDto, req: any) {
    const companyId = req.userDetails.apiKeyCompany;

    const tallyMasterData = await this.tallyMasterDataRepository.findOne({
      where: {
        type: EMasterDataType.STOCK_ITEMS,
        companyId: companyId,
      },
      select: {
        filePath: true,
      },
    });

    if (!tallyMasterData) {
      throw new BadRequestException(responseMessage.syncDataMsg('fetching SKU'));
    }
    const stockItems: IStockItemLedgerDataModel[] = await this.commonService.findZipJsonFromS3(tallyMasterData.filePath, process.env.AWS_MASTER_DATA_BUCKET);

    let response = stockItems
      .filter(e => {
        if (fetchSkuDto.brand && !e.stockItem.toLowerCase().includes(fetchSkuDto.brand.toLowerCase())) {
          return false;
        }

        if (fetchSkuDto.type && !e.stockItem.toLowerCase().includes(fetchSkuDto.type.toLowerCase())) {
          return false;
        }

        if (fetchSkuDto.modelNo && !e.stockItem.toLowerCase().includes(fetchSkuDto.modelNo.toLowerCase())) {
          return false;
        }

        if (fetchSkuDto.sku && e.stockItem.toLowerCase() !== fetchSkuDto.sku.toLowerCase()) {
          return false;
        }

        if (fetchSkuDto.variation && !e.stockItem.toLowerCase().includes(fetchSkuDto.variation.toLowerCase())) {
          return false;
        }

        if (fetchSkuDto.searchTerm && !e.stockItem.toLowerCase().includes(fetchSkuDto.searchTerm.toLowerCase())) {
          return false;
        }

        if (+fetchSkuDto.minPrice && e.closingRate && CommonUtils.extractNumericValues(e.closingRate) < +fetchSkuDto.minPrice) {
          return false;
        }

        if (+fetchSkuDto.maxPrice && e.closingRate && CommonUtils.extractNumericValues(e.closingRate) > +fetchSkuDto.maxPrice) {
          return false;
        }

        if (CommonUtils.toBoolean(fetchSkuDto.inStockOnly) && e.closingBalance && CommonUtils.extractNumericValues(e.closingBalance) < 1) {
          return false;
        }
        return true;
      })
      .map(e => ({
        sku: e.stockItem,
        price: e.closingRate ? CommonUtils.extractNumericValues(e.closingRate) : 0,
        quantity: e.closingBalance ? CommonUtils.extractNumericValues(e.closingBalance) : 0,
      }));

    if (!response?.length) {
      throw new BadRequestException(responseMessage.noDataFoundConnectorMsg('SKU', 'brand and type', `${fetchSkuDto.brand} and ${fetchSkuDto.type}`));
    }

    if (fetchSkuDto.sort && fetchSkuDto.order) {
      response = CommonUtils.sortArray(response, fetchSkuDto.sort, fetchSkuDto.order);
    }

    if (+fetchSkuDto.page && +fetchSkuDto.limit) {
      return CommonUtils.paginateArray(response, +fetchSkuDto.page, +fetchSkuDto.limit);
    } else {
      return CommonUtils.paginateArray(response);
    }
  }

  async fetchOutstanding(fetchOutstandingDto: FetchOutstandingDto, req: any) {
    const companyId = req.userDetails.apiKeyCompany;

    const tallyMasterData = await this.tallyMasterDataRepository.findOne({
      where: {
        type: EMasterDataType.TRIAL_BALANCE_SHEET,
        companyId: companyId,
      },
      select: {
        filePath: true,
      },
    });

    if (!tallyMasterData) {
      throw new BadRequestException(responseMessage.syncDataMsg('fetching outstanding'));
    }
    const trailBalance: ITrialBalanceSheet[] = await this.commonService.findZipJsonFromS3(tallyMasterData.filePath, process.env.AWS_MASTER_DATA_BUCKET);

    const response = trailBalance
      ?.filter(e => e.name.toLowerCase() === fetchOutstandingDto.retailer.toLowerCase())
      ?.map(e => ({
        outstanding_amount: e.closingAmount ? +e.closingAmount : null,
        retailer: e.name,
      }));
    if (!response?.length) {
      throw new BadRequestException(responseMessage.noDataFoundConnectorMsg('outstanding', 'retailer', fetchOutstandingDto.retailer));
    }
    return response;
  }

  async approveOrders(approveOrdersDto: ApproveOrdersDto, res: Response) {
    const finalData = [];
    let i = 1;
    for (const order of approveOrdersDto.orders) {
      let tempOrder = {};
      tempOrder['Sr. No.'] = i;
      tempOrder['Retailer Id'] = order.retailerId;
      tempOrder['Order Placement Id'] = order.orderPlacementId;
      tempOrder['Notes'] = order.notes;
      tempOrder['Quantity Total'] = order.quantityTotal;
      tempOrder['Item'] = [];
      for (const item of order.items) {
        const tempItem = {};
        tempItem['SKU'] = item.itemSKU;
        tempItem['Variation'] = item.variation;
        tempItem['Quantity'] = item.quantity;
        tempItem['Price'] = item.price;
        tempOrder['Item'].push(tempItem);
      }
      finalData.push(tempOrder);
      i++;
    }
    await ExcelUtils.generateExcel(finalData, 'Approved Orders', 'xlsx', res);
  }

  async validateOrder(validateOrderDto: ValidateOrderDto, req: any) {
    const companyId = req.userDetails.apiKeyCompany;

    const tallyMasterData = await this.tallyMasterDataRepository.find({
      where: {
        type: In([EMasterDataType.STOCK_ITEMS, EMasterDataType.LEDGERS]),
        companyId: companyId,
      },
      select: {
        type: true,
        filePath: true,
      },
    });

    if (tallyMasterData.length !== 2) {
      throw new BadRequestException(responseMessage.syncDataMsg('fetching SKU or Ledger'));
    }
    const [stockItems, ledgerGroupWise]: [IStockItemLedgerDataModel[], ILedgerGroupWise] = await Promise.all([
      this.commonService.findZipJsonFromS3(tallyMasterData.find(e => e.type === EMasterDataType.STOCK_ITEMS).filePath, process.env.AWS_MASTER_DATA_BUCKET),
      this.commonService.findZipJsonFromS3(tallyMasterData.find(e => e.type === EMasterDataType.LEDGERS).filePath, process.env.AWS_MASTER_DATA_BUCKET),
    ]);

    const retailers = ledgerGroupWise[LedgerGroupName.SUNDRY_DEBTORS];

    if (retailers.findIndex(e => e.ledger === validateOrderDto.retailerId) === -1) {
      throw new NotFoundException(responseMessage.noDataFoundConnectorMsg('retailer', 'retailerId', validateOrderDto.retailerId));
    }

    const fetchedItem: string[] = [];
    stockItems.forEach(item => {
      if (validateOrderDto.items.findIndex(voItem => voItem.itemSKU === item.stockItem) >= 0) {
        fetchedItem.push(item.stockItem);
      }
    });

    if (fetchedItem.length !== validateOrderDto.items.length) {
      throw new BadRequestException(responseMessage.noDataFoundConnectorMsg('SKU', 'itemSKU', `${validateOrderDto.items.find(e => !fetchedItem.includes(e.itemSKU))?.itemSKU}`));
    }
    return;
  }
}

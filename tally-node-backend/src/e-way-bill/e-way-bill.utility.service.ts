import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IGenerateEWayBillItemListModel, IGenerateEWayBillModel } from './model/e-way-bill.model';
import axios, { AxiosError } from 'axios';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { EncryptionService } from 'src/common/service/encryption.service';
import { GspApiLog } from 'src/entities/gspApiLog.entity';
import { v4 as uuid } from 'uuid';
import { EWayBillTestingUser } from 'src/entities/eWayTestingUser.entity';
import { GstCredential } from 'src/entities/gstCredential.entity';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { gspApiLogType } from '../common/utilities/db.utils';
import { Invoice } from 'src/entities/invoice.entity';
import moment from 'moment';

@Injectable()
export class EWayBillUtilityService {
  constructor(
    private readonly encryptionService: EncryptionService,

    @Inject(CACHE_MANAGER) private cacheManager: Cache,

    @InjectRepository(GspApiLog)
    private readonly gspApiLogRepository: Repository<GspApiLog>,

    @InjectRepository(EWayBillTestingUser)
    private readonly eWayBillTestingUserRepository: Repository<EWayBillTestingUser>,

    @InjectRepository(GstCredential)
    private readonly gstCredentialRepository: Repository<GstCredential>,
  ) {}

  async getAuthGsp(
    companyId: number,
    userId: number,
    invoiceMasterDetailId: number,
  ): Promise<{
    authToken: string;
    userName: string;
    password: string;
    gstin: string;
  }> {
    const data = {
      authToken: null,
      userName: null,
      password: null,
      gstin: null,
    };

    const gspCredentialInfo = await this.gstCredentialRepository.findOne({
      where: { companyId },
      relations: { company: true },
      select: { company: { gstNumber: true } },
    });

    if (!gspCredentialInfo) {
      throw new NotFoundException(responseMessage.notFoundMessage('E-Way User'));
    }

    const cacheKey = `gsp_token_${gspCredentialInfo.eWayAppId}_${gspCredentialInfo.eWayAppIdSecret}`;
    const authToken = await this.cacheManager.get(cacheKey);

    let appId: string;
    let appSecret: string;

    data.userName = gspCredentialInfo.eWayUserName;
    data.password = this.encryptionService.decrypt(gspCredentialInfo.eWayPassword);
    data.gstin = gspCredentialInfo.company.gstNumber;
    appId = gspCredentialInfo.eWayAppId;
    appSecret = gspCredentialInfo.eWayAppIdSecret;

    if (authToken) {
      data.authToken = authToken;
    } else {
      const url = 'https://gsp.adaequare.com/gsp/authenticate?grant_type=token';
      try {
        const response = await axios.post(
          url,
          {},
          {
            headers: {
              gspappid: appId,
              gspappsecret: appSecret,
            },
          },
        );
        await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, response.data, null, gspApiLogType.E_WAY);
        await this.cacheManager.set(cacheKey, response.data.access_token, response.data.expires_in * 1000);
        data.authToken = response.data.access_token;
      } catch (error) {
        if (error instanceof AxiosError) {
          await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, error.response.data, gspApiLogType.E_WAY);
        }
        throw new BadRequestException(responseMessage.errorWhileConnecting('GSP'));
      }
    }
    return data;
  }

  async generateEWayBill(billInfo: IGenerateEWayBillModel, companyId: number, userId: number, invoiceMasterDetailId: number) {
    const testUserInfo = await this.eWayBillTestingUserRepository.findOne({
      where: { userId },
    });

    if (testUserInfo) {
      return { isShowJson: true, json: billInfo };
    }

    const { authToken, userName, password, gstin } = await this.getAuthGsp(companyId, userId, invoiceMasterDetailId);
    const url = 'https://gsp.adaequare.com/enriched/ewb/ewayapi?action=GENEWAYBILL';
    try {
      const response = await axios.post(url, billInfo, {
        headers: {
          'Content-Type': 'application/json',
          username: userName,
          password: password,
          gstin: gstin,
          requestid: uuid(), // any_alpha_numeric_value
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (response.data.success) {
        await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, response.data, null, gspApiLogType.E_WAY);
        return response.data;
      } else {
        await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, response.data, gspApiLogType.E_WAY);
        throw new Error(response.data.message);
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, error.response.data, gspApiLogType.E_WAY);
        throw new BadRequestException(responseMessage.errorWhileConnecting('GSP'));
      } else {
        throw new BadRequestException(error.message);
      }
    }
  }

  async cancelEWayBill(ewayBillNo: string, cancelRmrk: string, companyId: number, userId: number, invoiceMasterDetailId: number) {
    const { authToken, userName, password, gstin } = await this.getAuthGsp(companyId, userId, invoiceMasterDetailId);
    const url = 'https://gsp.adaequare.com/enriched/ewb/ewayapi?action=CANEWB';
    try {
      const response = await axios.post(
        url,
        {
          ewbNo: ewayBillNo,
          cancelRsnCode: 2,
          cancelRmrk,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            username: userName,
            password: password,
            gstin: gstin,
            requestid: uuid(), // any_alpha_numeric_value
            Authorization: `Bearer ${authToken}`,
          },
        },
      );
      if (response.data.success) {
        await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, response.data, null, gspApiLogType.E_WAY);
        return response.data.result;
      } else {
        await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, response.data, gspApiLogType.E_WAY);
        throw new Error(response.data.message);
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, error.response.data, gspApiLogType.E_WAY);
        throw new BadRequestException(responseMessage.errorWhileConnecting('GSP'));
      }
      throw new BadRequestException(error.message);
    }
  }

  async getEWayBill(ewayBillNo: string, companyId: number, userId: number, invoiceMasterDetailId: number) {
    const { authToken, userName, password, gstin } = await this.getAuthGsp(companyId, userId, invoiceMasterDetailId);
    const url = `https://gsp.adaequare.com/enriched/ewb/ewayapi/GetEwayBill?ewbNo=${ewayBillNo}`;
    try {
      const response = await axios.get(url, {
        headers: {
          'Content-Type': 'application/json',
          username: userName,
          password: password,
          gstin: gstin,
          requestid: uuid(), // any_alpha_numeric_value
          Authorization: `Bearer ${authToken}`,
        },
      });
      await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, response.data, null, gspApiLogType.E_WAY);
      if (response.data.success) {
        await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, response.data, null, gspApiLogType.E_WAY);
        return response.data.result;
      } else {
        await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, response.data, gspApiLogType.E_WAY);
        throw new Error(response.data.message);
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        await this.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, error.response.data, gspApiLogType.E_WAY);
        throw new BadRequestException(responseMessage.errorWhileConnecting('GSP'));
      }
      throw new BadRequestException(error.message);
    }
  }

  convertInvoiceToEWayBillModel(invoiceInfo: Invoice): IGenerateEWayBillModel {
    const itemList: IGenerateEWayBillItemListModel[] = [];
    invoiceInfo.invoiceItemDetails.forEach(e => {
      itemList.push({
        productName: e.itemName,
        productDesc: e.description,
        hsnCode: e.hsnSacCode,
        quantity: e.quantity,
        qtyUnit: e.stockItemUnit,
        cgstRate: e.CGSTRate,
        sgstRate: e.SGSTRate,
        igstRate: e.IGSTRate,
        taxableAmount: e.amount,
        cessRate: 0,
        cessNonadvol: 0,
      });
    });
    invoiceInfo.invoiceAddItemDetails.forEach(e => {
      if (e.taxableValue) {
        itemList.push({
          productName: e.ledgerName,
          productDesc: '',
          hsnCode: '',
          quantity: 1,
          qtyUnit: '',
          cgstRate: e.CGSTRate,
          sgstRate: e.SGSTRate,
          igstRate: e.IGSTRate,
          taxableAmount: e.amount,
          cessRate: 0,
          cessNonadvol: 0,
        });
      }
    });
    const generateEWayBillModel: IGenerateEWayBillModel = {
      supplyType: invoiceInfo.supplyType,
      subSupplyType: +invoiceInfo.subType || 0,
      subSupplyDesc: '',
      docType: invoiceInfo.docType,
      docNo: invoiceInfo.invoiceNo,
      docDate: invoiceInfo.date ? moment(invoiceInfo.date).format('DD/MM/YYYY') : '',
      fromGstin: invoiceInfo.companyGSTIN || '',
      fromTrdName: invoiceInfo.companyName || '',
      fromAddr1: invoiceInfo.companyAdd1 || '',
      fromAddr2: invoiceInfo.companyAdd2 || '',
      fromPlace: invoiceInfo.companyCity || '',
      fromPincode: +invoiceInfo.companyPin || 0,
      actFromStateCode: +invoiceInfo.companyState?.stateCode || 0,
      fromStateCode: +invoiceInfo.companyState?.stateCode || 0,
      toGstin: invoiceInfo.isShipToEnabled ? invoiceInfo.shipToGSTIN : invoiceInfo.partyGSTIN,
      toTrdName: invoiceInfo.isShipToEnabled ? invoiceInfo.shipToName : invoiceInfo.partyName,
      toAddr1: invoiceInfo.isShipToEnabled ? invoiceInfo.shipToAdd1 : invoiceInfo.partyAdd1,
      toAddr2: invoiceInfo.isShipToEnabled ? invoiceInfo.shipToAdd2 : invoiceInfo.partyAdd2,
      toPlace: invoiceInfo.isShipToEnabled ? invoiceInfo.shipToCity : invoiceInfo.partyCity,
      toPincode: +(invoiceInfo.isShipToEnabled ? invoiceInfo.shipToPin : invoiceInfo.partyPin),
      actToStateCode: +((invoiceInfo.isShipToEnabled ? invoiceInfo.shipToState?.stateCode : invoiceInfo.partyState?.stateCode) || 0),
      toStateCode: +invoiceInfo.partyState?.stateCode || 0,
      totalValue: invoiceInfo.grandTotal,
      cgstValue: invoiceInfo.CGST || 0,
      sgstValue: invoiceInfo.SGST || 0,
      igstValue: invoiceInfo.IGST || 0,
      cessValue: 0,
      cessNonAdvolValue: 0,
      totInvValue: invoiceInfo.grandTotal,
      transporterId: invoiceInfo.transporterId || '',
      transporterName: invoiceInfo.transName || '',
      transDocNo: invoiceInfo.transDocNo || '',
      transMode: +invoiceInfo.mode || 0,
      transDistance: +invoiceInfo.distance || 0,
      transDocDate: invoiceInfo.transDocDate || '',
      vehicleNo: invoiceInfo.vehicleNo || '',
      vehicleType: invoiceInfo.vehicleType || '',
      otherValue: invoiceInfo.roundOfAmount + invoiceInfo.invoiceAddItemDetails.reduce((prev, curr) => prev + (curr.taxableValue ? curr.amount : 0), 0),
      transactionType: +invoiceInfo.transactionType || 0,
      itemList: itemList,
    };

    return generateEWayBillModel;
  }

  async createGspApiLog(invoiceMasterDetailId: number, userId: number, companyId: number, url: string, response: any, error: any, type: gspApiLogType) {
    const gspApiLog = new GspApiLog();
    gspApiLog.invoiceMasterDetailId = invoiceMasterDetailId;
    gspApiLog.userId = userId;
    gspApiLog.companyId = companyId;
    gspApiLog.url = url;
    gspApiLog.response = JSON.stringify(response);
    gspApiLog.error = JSON.stringify(error);
    gspApiLog.type = type;
    await this.gspApiLogRepository.save(gspApiLog);
  }
}

import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IGenerateEInvoiceItemListModel, IGenerateEInvoiceModel, IGenerateEWayByIRN } from './model/e-invoice.model';
import axios, { AxiosError } from 'axios';
import { EInvoiceModuleType, gspApiLogType } from './../common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { EWayBillUtilityService } from 'src/e-way-bill/e-way-bill.utility.service';
import { EncryptionService } from 'src/common/service/encryption.service';
import { EWayBillTestingUser } from 'src/entities/eWayTestingUser.entity';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GstCredential } from 'src/entities/gstCredential.entity';
import { v4 as uuid } from 'uuid';
import { Invoice } from 'src/entities/invoice.entity';
import moment from 'moment';

@Injectable()
export class EInvoiceUtilityService {
  constructor(
    private readonly eWayBillUtilityService: EWayBillUtilityService,
    private readonly encryptionService: EncryptionService,

    @Inject(CACHE_MANAGER) private cacheManager: Cache,

    @InjectRepository(EWayBillTestingUser)
    private readonly eWayBillTestingUserRepository: Repository<EWayBillTestingUser>,

    @InjectRepository(GstCredential)
    private readonly gstCredentialRepository: Repository<GstCredential>,
  ) {}

  convertEWayBillToEInvoice(invoiceInfo: Invoice): IGenerateEInvoiceModel {
    const itemList: IGenerateEInvoiceItemListModel[] = [];
    invoiceInfo.invoiceItemDetails.forEach((item, index) => {
      itemList.push({
        SlNo: (index + 1).toString(), // index
        PrdDesc: item.description || item.itemName,
        IsServc: EInvoiceModuleType.WITHOUT_JOURNAL_ITEM === invoiceInfo.invoiceType ? 'Y' : 'N',
        HsnCd: item.hsnSacCode,
        Qty: +item.quantity || 0,
        Unit: item.stockItemUnit || 'OTH',
        UnitPrice: +item.rate || 0,
        TotAmt: +item.subTotal || 0,
        Discount: +item.discount || 0,
        AssAmt: +item.amount || 0,
        GstRt: item.CGSTRate + item.SGSTRate + item.IGSTRate,
        IgstAmt: +item.IGSTAmount || 0,
        CgstAmt: +item.CGSTAmount || 0,
        SgstAmt: +item.SGSTAmount || 0,
        CesRt: 0,
        CesAmt: 0,
        CesNonAdvlAmt: 0,
        TotItemVal: item.subTotal || 0,
      });
    });

    invoiceInfo.invoiceAddItemDetails.forEach((item, index) => {
      if (item.taxableValue) {
        itemList.push({
          SlNo: itemList.length.toString(), // index
          PrdDesc: item.ledgerName,
          IsServc: 'Y', //'S' === itemLedger?.goodserflag ? 'Y' : 'N',
          HsnCd: '',
          Qty: 1,
          Unit: 'OTH',
          UnitPrice: +item.amount || 0,
          TotAmt: +item.subTotal || 0,
          Discount: 0,
          AssAmt: +item.amount || 0,
          GstRt: item.CGSTRate + item.SGSTRate + item.IGSTRate,
          IgstAmt: +item.IGSTAmount || 0,
          CgstAmt: +item.CGSTAmount || 0,
          SgstAmt: +item.SGSTAmount || 0,
          CesRt: 0,
          CesAmt: 0,
          CesNonAdvlAmt: 0,
          TotItemVal: item.subTotal || 0,
        });
      }
    });

    const tPayload: IGenerateEInvoiceModel = {
      Version: '1.01',
      TranDtls: {
        TaxSch: 'GST',
        SupTyp: 'B2B',
        RegRev: 'N',
      },
      DocDtls: {
        Typ: invoiceInfo.docType,
        No: invoiceInfo.invoiceNo,
        Dt: moment(invoiceInfo.date, 'YYYY-MM-DD').format('DD/MM/YYYY'), // DD/MM/YYYY
      },
      SellerDtls: {
        Gstin: invoiceInfo.companyGSTIN,
        LglNm: invoiceInfo.companyName,
        TrdNm: invoiceInfo.companyName,
        Addr1: invoiceInfo.companyAdd1,
        Addr2: invoiceInfo.companyAdd2,
        Loc: invoiceInfo.companyCity,
        Pin: +invoiceInfo.companyPin,
        Stcd: invoiceInfo.companyState?.stateCode,
      },
      BuyerDtls: {
        Gstin: invoiceInfo.partyGSTIN,
        LglNm: invoiceInfo.partyName,
        TrdNm: invoiceInfo.partyName,
        Pos: invoiceInfo.partyState?.stateCode,
        Addr1: invoiceInfo.partyAdd1,
        Addr2: invoiceInfo.partyAdd2,
        Loc: invoiceInfo.partyCity,
        Pin: +invoiceInfo.partyPin,
        Stcd: invoiceInfo.partyGSTIN?.slice(0, 2), // first two digit of buyer gst
      },
      ValDtls: {
        AssVal: +invoiceInfo.grandTotal,
        CgstVal: +invoiceInfo.CGST,
        SgstVal: +invoiceInfo.SGST,
        IgstVal: +invoiceInfo.IGST,
        CesVal: 0,
        StCesVal: 0,
        OthChrg: +invoiceInfo.invoiceAddItemDetails.reduce((prev, curr) => prev + (curr.taxableValue ? curr.amount : 0), 0),
        RndOffAmt: +invoiceInfo.roundOfAmount,
        TotInvVal: +invoiceInfo.grandTotal,
      },
      ItemList: itemList,
    };

    if (invoiceInfo.dispatchFrom) {
      tPayload.DispDtls = {
        Nm: invoiceInfo.dispatchFrom,
        Addr1: invoiceInfo.dispatchFromAdd1,
        Addr2: invoiceInfo.dispatchFromAdd2,
        Loc: invoiceInfo.dispatchFromAdd3,
        Pin: +invoiceInfo.dispatchFromPin || undefined,
        Stcd: invoiceInfo.dispatchFromGSTIN ? invoiceInfo.dispatchFromGSTIN.slice(0, 2) : undefined,
      };
    }

    if (invoiceInfo.isShipToEnabled) {
      tPayload.ShipDtls = {
        Gstin: invoiceInfo.shipToGSTIN,
        LglNm: invoiceInfo.shipToName,
        TrdNm: invoiceInfo.shipToName,
        Addr1: invoiceInfo.shipToAdd1,
        Addr2: invoiceInfo.shipToAdd2,
        Loc: invoiceInfo.shipToCity,
        Pin: +invoiceInfo.shipToPin,
        Stcd: invoiceInfo.shipToState?.stateCode,
      };
    }

    if (invoiceInfo.isGenerateEWayBill) {
      tPayload.EwbDtls = this.convertEInvoiceToEWay(invoiceInfo, null);
    }

    return tPayload;
  }

  convertEInvoiceToEWay(invoiceInfo: Invoice, irn: string): IGenerateEWayByIRN {
    const tPayload: IGenerateEWayByIRN = {
      Distance: +invoiceInfo.distance,
      TransDocDt: invoiceInfo.transDocDate ? moment(invoiceInfo.transDocDate, 'YYYY-MM-DD').format('DD/MM/YYYY') : null, // DD/MM/YYYY
    };
    if (irn) {
      tPayload.Irn = irn;
    }
    if (invoiceInfo.transporterId) {
      tPayload.TransId = invoiceInfo.transporterId;
    }
    if (invoiceInfo.transName) {
      tPayload.TransName = invoiceInfo.transName;
    }
    if (invoiceInfo.transDocNo) {
      tPayload.TransDocNo = invoiceInfo.transDocNo;
    }
    if (invoiceInfo.vehicleNo) {
      tPayload.VehNo = invoiceInfo.vehicleNo;
    }
    if (invoiceInfo.vehicleType) {
      tPayload.VehType = invoiceInfo.vehicleType;
    }
    if (invoiceInfo.mode) {
      tPayload.TransMode = invoiceInfo.mode;
    }

    return tPayload;
  }

  async generateEInvoice(eInvoiceInfo: IGenerateEInvoiceModel, companyId: number, userId: number, invoiceMasterDetailId: number) {
    const testUserInfo = await this.eWayBillTestingUserRepository.findOne({
      where: { userId },
    });

    if (testUserInfo) {
      return { isShowJson: true, json: eInvoiceInfo };
    }

    const { authToken, userName, password, gstin } = await this.getEInvAuthGsp(companyId, userId, invoiceMasterDetailId);
    const url = 'https://gsp.adaequare.com/enriched/ei/api/invoice';
    try {
      const response = await axios.post(url, eInvoiceInfo, {
        headers: {
          'Content-Type': 'application/json',
          user_name: userName,
          password: password,
          gstin: gstin,
          requestid: uuid(), // any_alpha_numeric_value
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (response.data.success) {
        await this.eWayBillUtilityService.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, response.data, null, gspApiLogType.E_INVOICE);
        return response.data;
      } else {
        await this.eWayBillUtilityService.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, response.data, gspApiLogType.E_INVOICE);
        throw new Error(response.data.message);
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        await this.eWayBillUtilityService.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, error.response.data, gspApiLogType.E_INVOICE);
        throw new BadRequestException(responseMessage.errorWhileConnecting('GSP'));
      } else {
        throw new BadRequestException(error.message);
      }
    }
  }

  async getEInvAuthGsp(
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

    const cacheKey = `gsp_token_${gspCredentialInfo.eInvAppId}_${gspCredentialInfo.eInvAppIdSecret}`;
    const authToken = await this.cacheManager.get(cacheKey);

    let appId: string;
    let appSecret: string;

    data.userName = gspCredentialInfo.eInvUserName;
    data.password = this.encryptionService.decrypt(gspCredentialInfo.eInvPassword);
    data.gstin = gspCredentialInfo.company.gstNumber;
    appId = gspCredentialInfo.eInvAppId;
    appSecret = gspCredentialInfo.eInvAppIdSecret;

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
        await this.eWayBillUtilityService.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, response.data, null, gspApiLogType.E_INVOICE);
        await this.cacheManager.set(cacheKey, response.data.access_token, response.data.expires_in * 1000);
        data.authToken = response.data.access_token;
      } catch (error) {
        if (error instanceof AxiosError) {
          await this.eWayBillUtilityService.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, error.response.data, gspApiLogType.E_INVOICE);
        }
        throw new BadRequestException(responseMessage.errorWhileConnecting('GSP'));
      }
    }
    return data;
  }

  async generateEWayByIrn(eWayBillByIrn: IGenerateEWayByIRN, companyId: number, userId: number, invoiceMasterDetailId: number) {
    const { authToken, userName, password, gstin } = await this.getEInvAuthGsp(companyId, userId, invoiceMasterDetailId);
    const url = 'https://gsp.adaequare.com/enriched/ei/api/ewaybill';
    try {
      const response = await axios.post(url, eWayBillByIrn, {
        headers: {
          'Content-Type': 'application/json',
          user_name: userName,
          password: password,
          gstin: gstin,
          requestid: uuid(), // any_alpha_numeric_value
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (response.data.success) {
        await this.eWayBillUtilityService.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, response.data, null, gspApiLogType.E_INVOICE);
        return response.data.result;
      } else {
        await this.eWayBillUtilityService.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, response.data, gspApiLogType.E_INVOICE);
        throw new Error(response.data.message);
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        await this.eWayBillUtilityService.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, error.response.data, gspApiLogType.E_INVOICE);
        throw new BadRequestException(responseMessage.errorWhileConnecting('GSP'));
      }
      throw new BadRequestException(error.message);
    }
  }

  async cancelIrn(irnNo: string, cnlRem: string, companyId: number, userId: number, invoiceMasterDetailId: number) {
    const { authToken, userName, password, gstin } = await this.getEInvAuthGsp(companyId, userId, invoiceMasterDetailId);
    const url = 'https://gsp.adaequare.com/enriched/ei/api/invoice/cancel';
    try {
      const response = await axios.post(
        url,
        {
          irn: irnNo,
          cnlrsn: '2',
          cnlrem: cnlRem || 'Data entry mistake',
        },
        {
          headers: {
            'Content-Type': 'application/json',
            user_name: userName,
            password: password,
            gstin: gstin,
            requestid: uuid(), // any_alpha_numeric_value
            Authorization: `Bearer ${authToken}`,
          },
        },
      );
      if (response.data.success) {
        await this.eWayBillUtilityService.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, response.data, null, gspApiLogType.E_INVOICE);
        return response.data.result;
      } else {
        await this.eWayBillUtilityService.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, response.data, gspApiLogType.E_INVOICE);
        throw new Error(response.data.message);
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        await this.eWayBillUtilityService.createGspApiLog(invoiceMasterDetailId, userId, companyId, url, null, error.response.data, gspApiLogType.E_INVOICE);
        throw new BadRequestException(responseMessage.errorWhileConnecting('GSP'));
      }
      throw new BadRequestException(error.message);
    }
  }
}

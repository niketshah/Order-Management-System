import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import moment from 'moment';
import { EInvoice } from 'src/entities/eInvoice.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from 'src/entities/invoice.entity';
import { InvoiceEWayBill } from 'src/entities/invoiceEWayBill.entity';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { InvoiceHelperService } from '../helper/invoice.helper.service';
import { CommonService } from 'src/common/service/common.service';
import { EWayBillService } from './e-way-bill.service';
import { EInvoiceUtilityService } from 'src/e-invoice/e-invoice.utility.service';
import { IGenerateEInvoiceModel } from 'src/e-invoice/model/e-invoice.model';
import * as jwt from 'jsonwebtoken';
import { InvoiceCancelEWayBillDto } from '../dto/cancel-invoice.dto';
import { UpdateInvoiceDto } from '../dto/update-invoice.dto';

@Injectable()
export class EInvoiceService {
  constructor(
    private readonly eInvoiceUtilityService: EInvoiceUtilityService,
    private readonly invoiceHelperService: InvoiceHelperService,
    private readonly commonService: CommonService,
    private readonly eWayBillService: EWayBillService,

    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,

    @InjectRepository(EInvoice)
    private readonly eInvoiceRepository: Repository<EInvoice>,

    @InjectRepository(InvoiceEWayBill)
    private readonly invoiceEWayBillRepository: Repository<InvoiceEWayBill>,
  ) {}

  async generateEInvoice(updateInvoiceDto: UpdateInvoiceDto, invoiceId: number, companyId: number, req: any) {
    const invoiceInfo = await this.invoiceHelperService.updateInvoice(companyId, invoiceId, updateInvoiceDto, req);

    if (!invoiceInfo) {
      throw new NotFoundException(responseMessage.notFoundMessage('Invoice'));
    }

    const generatedEInvoiceInfo = await this.eInvoiceRepository.findOne({
      where: { invoiceId, companyId, isCanceled: false },
    });
    if (generatedEInvoiceInfo) {
      throw new NotFoundException(responseMessage.alreadyGeneratedMessage('E-Invoice'));
    }

    const generatedEWayBillInfo = await this.invoiceEWayBillRepository.findOne({
      where: { invoiceId, companyId, isCanceled: false },
    });
    if (generatedEWayBillInfo) {
      throw new BadRequestException('Please cancel E-Way Bill Before generating E-Invoice');
    }

    /** Convert Invoice E-Way Bill to GSP Req Payload */
    const eInvoiceInfo = this.eInvoiceUtilityService.convertEWayBillToEInvoice(invoiceInfo);

    /** Generate E-Invoice */
    const response = await this.eInvoiceUtilityService.generateEInvoice(eInvoiceInfo, companyId, req.userDetails.userId, invoiceId);

    if (response.isShowJson) {
      return response;
    }

    /** Saved Generated E-Invoice Into Database */
    const result = response.result;
    const newEInvoiceInfo = new EInvoice();
    newEInvoiceInfo.invoiceId = invoiceId;
    newEInvoiceInfo.companyId = companyId;
    newEInvoiceInfo.ackNo = result.AckNo;
    newEInvoiceInfo.ackDate = moment(result.AckDt, 'YYYY-MM-DD hh:mm:ss').toDate();
    newEInvoiceInfo.irn = result.Irn;
    newEInvoiceInfo.signedInvoice = result.SignedInvoice;
    newEInvoiceInfo.signedQRCode = result.SignedQRCode;
    newEInvoiceInfo.status = result.Status;
    newEInvoiceInfo.eInvoiceReqData = JSON.stringify(eInvoiceInfo);
    newEInvoiceInfo.eInvoiceResData = JSON.stringify(response);
    newEInvoiceInfo.createdBy = req.userDetails.userId;
    newEInvoiceInfo.createdByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const savedEInvoiceInfo = await this.eInvoiceRepository.save(newEInvoiceInfo);

    /** Save E-Way Bill Info DataBase If user Select Generate E-Way Bill Checkbox and E-Way Bill Generated From IRN */
    let savedEWayBill: InvoiceEWayBill;
    if (result.EwbNo && result.EwbDt && result.EwbValidTill) {
      const newInvoiceEWayBillInfo = new InvoiceEWayBill();
      newInvoiceEWayBillInfo.invoiceId = invoiceId;
      newInvoiceEWayBillInfo.companyId = companyId;
      newInvoiceEWayBillInfo.ewayBillNo = result.EwbNo;
      newInvoiceEWayBillInfo.ewayBillDate = moment(result.EwbDt, 'YYYY-MM-DD hh:mm:ss').toDate();
      newInvoiceEWayBillInfo.validUpto = moment(result.EwbValidTill, 'YYYY-MM-DD hh:mm:ss').toDate();
      newInvoiceEWayBillInfo.isCreatedFromEInvoice = true;
      newInvoiceEWayBillInfo.createdBy = req.userDetails.userId;
      newInvoiceEWayBillInfo.createdByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

      savedEWayBill = await this.invoiceEWayBillRepository.save(newInvoiceEWayBillInfo);
    }

    return {
      eInvoiceId: savedEInvoiceInfo.id,
      eWayBillId: savedEWayBill?.id,
      ackNo: savedEInvoiceInfo.ackNo,
      errorMsg: result.info?.[0]?.Desc?.[0]?.ErrorMessage,
    };
  }
  async generateEWayByIRN(updateInvoiceDto: UpdateInvoiceDto, invoiceId: number, companyId: number, req: any) {
    const invoiceInfo = await this.invoiceHelperService.updateInvoice(companyId, invoiceId, updateInvoiceDto, req);

    const eInvoiceInfo = await this.eInvoiceRepository.findOne({
      where: { invoiceId, companyId, isCanceled: false },
    });
    if (!eInvoiceInfo) {
      throw new NotFoundException(responseMessage.notFoundMessage('E-Invoice'));
    }

    if (!invoiceInfo.isGenerateEWayBill) {
      throw new ForbiddenException("Can not generate E-Way bill because you didn't checked create E-Way Bill With IRN");
    }

    const eWayBillInfo = await this.invoiceEWayBillRepository.findOne({
      where: { invoiceId, companyId, isCanceled: false },
    });
    if (eWayBillInfo) {
      throw new NotFoundException(responseMessage.alreadyGeneratedMessage('E-Way'));
    }

    const eWayBillByIrnInfo = this.eInvoiceUtilityService.convertEInvoiceToEWay(invoiceInfo, eInvoiceInfo.irn);

    const result = await this.eInvoiceUtilityService.generateEWayByIrn(eWayBillByIrnInfo, companyId, req.userDetails.userId, invoiceId);

    /** Modify existing req data and response data */
    const eInvoiceResData = JSON.parse(eInvoiceInfo.eInvoiceResData);
    const reqData = JSON.stringify({
      ...JSON.parse(eInvoiceInfo.eInvoiceReqData),
      EwbDtls: eWayBillByIrnInfo,
    });
    const resData = JSON.stringify({
      ...eInvoiceResData,
      result: { ...eInvoiceResData.result, ...result },
    });

    /** Update Existing EInvoice Payload With Latest E-Way Bill Details */
    eInvoiceInfo.eInvoiceReqData = reqData;
    eInvoiceInfo.eInvoiceResData = resData;
    eInvoiceInfo.updatedBy = req.userDetails.userId;
    eInvoiceInfo.updatedByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    await this.eInvoiceRepository.save(eInvoiceInfo);

    /** Save New Generated E-Way Bill Info Into Database */
    const newInvoiceEWayBillInfo = new InvoiceEWayBill();
    newInvoiceEWayBillInfo.invoiceId = invoiceId;
    newInvoiceEWayBillInfo.companyId = companyId;
    newInvoiceEWayBillInfo.ewayBillNo = result.EwbNo;
    newInvoiceEWayBillInfo.ewayBillDate = moment(result.EwbDt, 'YYYY-MM-DD hh:mm:ss').toDate();
    newInvoiceEWayBillInfo.validUpto = moment(result.EwbValidTill, 'YYYY-MM-DD hh:mm:ss').toDate();
    newInvoiceEWayBillInfo.eWayReqData = reqData;
    newInvoiceEWayBillInfo.eWayResData = resData;
    newInvoiceEWayBillInfo.isCreatedFromEInvoice = true;
    newInvoiceEWayBillInfo.createdBy = req.userDetails.userId;
    newInvoiceEWayBillInfo.createdByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

    const savedEWayBill = await this.invoiceEWayBillRepository.save(newInvoiceEWayBillInfo);
    return {
      eInvoiceId: eInvoiceInfo.id,
      eWayBillId: savedEWayBill?.id,
      eWayBillNo: result.EwbNo,
    };
  }

  async cancelEInvoice(invoiceCancelEWayBillDto: InvoiceCancelEWayBillDto, req: any) {
    const invoiceMasterDetail = await this.invoiceRepository.findOne({
      where: {
        id: invoiceCancelEWayBillDto.invoiceId,
        company: { id: invoiceCancelEWayBillDto.companyId },
      },
    });
    if (!invoiceMasterDetail) {
      throw new NotFoundException(responseMessage.notFoundMessage('Invoice'));
    }

    const generatedEWayBillInfo = await this.invoiceEWayBillRepository.findOne({
      where: {
        invoiceId: invoiceCancelEWayBillDto.invoiceId,
        companyId: invoiceCancelEWayBillDto.companyId,
        isCanceled: false,
      },
    });

    if (generatedEWayBillInfo) {
      await this.eWayBillService.cancelEWayBill(invoiceCancelEWayBillDto, req, generatedEWayBillInfo);
    }

    const generatedEInvoiceInfo = await this.eInvoiceRepository.findOne({
      where: {
        invoiceId: invoiceCancelEWayBillDto.invoiceId,
        companyId: invoiceCancelEWayBillDto.companyId,
        isCanceled: false,
      },
    });

    if (!generatedEInvoiceInfo) {
      throw new NotFoundException(responseMessage.notFoundMessage('E-Invoice'));
    }

    const response = await this.eInvoiceUtilityService.cancelIrn(
      generatedEInvoiceInfo.irn,
      invoiceCancelEWayBillDto.remarks,
      invoiceCancelEWayBillDto.companyId,
      req.userDetails.userId,
      invoiceCancelEWayBillDto.invoiceId,
    );

    generatedEInvoiceInfo.isCanceled = true;
    generatedEInvoiceInfo.cancelDate = moment(response.CancelDate, 'DD/MM/YYYY h:mm:ss A').toDate();
    generatedEInvoiceInfo.updatedBy = req.userDetails.userId;
    generatedEInvoiceInfo.updatedByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

    await this.eInvoiceRepository.save(generatedEInvoiceInfo);

    await this.invoiceRepository.softDelete({
      id: invoiceCancelEWayBillDto.invoiceId,
    });

    return;
  }

  async getEInvoice(eInvoiceId: number, companyId: number) {
    if (!eInvoiceId) throw new BadRequestException(responseMessage.requiredField('E-Invoice Id'));
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('Company Id'));

    const eInvoiceBillInfo = await this.eInvoiceRepository.findOne({
      where: { id: eInvoiceId, companyId },
      relations: { invoice: true },
    });

    if (!eInvoiceBillInfo) {
      throw new NotFoundException(responseMessage.notFoundMessage('E-Way Bill'));
    }

    const invoiceEWayBillInfo = await this.invoiceEWayBillRepository.findOne({
      where: {
        invoiceId: eInvoiceBillInfo.invoice.id,
        companyId,
      },
    });

    return {
      ...JSON.parse(eInvoiceBillInfo.data),
      eInvoiceId,
      irn: eInvoiceBillInfo.irn,
      ackNo: eInvoiceBillInfo.ackNo,
      ackDate: eInvoiceBillInfo.ackDate,
      eWayBillId: invoiceEWayBillInfo?.id,
      eWayBillNo: invoiceEWayBillInfo?.ewayBillNo,
      validUpto: invoiceEWayBillInfo?.validUpto,
    };
  }

  async printEInvoice(eInvoiceId: number, companyId: number, req: any) {
    if (!eInvoiceId) throw new BadRequestException(responseMessage.requiredField('E-Invoice Id'));
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('Company Id'));

    const eInvoiceInfo = await this.eInvoiceRepository.findOne({
      where: { id: eInvoiceId, companyId, isCanceled: false },
      relations: { invoice: true },
    });

    if (!eInvoiceInfo) {
      throw new NotFoundException(responseMessage.notFoundMessage('E-Way Bill'));
    }
    const eInvoiceResData = JSON.parse(eInvoiceInfo.eInvoiceResData);

    const signedInvoice = eInvoiceInfo.signedInvoice;
    if (signedInvoice) {
      const decodedInvoice = jwt.decode(signedInvoice);
      if (decodedInvoice.at.data) {
        const eInvoiceDecodedData: IGenerateEInvoiceModel = JSON.parse(decodedInvoice.at.data);
        return this.invoiceHelperService.getEInvoicePrintPayload(
          eInvoiceDecodedData,
          eInvoiceInfo.signedQRCode,
          eInvoiceResData?.result?.EwbNo,
          eInvoiceResData?.result?.EwbDt,
          eInvoiceResData?.result?.EwbValidTill,
        );
      } else {
        throw new NotFoundException(responseMessage.notFoundMessage('Decoded Data'));
      }
    } else {
      throw new NotFoundException(responseMessage.notFoundMessage('Signed E-Invoice'));
    }
  }
}

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { InvoiceEWayBill } from 'src/entities/invoiceEWayBill.entity';
import moment from 'moment';
import { InjectRepository } from '@nestjs/typeorm';
import { Invoice } from 'src/entities/invoice.entity';
import { Repository } from 'typeorm';
import { EInvoice } from 'src/entities/eInvoice.entity';
import { EWayBillUtilityService } from 'src/e-way-bill/e-way-bill.utility.service';
import { InvoiceHelperService } from '../helper/invoice.helper.service';
import { IGenerateEWayBillModel } from 'src/e-way-bill/model/e-way-bill.model';
import { InvoiceCancelEWayBillDto } from '../dto/cancel-invoice.dto';
import { UpdateInvoiceDto } from '../dto/update-invoice.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { EInvoiceModuleType } from 'src/common/utilities/db.utils';

@Injectable()
export class EWayBillService {
  constructor(
    private readonly eWayBillUtilityService: EWayBillUtilityService,
    private readonly invoiceHelperService: InvoiceHelperService,

    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,

    @InjectRepository(InvoiceEWayBill)
    private readonly invoiceEWayBillRepository: Repository<InvoiceEWayBill>,

    @InjectRepository(EInvoice)
    private readonly eInvoiceRepository: Repository<EInvoice>,
  ) {}

  async generateEWayBill(updateInvoiceDto: UpdateInvoiceDto, invoiceId: number, companyId: number, req: ExtendedRequest) {
    const invoiceInfo = await this.invoiceHelperService.updateInvoice(companyId, invoiceId, updateInvoiceDto, req);

    if (!invoiceInfo) {
      throw new NotFoundException(responseMessage.notFoundMessage('Invoice'));
    }

    if (EInvoiceModuleType.WITHOUT_JOURNAL_ITEM === invoiceInfo.invoiceType) {
      throw new NotFoundException(responseMessage.notAllowed('E-Way Bill in without item/journal is'));
    }

    const generatedEWayBillInfo = await this.invoiceEWayBillRepository.findOne({
      where: { invoiceId, companyId, isCanceled: false },
    });

    if (generatedEWayBillInfo) {
      throw new NotFoundException(responseMessage.alreadyGeneratedMessage('E-Way Bill'));
    }

    const eWayBillInfo = this.eWayBillUtilityService.convertInvoiceToEWayBillModel(invoiceInfo);

    const response = await this.eWayBillUtilityService.generateEWayBill(eWayBillInfo, companyId, req.userDetails.userId, invoiceId);

    if (response.isShowJson) {
      return response;
    }

    const result = response.result;

    const newInvoiceEWayBillInfo = new InvoiceEWayBill();
    newInvoiceEWayBillInfo.invoiceId = invoiceId;
    newInvoiceEWayBillInfo.companyId = companyId;
    newInvoiceEWayBillInfo.ewayBillNo = result.ewayBillNo;
    newInvoiceEWayBillInfo.ewayBillDate = moment(result.ewayBillDate, 'DD/MM/YYYY h:mm:ss A').toDate();
    newInvoiceEWayBillInfo.validUpto = moment(result.validUpto, 'DD/MM/YYYY h:mm:ss A').toDate();
    newInvoiceEWayBillInfo.eWayReqData = JSON.stringify(eWayBillInfo);
    newInvoiceEWayBillInfo.eWayResData = JSON.stringify(response);
    newInvoiceEWayBillInfo.createdBy = req.userDetails.userId;
    newInvoiceEWayBillInfo.createdByIp = CommonUtils.getIpFromReq(req);

    const info = await this.invoiceEWayBillRepository.save(newInvoiceEWayBillInfo);

    return { eWayBillId: info.id, eWayBillNo: info.ewayBillNo };
  }

  async previewEWayBill(updateInvoiceDto: UpdateInvoiceDto, invoiceId: number, companyId: number, req: ExtendedRequest) {
    const invoiceInfo = await this.invoiceHelperService.updateInvoice(companyId, invoiceId, updateInvoiceDto, req);

    if (!invoiceInfo) {
      throw new NotFoundException(responseMessage.notFoundMessage('Invoice'));
    }

    const eWayBillInfo = this.eWayBillUtilityService.convertInvoiceToEWayBillModel(invoiceInfo);
    return this.invoiceHelperService.getEWayPrintPayload(eWayBillInfo, invoiceInfo, null);
  }

  async cancelEWayBill(invoiceCancelEWayBillDto: InvoiceCancelEWayBillDto, req: any, generatedEWayBillInfo: InvoiceEWayBill) {
    if (!generatedEWayBillInfo) {
      const invoiceMasterDetail = await this.invoiceRepository.findOne({
        where: {
          id: invoiceCancelEWayBillDto.invoiceId,
          company: { id: invoiceCancelEWayBillDto.companyId },
        },
      });
      if (!invoiceMasterDetail) {
        throw new NotFoundException(responseMessage.notFoundMessage('Invoice'));
      }

      generatedEWayBillInfo = await this.invoiceEWayBillRepository.findOne({
        where: {
          invoiceId: invoiceCancelEWayBillDto.invoiceId,
          companyId: invoiceCancelEWayBillDto.companyId,
          isCanceled: false,
        },
      });

      if (!generatedEWayBillInfo) {
        throw new NotFoundException(responseMessage.notFoundMessage('E-Way Bill'));
      }
    }

    const response = await this.eWayBillUtilityService.cancelEWayBill(
      generatedEWayBillInfo.ewayBillNo,
      invoiceCancelEWayBillDto.remarks,
      invoiceCancelEWayBillDto.companyId,
      req.userDetails.userId,
      invoiceCancelEWayBillDto.invoiceId,
    );

    generatedEWayBillInfo.isCanceled = true;
    generatedEWayBillInfo.cancelDate = moment(response.cancelDate, 'DD/MM/YYYY h:mm:ss A').toDate();
    generatedEWayBillInfo.updatedBy = req.userDetails.userId;
    generatedEWayBillInfo.updatedByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

    await this.invoiceEWayBillRepository.save(generatedEWayBillInfo);

    return;
  }
  async getEWayBill(eWayBillId: number, companyId: number) {
    if (!eWayBillId) throw new BadRequestException(responseMessage.requiredField('E-Way Bill Id'));
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('Company Id'));

    const invoiceEWayBillInfo = await this.invoiceEWayBillRepository.findOne({
      where: { id: eWayBillId, companyId },
      relations: { invoice: true },
    });

    if (!invoiceEWayBillInfo) {
      throw new NotFoundException(responseMessage.notFoundMessage('E-Way Bill'));
    }

    const eInvoiceInfo = await this.eInvoiceRepository.findOne({
      where: {
        invoiceId: invoiceEWayBillInfo.invoice.id,
        companyId,
      },
    });

    // ✅ FIX: Ensure `data` is parsed only if it's a string
    let parsedData;
    // try {
    //   parsedData = typeof invoiceEWayBillInfo.data === 'string' ? JSON.parse(invoiceEWayBillInfo.data) : invoiceEWayBillInfo.data;
    // } catch (error) {
    //   console.error('Error parsing E-Way Bill data:', error);
    //   throw new InternalServerErrorException('Invalid E-Way Bill data format');
    // }

    return {
      ...parsedData,
      eWayBillId,
      eWayBillNo: invoiceEWayBillInfo.ewayBillNo,
      validUpto: invoiceEWayBillInfo.validUpto,
      eInvoiceId: eInvoiceInfo?.id,
      irn: eInvoiceInfo?.irn,
      ackNo: eInvoiceInfo?.ackNo,
      ackDate: eInvoiceInfo?.ackDate,
    };
  }

  async printEWayBill(eWayBillId: number, companyId: number, req: any) {
    if (!eWayBillId) throw new BadRequestException(responseMessage.requiredField('E-Way Bill Id'));
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('Company Id'));

    const invoiceEWayBillInfo = await this.invoiceEWayBillRepository.findOne({
      where: { id: eWayBillId, companyId, isCanceled: false },
      relations: { invoice: { invoiceItemDetails: true, invoiceAddItemDetails: true, invoiceTcsDetails: true, companyState: true, partyState: true, shipToState: true } },
    });

    if (!invoiceEWayBillInfo) {
      throw new NotFoundException(responseMessage.notFoundMessage('E-Way Bill'));
    }
    const eWayBillInfo: IGenerateEWayBillModel = await this.eWayBillUtilityService.getEWayBill(
      invoiceEWayBillInfo.ewayBillNo,
      companyId,
      req.userDetails.userId,
      invoiceEWayBillInfo.invoiceId,
    );
    let irnNo: string;
    if (invoiceEWayBillInfo.isCreatedFromEInvoice) {
      irnNo = JSON.parse(invoiceEWayBillInfo.eWayResData)?.result?.Irn;
    }

    return this.invoiceHelperService.getEWayPrintPayload(eWayBillInfo, invoiceEWayBillInfo.invoice, irnNo);
  }
}

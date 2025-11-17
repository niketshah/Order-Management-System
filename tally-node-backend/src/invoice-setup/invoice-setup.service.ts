import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CreateInvoiceSetupDto } from './dto/create-invoice-setup.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { InvoiceSetup } from 'src/entities/invoice-setup.entity';

@Injectable()
export class InvoiceSetupService {
  constructor(
    @InjectRepository(InvoiceSetup)
    private readonly invoiceSetupRepository: Repository<InvoiceSetup>,
  ) {}

  getinvoiceSetup(companyId: number) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    return this.invoiceSetupRepository.findOne({ where: { companyId } });
  }

  async create(companyId: number, createInvoiceSetupDto: CreateInvoiceSetupDto, req: ExtendedRequest) {
    const voucherSeries = createInvoiceSetupDto.series.map(series => `${series.voucherType?.trim().toLowerCase()}|${series.voucherSeries?.trim().toLowerCase()}`);
    const uniqueKeys = new Set(voucherSeries);

    if (voucherSeries.length !== uniqueKeys.size) {
      throw new BadRequestException(responseMessage.notAllowed('Duplicate Voucher Series'));
    }
    let invoiceSetupInfo = await this.getinvoiceSetup(companyId);

    if (!invoiceSetupInfo) {
      invoiceSetupInfo = new InvoiceSetup();
      invoiceSetupInfo.companyId = companyId;
      invoiceSetupInfo.createdBy = req.userDetails.userId;
      invoiceSetupInfo.createdByIp = CommonUtils.getIpFromReq(req);
    } else {
      invoiceSetupInfo.updatedBy = req.userDetails.userId;
      invoiceSetupInfo.updatedByIp = CommonUtils.getIpFromReq(req);
    }
    invoiceSetupInfo.series = createInvoiceSetupDto.series;
    await this.invoiceSetupRepository.save(invoiceSetupInfo);
  }
}

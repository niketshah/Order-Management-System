import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateQuotationSetupDto } from './dto/create-quotation-setup.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { QuotationSetup } from 'src/entities/quotation-setup.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';

@Injectable()
export class QuotationSetupService {
  constructor(
    @InjectRepository(QuotationSetup)
    private readonly quotationSetupRepository: Repository<QuotationSetup>,
  ) {}

  getQuotationSetup(companyId: number) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    return this.quotationSetupRepository.findOne({ where: { companyId } });
  }

  async create(companyId: number, createQuotationSetupDto: CreateQuotationSetupDto, req: ExtendedRequest) {
    const seriesNames = createQuotationSetupDto.series.map(series => series.seriesName?.trim().toLowerCase());
    const uniqueSeriesNames = new Set(seriesNames);

    if (seriesNames.length !== uniqueSeriesNames.size) {
      throw new BadRequestException(responseMessage.notAllowed('Duplicate series name'));
    }
    let quotationSetupInfo = await this.getQuotationSetup(companyId);

    if (!quotationSetupInfo) {
      quotationSetupInfo = new QuotationSetup();
      quotationSetupInfo.companyId = companyId;
      quotationSetupInfo.createdBy = req.userDetails.userId;
      quotationSetupInfo.createdByIp = CommonUtils.getIpFromReq(req);
    } else {
      quotationSetupInfo.updatedBy = req.userDetails.userId;
      quotationSetupInfo.updatedByIp = CommonUtils.getIpFromReq(req);
    }
    quotationSetupInfo.template = createQuotationSetupDto.template;
    quotationSetupInfo.series = createQuotationSetupDto.series;
    await this.quotationSetupRepository.save(quotationSetupInfo);
  }
}

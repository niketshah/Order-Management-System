import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CompanyConfig } from 'src/entities/companyConfig.entity';
import { Repository } from 'typeorm';
import { CreateCompanyConfigDto } from './dto/create-company-config.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { GetCompanyConfigDto } from './dto/get-company-config.dto';
import { CreateBankSetOffConfigDto } from './dto/create-bank-setoff-config.dto';

@Injectable()
export class CompanyConfigService {
  constructor(
    @InjectRepository(CompanyConfig)
    private readonly companyConfigRepository: Repository<CompanyConfig>,
  ) {}

  async createCompanyConfig(createCompanyConfigDto: CreateCompanyConfigDto, req: any) {
    const { companyId, eInvoiceFileFormat, letterHead, acHolderName, bankName, accountNo, branchName, branchIfsc } = createCompanyConfigDto;

    let companyConfig = await this.companyConfigRepository.findOne({ where: { companyId } });

    if (!companyConfig) {
      companyConfig = new CompanyConfig();
      companyConfig.createdBy = req.userDetails.userId;
      companyConfig.createdByIp = CommonUtils.getIpFromReq(req);
    } else {
      companyConfig.updatedBy = req.userDetails.userId;
      companyConfig.updatedByIp = CommonUtils.getIpFromReq(req);
    }

    companyConfig.eInvoiceFileFormat = eInvoiceFileFormat;
    companyConfig.letterHead = letterHead;
    companyConfig.companyId = companyId;

    // Bank Details
    companyConfig.acHolderName = acHolderName;
    companyConfig.bankName = bankName;
    companyConfig.accountNo = accountNo;
    companyConfig.branchName = branchName;
    companyConfig.branchIfsc = branchIfsc;

    return await this.companyConfigRepository.save(companyConfig);
  }

  async createBankSetOffConfig(createBankSetOffConfigDto: CreateBankSetOffConfigDto, req: any) {
    const { companyId, setOffType } = createBankSetOffConfigDto;

    let companyConfig = await this.companyConfigRepository.findOne({ where: { companyId } });

    if (!companyConfig) {
      companyConfig = new CompanyConfig();
      companyConfig.createdBy = req.userDetails.userId;
      companyConfig.createdByIp = CommonUtils.getIpFromReq(req);
    } else {
      companyConfig.updatedBy = req.userDetails.userId;
      companyConfig.updatedByIp = CommonUtils.getIpFromReq(req);
    }

    companyConfig.setOffType = setOffType;
    companyConfig.companyId = companyId;

    return await this.companyConfigRepository.save(companyConfig);
  }

  getCompanyConfig(companyId: number) {
    if (!companyId) new BadRequestException(responseMessage.requiredField('companyId'));
    return this.companyConfigRepository.findOne({
      where: { companyId },
    });
  }
}

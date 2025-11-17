import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CompanyNarrationConfig } from 'src/entities/companyNarrationConfig.entity';
import { Repository } from 'typeorm';
import { CreateCompanyNarrationConfigDto } from './dto/create-company-narration-config.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { GetCompanyNarrationConfigDto } from './dto/get-company-narration-config.dto';

@Injectable()
export class CompanyNarrationConfigService {
  constructor(
    @InjectRepository(CompanyNarrationConfig)
    private readonly companyNarrationConfigRepository: Repository<CompanyNarrationConfig>,
  ) {}

  async createCompanyConfig(createCompanyNarrationConfigDto: CreateCompanyNarrationConfigDto, req: any) {
    const { companyId, narrationText, type } = createCompanyNarrationConfigDto;

    let companyConfig = await this.companyNarrationConfigRepository.findOne({ where: { companyId, type } });

    if (!companyConfig) {
      companyConfig = new CompanyNarrationConfig();
      companyConfig.createdBy = req.userDetails.userId;
      companyConfig.createdByIp = CommonUtils.getIpFromReq(req);
    } else {
      companyConfig.updatedBy = req.userDetails.userId;
      companyConfig.updatedByIp = CommonUtils.getIpFromReq(req);
    }

    companyConfig.companyId = companyId;
    companyConfig.narrationText = narrationText;
    companyConfig.type = type;

    return await this.companyNarrationConfigRepository.save(companyConfig);
  }

  getCompanyConfig(getCompanyNarrationConfigDto: GetCompanyNarrationConfigDto) {
    const { companyId, type } = getCompanyNarrationConfigDto;
    if (!companyId) new BadRequestException(responseMessage.requiredField('companyId'));

    return this.companyNarrationConfigRepository.findOne({
      where: { companyId, type },
      select: { id: true, companyId: true, narrationText: true },
    });
  }
}

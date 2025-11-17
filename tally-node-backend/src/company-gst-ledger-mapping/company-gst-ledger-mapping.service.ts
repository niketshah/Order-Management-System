import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ECompanyGstLedgerMappingModuleType } from 'src/common/utilities/db.utils';
import { CompanyGstLedgerMapping } from 'src/entities/companyGstLedgerMapping.entity';
import { Repository } from 'typeorm';
import { GetCompanyGstLedgerMappingDto } from './dto/get-company-gst-ledger-mapping.dto';

@Injectable()
export class CompanyGstLedgerMappingService {
  constructor(
    @InjectRepository(CompanyGstLedgerMapping)
    private readonly companyGstLedgerMappingRepository: Repository<CompanyGstLedgerMapping>,
  ) {}

  async getCompanyGstLedgerMap(getCompanyGstLedgerMappingDto: GetCompanyGstLedgerMappingDto) {
    return this.companyGstLedgerMappingRepository.find({ where: { companyId: +getCompanyGstLedgerMappingDto.companyId, moduleType: getCompanyGstLedgerMappingDto.moduleType } });
  }
}

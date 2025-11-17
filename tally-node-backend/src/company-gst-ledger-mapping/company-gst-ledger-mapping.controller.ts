import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CompanyGstLedgerMappingService } from './company-gst-ledger-mapping.service';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { GetCompanyGstLedgerMappingDto } from './dto/get-company-gst-ledger-mapping.dto';

@ApiBearerAuth('authorization')
@Controller('company-gst-ledger-mapping')
export class CompanyGstLedgerMappingController {
  constructor(private readonly companyGstLedgerMappingService: CompanyGstLedgerMappingService) {}
  @Get()
  async getCompanyGstLedgerMap(@Query() getCompanyGstLedgerMappingDto: GetCompanyGstLedgerMappingDto) {
    try {
      const data = await this.companyGstLedgerMappingService.getCompanyGstLedgerMap(getCompanyGstLedgerMappingDto);
      return { data, message: responseMessage.fetchMessage('Company gst ledger mapping') };
    } catch (error) {
      throw error;
    }
  }
}

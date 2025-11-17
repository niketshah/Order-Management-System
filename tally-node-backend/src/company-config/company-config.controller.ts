import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CompanyConfigService } from './company-config.service';
import { CreateCompanyConfigDto } from './dto/create-company-config.dto';
import { Request } from 'express';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { GetCompanyConfigDto } from './dto/get-company-config.dto';
import { CreateBankSetOffConfigDto } from './dto/create-bank-setoff-config.dto';

@ApiBearerAuth('authorization')
@Controller('company-config')
export class CompanyConfigController {
  constructor(private readonly companyConfigService: CompanyConfigService) {}

  @Post()
  async createCompanyConfig(@Body() createCompanyConfigDto: CreateCompanyConfigDto, @Req() req: Request) {
    await this.companyConfigService.createCompanyConfig(createCompanyConfigDto, req);
    return { message: responseMessage.addMessage('Company Config') };
  }

  @Post('bank-setoff')
  async createBankSetOffConfig(@Body() createBankSetOffConfigDto: CreateBankSetOffConfigDto, @Req() req: Request) {
    await this.companyConfigService.createBankSetOffConfig(createBankSetOffConfigDto, req);
    return { message: responseMessage.addMessage('Bank Setoff  Config') };
  }

  @Get()
  async getCompanyConfig(@Query() getCompanyConfigDto: GetCompanyConfigDto) {
    const data = await this.companyConfigService.getCompanyConfig(getCompanyConfigDto?.companyId);
    return { data };
  }
}

import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CreateCompanyNarrationConfigDto } from './dto/create-company-narration-config.dto';
import { Request } from 'express';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { GetCompanyNarrationConfigDto } from './dto/get-company-narration-config.dto';
import { CompanyNarrationConfigService } from './company-config.service';

@ApiBearerAuth('authorization')
@Controller('company-narration-config')
export class CompanyNarrationConfigController {
  constructor(private readonly companyNarrationConfigService: CompanyNarrationConfigService) {}

  @Post()
  async createCompanyConfig(@Body() createCompanyNarrationConfigDto: CreateCompanyNarrationConfigDto, @Req() req: Request) {
    await this.companyNarrationConfigService.createCompanyConfig(createCompanyNarrationConfigDto, req);
    return { message: responseMessage.addMessage('Company Narration Config') };
  }

  @Get()
  async getCompanyConfig(@Query() getCompanyNarrationConfigDto: GetCompanyNarrationConfigDto) {
    const data = await this.companyNarrationConfigService.getCompanyConfig(getCompanyNarrationConfigDto);
    return { data };
  }
}

import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { QuotationSetupService } from './quotation-setup.service';
import { PermissionGuard } from 'src/guards/permission.guard';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { CreateQuotationSetupDto } from './dto/create-quotation-setup.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { Request } from 'express';

@ApiBearerAuth('authorization')
@Controller('quotation-setup')
@UseGuards(PermissionGuard)
export class QuotationSetupController {
  constructor(private readonly quotationSetupService: QuotationSetupService) {}

  @Get()
  @RolePermission([{ module: ERoleModules.QUOTATION_INBOX, operation: ERoleOperations.ENABLE }])
  async getQuotationSetup(@Query('companyId') companyId: string) {
    try {
      const data = await this.quotationSetupService.getQuotationSetup(+companyId);
      return { data, message: responseMessage.fetchMessage('Quotation Setup') };
    } catch (error) {
      throw error;
    }
  }

  @Post()
  @RolePermission([{ module: ERoleModules.QUOTATION_INBOX, operation: ERoleOperations.ENABLE }])
  async create(@Query('companyId') companyId: string, @Body() createQuotationSetupDto: CreateQuotationSetupDto, @Req() req: Request) {
    try {
      await this.quotationSetupService.create(+companyId, createQuotationSetupDto, req);
      return { message: responseMessage.updateMessage('Quotation Setup') };
    } catch (error) {
      throw error;
    }
  }
}

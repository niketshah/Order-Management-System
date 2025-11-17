import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CreateInvoiceSetupDto } from './dto/create-invoice-setup.dto';
import { InvoiceSetupService } from './invoice-setup.service';
import { Request } from 'express';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('authorization')
@Controller('invoice-setup')
export class InvoiceSetupController {
  constructor(private readonly invoiceSetupService: InvoiceSetupService) {}

  @Get()
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.ENABLE }])
  async getQuotationSetup(@Query('companyId') companyId: string) {
    try {
      const data = await this.invoiceSetupService.getinvoiceSetup(+companyId);
      return { data, message: responseMessage.fetchMessage('Invoice Setup') };
    } catch (error) {
      throw error;
    }
  }

  @Post()
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.ENABLE }])
  async create(@Query('companyId') companyId: string, @Body() createInvoiceSetupDto: CreateInvoiceSetupDto, @Req() req: Request) {
    try {
      await this.invoiceSetupService.create(+companyId, createInvoiceSetupDto, req);
      return { message: responseMessage.updateMessage('Invoice Setup') };
    } catch (error) {
      throw error;
    }
  }
}

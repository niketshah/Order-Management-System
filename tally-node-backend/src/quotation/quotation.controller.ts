import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { QuotationService } from './quotation.service';
import { PermissionGuard } from 'src/guards/permission.guard';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CreateQuotationDto } from './dto/create-quotations.dto';
import { Request, Response } from 'express';
import { GetAllQuotationsDto } from './dto/get-all-quotations.dto';
import { DeleteQuotationDto } from './dto/delete-quotations.dto';
import { UpdateQuotationDto } from './dto/update-quotation.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';

@ApiBearerAuth('authorization')
@Controller('quotation')
@UseGuards(PermissionGuard)
export class QuotationController {
  constructor(private readonly quotationService: QuotationService) {}

  @Post()
  @RolePermission([{ module: ERoleModules.QUOTATION_INBOX, operation: ERoleOperations.ADD }])
  async create(@Query('companyId') companyId: string, @Body() createQuotationDto: CreateQuotationDto, @Req() req: Request) {
    try {
      const expense = await this.quotationService.create(+companyId, createQuotationDto, req);
      return { data: expense, message: responseMessage.addMessage('Quotation') };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @RolePermission([{ module: ERoleModules.QUOTATION_INBOX, operation: ERoleOperations.ENABLE }])
  async findAll(@Query() getAllQuotationsDto: GetAllQuotationsDto) {
    try {
      const { data, totalCount } = await this.quotationService.findAllQuotation(getAllQuotationsDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Delete()
  @RolePermission([{ module: ERoleModules.QUOTATION_INBOX, operation: ERoleOperations.DELETE }])
  async delete(@Body() deleteQuotationDto: DeleteQuotationDto, @Req() req: Request) {
    try {
      await this.quotationService.delete(deleteQuotationDto, req);
      return { message: responseMessage.deleteMessage('quotation') };
    } catch (error) {
      throw error;
    }
  }

  @Get('getQuotationNoSequence')
  @RolePermission([{ module: ERoleModules.QUOTATION_INBOX, operation: ERoleOperations.ENABLE }])
  async getBillNoSequence(@Query('companyId') companyId: string, @Query('seriesName') seriesName: string, @Req() req: Request) {
    try {
      const data = await this.quotationService.getQuotationNoSequence(+companyId, seriesName);
      return { data, message: responseMessage.fetchMessage('Quotation no.') };
    } catch (error) {
      throw error;
    }
  }

  @Post('convertQuotationToInvoice')
  @RolePermission([{ module: ERoleModules.QUOTATION_INBOX, operation: ERoleOperations.ENABLE }])
  async convertInvoiceToSale(@Query('companyId') companyId: string, @Query('quotationId') quotationId: string, @Req() req: Request) {
    try {
      await this.quotationService.convertQuotationToInvoice(+quotationId, +companyId, req);
      return { message: responseMessage.addMessage('Invoice') };
    } catch (error) {
      throw error;
    }
  }

  @Get('downloadQuotation')
  @RolePermission([{ module: ERoleModules.QUOTATION_INBOX, operation: ERoleOperations.ENABLE }])
  async downloadQuotation(@Query('companyId') companyId: string, @Query('quotationId') quotationId: string, @Req() req: Request, @Res() res: Response) {
    try {
      const { data, quotationTemplateFileName, isLandscape } = await this.quotationService.downloadQuotation(+companyId, +quotationId);

      const pdfBuffer = await CommonUtils.generatePdfFromTemplate(quotationTemplateFileName, data, isLandscape);
      CommonUtils.sendPdfResponse(res, 'quotation', pdfBuffer);
    } catch (error) {
      throw error;
    }
  }

  @Get(':quotationId')
  @RolePermission([{ module: ERoleModules.SALES, operation: ERoleOperations.ENABLE }])
  async findById(@Query('companyId') companyId: string, @Param('quotationId') id: string, @Req() req: Request) {
    try {
      const data = await this.quotationService.findById(+companyId, +id);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Put(':quotationId')
  @RolePermission([{ module: ERoleModules.QUOTATION_INBOX, operation: ERoleOperations.EDIT }])
  async update(@Query('companyId') companyId: string, @Param('quotationId') id: number, @Body() updateQuotationDto: UpdateQuotationDto, @Req() req: Request) {
    try {
      const sales = await this.quotationService.update(+companyId, id, updateQuotationDto, req);
      return { data: sales, message: responseMessage.updateMessage('Quotation') };
    } catch (error) {
      throw error;
    }
  }

  @Post(':quotationId/clone')
  @RolePermission([{ module: ERoleModules.QUOTATION_INBOX, operation: ERoleOperations.ADD }])
  async clone(@Query('companyId') companyId: string, @Param('quotationId') quotationId: string, @Req() req: Request) {
    try {
      await this.quotationService.cloneQuotation(+companyId, +quotationId, req);
      return { message: responseMessage.addMessage('Cloned Quotation') };
    } catch (error) {
      throw error;
    }
  }
}

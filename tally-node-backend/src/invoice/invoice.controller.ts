import { Controller, Body, Param, UseGuards, Req, Post, Query, Get, HttpCode, Res, Put, Delete } from '@nestjs/common';
import { Request, Response } from 'express';
import { InvoiceService } from './invoice.service';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { EWayBillService } from './service/e-way-bill.service';
import { EInvoiceService } from './service/e-invoice.service';
import { DeleteInvoiceDto } from './dto/delete-invoice.dto';
import { PermissionGuard } from 'src/guards/permission.guard';
import { GetAllInvoiceDto } from './dto/get-all-invoice.dto';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { InvoiceCancelEWayBillDto } from './dto/cancel-invoice.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { GetBillNoSequenceInvoiceDto } from './dto/get-bill-no-sequence.dto';
import { GetAllBulkInvoicesDto } from './dto/get-all-bulk-invoices.dto';
import { bulkUpdateInvoiceDto } from './dto/update-bulk-invoice.dto';
import { UpdateManyInvoicesDto } from './dto/update-many-invoices.dto';

@Controller('invoice')
@UseGuards(PermissionGuard)
export class InvoiceController {
  constructor(
    private readonly invoiceService: InvoiceService,
    private readonly eInvoiceService: EInvoiceService,

    private readonly eWayBillService: EWayBillService,
  ) {}

  @Get()
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.ENABLE }])
  async findAll(@Query() getAllInvoiceDto: GetAllInvoiceDto, @Req() req: Request) {
    try {
      const { data, totalCount } = await this.invoiceService.findAllInvoice(getAllInvoiceDto, req);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Get('bulk')
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.ENABLE }])
  async findAllBulkSales(@Query() getAllInvoicesDto: GetAllBulkInvoicesDto) {
    try {
      const { data, totalCount } = await this.invoiceService.findAllBulkInvoice(getAllInvoicesDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Put('bulk/update-many')
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.EDIT }])
  async updateManyBulkItem(@Body() updateManyInvoiceDto: UpdateManyInvoicesDto) {
    try {
      const lead = await this.invoiceService.updateManyBulkItem(updateManyInvoiceDto);
      return { data: lead, message: responseMessage.updateMessage('Invoices') };
    } catch (error) {
      throw error;
    }
  }

  @Post('generateEWayBill')
  @RolePermission([
    {
      module: ERoleModules.INVOICE_INBOX,
      operation: ERoleOperations.GENERATE_E_WAY_BILL,
    },
  ])
  async generateEWayBill(@Body() updateInvoice: UpdateInvoiceDto, @Query('invoiceId') invoiceId: string, @Query('companyId') companyId: string, @Req() req: Request) {
    try {
      const data = await this.eWayBillService.generateEWayBill(updateInvoice, +invoiceId, +companyId, req);
      return {
        message: responseMessage.generatedMessage('E-Way bill', data.eWayBillNo),
        data,
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('previewEWayBill')
  @RolePermission([
    {
      module: ERoleModules.INVOICE_INBOX,
      operation: ERoleOperations.GENERATE_E_WAY_BILL,
    },
  ])
  @HttpCode(200)
  async previewEWayBill(
    @Body() updateInvoiceDto: UpdateInvoiceDto,
    @Query('invoiceId') invoiceId: string,
    @Query('companyId') companyId: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const data = await this.eWayBillService.previewEWayBill(updateInvoiceDto, +invoiceId, +companyId, req);
      const pdfBuffer = await CommonUtils.generatePdfFromTemplate('eWayBill-Detail', data);
      CommonUtils.sendPdfResponse(res, 'invoice', pdfBuffer);
    } catch (error) {
      throw error;
    }
  }

  @Post('cancelEWayBill')
  @RolePermission([
    {
      module: ERoleModules.INVOICE_INBOX,
      operation: ERoleOperations.GENERATE_E_WAY_BILL,
    },
  ])
  async cancelEWayBill(@Body() invoiceCancelEWayBillDto: InvoiceCancelEWayBillDto, @Req() req: Request) {
    try {
      await this.eWayBillService.cancelEWayBill(invoiceCancelEWayBillDto, req, null);
      return { message: responseMessage.canceledMessage('E-Way Bill') };
    } catch (error) {
      throw error;
    }
  }
  @Get('getEWayBill')
  @RolePermission([
    {
      module: ERoleModules.INVOICE_INBOX,
      operation: ERoleOperations.GENERATE_E_WAY_BILL,
    },
  ])
  async getEWayBill(@Query('eWayBillId') eWayBillId: string, @Query('companyId') companyId: string, @Req() req: Request) {
    try {
      const data = await this.eWayBillService.getEWayBill(+eWayBillId, +companyId);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Get('printEWayBill')
  @RolePermission([
    {
      module: ERoleModules.INVOICE_INBOX,
      operation: ERoleOperations.GENERATE_E_WAY_BILL,
    },
  ])
  async printEWayBill(
    @Query('eWayBillId') eWayBillId: string,
    @Query('companyId') companyId: string,
    @Query('isShort') isShort: string,
    @Query('isGeneratedByIrn') isGeneratedByIrn: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const data = await this.eWayBillService.printEWayBill(+eWayBillId, +companyId, req);
      let templateName: string;
      if ('true' == isGeneratedByIrn) {
        templateName = 'eWayBillByIrn';
      } else {
        if (data?.data?.[0]?.VehiclListDetails?.[0]?.vehicleNo?.length) {
          templateName = isShort === 'true' ? 'eWayBill-Short' : 'eWayBill-Detail';
        } else {
          templateName = 'eWayBill-PartA';
        }
      }
      const pdfBuffer = await CommonUtils.generatePdfFromTemplate(templateName, data);
      CommonUtils.sendPdfResponse(res, 'invoice', pdfBuffer);
    } catch (error) {
      throw error;
    }
  }

  @Get('downloadInvoice')
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.ENABLE }])
  async downloadInvoice(
    @Query('companyId') companyId: string,
    @Query('invoiceId') invoiceId: string,
    @Query('fileType') fileType: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const data = await this.invoiceService.downloadInvoice(+companyId, +invoiceId, fileType);

      if (fileType != 'null') {
        const pdfBuffer = await CommonUtils.generatePdfFromTemplate(fileType, data);
        CommonUtils.sendPdfResponse(res, 'invoice', pdfBuffer);
      } else {
        const pdfBuffer = await CommonUtils.generatePdfFromTemplate('invoice', data);
        CommonUtils.sendPdfResponse(res, 'invoice', pdfBuffer);
      }
    } catch (error) {
      throw error;
    }
  }

  @Post('generateEInvoice')
  @RolePermission([
    {
      module: ERoleModules.INVOICE_INBOX,
      operation: ERoleOperations.GENERATE_E_INVOICE,
    },
  ])
  async generateEInvoice(@Body() updateInvoiceDto: UpdateInvoiceDto, @Query('invoiceId') invoiceId: string, @Query('companyId') companyId: string, @Req() req: Request) {
    try {
      const data = await this.eInvoiceService.generateEInvoice(updateInvoiceDto, +invoiceId, +companyId, req);
      if (data.errorMsg) {
        return {
          message: responseMessage.generatedWithErrorMessage('E-Invoice', data.errorMsg),
          data,
        };
      } else {
        return {
          message: responseMessage.generatedMessage('E-Invoice', data.ackNo),
          data,
        };
      }
    } catch (error) {
      throw error;
    }
  }
  @Post('generateEWayByIRN')
  @RolePermission([
    {
      module: ERoleModules.INVOICE_INBOX,
      operation: ERoleOperations.GENERATE_E_INVOICE,
    },
  ])
  async generateEWayByIRN(@Body() updateInvoice: UpdateInvoiceDto, @Query('invoiceId') invoiceId: string, @Query('companyId') companyId: string, @Req() req: Request) {
    try {
      const data = await this.eInvoiceService.generateEWayByIRN(updateInvoice, +invoiceId, +companyId, req);
      return {
        message: responseMessage.generatedMessage('E-Way', data.eWayBillNo),
        data,
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('cancelEInvoice')
  @RolePermission([
    {
      module: ERoleModules.INVOICE_INBOX,
      operation: ERoleOperations.GENERATE_E_INVOICE,
    },
  ])
  async cancelEInvoice(@Body() invoiceCancelEWayBillDto: InvoiceCancelEWayBillDto, @Req() req: Request) {
    try {
      await this.eInvoiceService.cancelEInvoice(invoiceCancelEWayBillDto, req);
      return { message: responseMessage.canceledMessage('E-Invoice') };
    } catch (error) {
      throw error;
    }
  }
  @Get('getEInvoice')
  @RolePermission([
    {
      module: ERoleModules.INVOICE_INBOX,
      operation: ERoleOperations.GENERATE_E_INVOICE,
    },
  ])
  async getEInvoice(@Query('eInvoiceId') eInvoiceId: string, @Query('companyId') companyId: string, @Req() req: Request) {
    try {
      const data = await this.eInvoiceService.getEInvoice(+eInvoiceId, +companyId);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Get('printEInvoice')
  @RolePermission([
    {
      module: ERoleModules.INVOICE_INBOX,
      operation: ERoleOperations.GENERATE_E_INVOICE,
    },
  ])
  async printEInvoice(@Query('eInvoiceId') eInvoiceId: string, @Query('companyId') companyId: string, @Req() req: Request, @Res() res: Response) {
    try {
      const data = await this.eInvoiceService.printEInvoice(+eInvoiceId, +companyId, req);
      const pdfBuffer = await CommonUtils.generatePdfFromTemplate('e-invoice', data);
      CommonUtils.sendPdfResponse(res, 'e-invoice', pdfBuffer);
    } catch (error) {
      throw error;
    }
  }
  @Get('downloadGspResponse')
  @RolePermission([
    {
      module: ERoleModules.INVOICE_INBOX,
      operation: ERoleOperations.VIEW_INVOICE_RESPONSE,
    },
  ])
  async downloadGspResponse(@Query('eWayBillId') eWayBillId: string, @Query('eInvoiceId') eInvoiceId: string, @Query('companyId') companyId: string, @Req() req: Request) {
    try {
      const data = await this.invoiceService.downloadGspResponse(+eWayBillId, +eInvoiceId, +companyId);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Post('getBillNoSequence')
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.ENABLE }])
  async getBillNoSequence(@Body() getBillNoSequenceInvoiceDto: GetBillNoSequenceInvoiceDto, @Req() req: Request) {
    try {
      const data = await this.invoiceService.getBillNoSequence(getBillNoSequenceInvoiceDto);
      return { data, message: responseMessage.fetchMessage('Bill no.') };
    } catch (error) {
      throw error;
    }
  }

  @Post('convertInvoiceToSale')
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.ENABLE }])
  async convertInvoiceToSale(@Query('companyId') companyId: string, @Query('invoiceId') invoiceId: string, @Req() req: Request) {
    try {
      const data = await this.invoiceService.convertInvoiceToSale(+invoiceId, +companyId, req);
      return { message: responseMessage.addMessage('sale') };
    } catch (error) {
      throw error;
    }
  }

  @Post()
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.ADD }])
  async create(@Query('companyId') companyId: string, @Body() createInvoiceDto: CreateInvoiceDto, @Req() req: Request) {
    try {
      const expense = await this.invoiceService.create(+companyId, createInvoiceDto, req);
      return { data: expense, message: responseMessage.addMessage('Invoice') };
    } catch (error) {
      throw error;
    }
  }

  @Delete()
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.DELETE }])
  async deleteInvoiceTransaction(@Body() deleteInvoiceDto: DeleteInvoiceDto, @Req() req: Request) {
    try {
      await this.invoiceService.deleteInvoiceTransaction(deleteInvoiceDto, req);
      return { message: responseMessage.deleteMessage('Invoice') };
    } catch (error) {
      throw error;
    }
  }

  @Get(':id')
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.ENABLE }])
  async getInvoiceById(@Param('id') id: number, @Query('companyId') companyId: string) {
    try {
      const invoiceData = await this.invoiceService.findById(+companyId, +id);
      return { data: invoiceData };
    } catch (error) {
      throw error;
    }
  }

  @Put('bulk/:id')
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.EDIT }])
  async bulkInvoiceUpdate(@Query('companyId') companyId: string, @Param('id') id: number, @Body() updateInvoiceDto: bulkUpdateInvoiceDto, @Req() req: Request) {
    try {
      const lead = await this.invoiceService.bulkInvoiceUpdate(+companyId, id, updateInvoiceDto, req);
      return { data: lead, message: responseMessage.updateMessage('Invoice') };
    } catch (error) {
      throw error;
    }
  }

  @Put(':id')
  @RolePermission([{ module: ERoleModules.INVOICE_INBOX, operation: ERoleOperations.EDIT }])
  async update(@Query('companyId') companyId: string, @Param('id') id: number, @Body() updateInvoiceDto: UpdateInvoiceDto, @Req() req: Request) {
    try {
      const lead = await this.invoiceService.update(+companyId, id, updateInvoiceDto, req);
      return { data: lead, message: responseMessage.updateMessage('Invoice') };
    } catch (error) {
      throw error;
    }
  }
}

import { Body, Controller, Delete, Get, Inject, Param, Post, Put, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { CreateOcrFileUploadDTO } from 'src/accomation-ocr/dto/create-ocr-file-upload.dto';
import { PermissionGuard } from 'src/guards/permission.guard';
import { SaleService } from './sale.service';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { GetAllSalesDto } from './dto/get-all-sales.dto';
import { DeleteSaleDto } from './dto/delete-sales.dto';
import { UpdateSaleStatusDto } from './dto/update-sales-status.dto';
import { CreateSaleDto } from './dto/create-sales.dto';
import { UpdateSaleDto } from './dto/update-sales.dto';
import { FileUtils } from 'src/common/utilities/file.utils';
import { FileConstants } from 'src/common/constants/file.constant';
import { GetAllBulkSalesDto } from './dto/get-all-bulk-sales.dto';
import { UpdateSaleDetailsDto } from './dto/update-bulk-sale-item.dto';
import { UpdateBulkSaleDto } from './dto/update-bulk-sale.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { SetDefaultAndMapManySalesDto } from './dto/set-default-and-map-many-sales.dto';
import { UpdateManySalesDto } from './dto/update-many-sales.dto';
import { Request } from 'express';

@ApiBearerAuth('authorization')
@Controller('sale')
@UseGuards(PermissionGuard)
export class SaleController {
  @Inject(SaleService)
  private readonly salesService: SaleService;

  @Post('upload')
  @RolePermission([{ module: ERoleModules.SALES_INBOX, operation: ERoleOperations.ADD }])
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', FileUtils.multerConfig([FileConstants.FILE_TYPE.IMAGE, FileConstants.FILE_TYPE.PDF])))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() createOcrFileUploadDTO: CreateOcrFileUploadDTO,
    @Req() req: ExtendedRequest,
    @Query('companyId') companyId: number,
  ) {
    try {
      await this.salesService.handleFile(file, companyId, createOcrFileUploadDTO, req);
      CommonUtils.removeFile(file);
      return { message: responseMessage.uploadMessage('File') };
    } catch (error) {
      CommonUtils.removeFile(file);
      throw error;
    }
  }

  @Put('statusChange')
  @RolePermission([
    { module: ERoleModules.SALES_INBOX, operation: ERoleOperations.PUSH_TO_REVIEW },
    { module: ERoleModules.SALES_REVIEW, operation: ERoleOperations.PUSH_BACK_TO_INBOX },
  ])
  async updateStatus(@Body() updateSaleStatusDto: UpdateSaleStatusDto, @Req() req: Request) {
    try {
      await this.salesService.updateStatus(updateSaleStatusDto, req);
      return { message: responseMessage.updateMessage('Sales Status') };
    } catch (error) {
      throw error;
    }
  }
  @Post()
  @RolePermission([{ module: ERoleModules.SALES_INBOX, operation: ERoleOperations.ADD }])
  async create(@Query('companyId') companyId: string, @Body() CreateSaleDto: CreateSaleDto, @Req() req: Request) {
    try {
      const expense = await this.salesService.create(+companyId, CreateSaleDto, req);
      return { data: expense, message: responseMessage.addMessage('Sale') };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @RolePermission([
    { module: ERoleModules.SALES_INBOX, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.SALES_REVIEW, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.SALES_ARCHIVE, operation: ERoleOperations.ENABLE },
  ])
  async findAll(@Query() getAllSalesDto: GetAllSalesDto) {
    try {
      const { data, totalCount } = await this.salesService.findAllSale(getAllSalesDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Get('bulk')
  @RolePermission([
    { module: ERoleModules.SALES_INBOX, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.SALES_REVIEW, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.SALES_ARCHIVE, operation: ERoleOperations.ENABLE },
  ])
  async findAllBulkSales(@Query() getAllSalesDto: GetAllBulkSalesDto) {
    try {
      const { data, totalCount } = await this.salesService.findAllBulkSales(getAllSalesDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Delete()
  @RolePermission([
    { module: ERoleModules.SALES_INBOX, operation: ERoleOperations.DELETE },
    { module: ERoleModules.SALES_REVIEW, operation: ERoleOperations.DELETE },
    { module: ERoleModules.SALES_ARCHIVE, operation: ERoleOperations.DELETE },
  ])
  async delete(@Body() deleteSaleDto: DeleteSaleDto, @Req() req: Request) {
    try {
      await this.salesService.delete(deleteSaleDto, req);
      return { message: responseMessage.deleteMessage('sale') };
    } catch (error) {
      throw error;
    }
  }

  @Get('reUploadInvoice/:saleId')
  @RolePermission([
    { module: ERoleModules.SALES_INBOX, operation: ERoleOperations.EDIT },
    { module: ERoleModules.SALES_INBOX, operation: ERoleOperations.UPLOAD },
    { module: ERoleModules.SALES_INBOX, operation: ERoleOperations.ADD },
  ])
  async reUploadInvoice(@Query('companyId') companyId: string, @Param('saleId') id: string, @Req() req: Request) {
    try {
      await this.salesService.reUploadInvoice(+companyId, +id, req);
      return { message: responseMessage.reUploadSuccessfully('sales') };
    } catch (error) {
      throw error;
    }
  }

  @Get(':saleId')
  @RolePermission([{ module: ERoleModules.SALES, operation: ERoleOperations.ENABLE }])
  async findById(@Query('companyId') companyId: string, @Param('saleId') id: string, @Req() req: ExtendedRequest) {
    try {
      const data = await this.salesService.findById(+companyId, +id, req);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Put('bulk/item/:id')
  @RolePermission([{ module: ERoleModules.SALES_INBOX, operation: ERoleOperations.EDIT }])
  async updateBulkItem(@Param('id') id: number, @Body() UpdateSaleDto: UpdateSaleDetailsDto) {
    try {
      const sales = await this.salesService.updateBulkItem(id, UpdateSaleDto);
      return { data: sales, message: responseMessage.updateMessage('Sale') };
    } catch (error) {
      throw error;
    }
  }

  @Put('bulk/update-many')
  @RolePermission([{ module: ERoleModules.SALES_INBOX, operation: ERoleOperations.EDIT }])
  async updateManyBulkItem(@Body() updateManySalesDto: UpdateManySalesDto) {
    try {
      const sales = await this.salesService.updateManyBulkItem(updateManySalesDto);
      return { data: sales, message: responseMessage.updateMessage('Sales') };
    } catch (error) {
      throw error;
    }
  }

  @Put('bulk/default')
  @RolePermission([{ module: ERoleModules.SALES_INBOX, operation: ERoleOperations.EDIT }])
  async setDefaultWithStatusAndMap(@Body() updateManySalesDto: SetDefaultAndMapManySalesDto, @Req() req: ExtendedRequest) {
    try {
      const sales = await this.salesService.setDefaultWithStatusAndMap(updateManySalesDto, req);
      return { data: sales, message: responseMessage.updateMessage('Sales') };
    } catch (error) {
      throw error;
    }
  }

  @Put('bulk/:id')
  @RolePermission([{ module: ERoleModules.SALES_INBOX, operation: ERoleOperations.EDIT }])
  async updateBulk(@Query('companyId') companyId: string, @Param('id') id: number, @Body() UpdateSaleDto: UpdateBulkSaleDto, @Req() req: ExtendedRequest) {
    try {
      const sales = await this.salesService.updateBulk(+companyId, id, UpdateSaleDto, req);
      return { data: sales, message: responseMessage.updateMessage('Sale') };
    } catch (error) {
      throw error;
    }
  }

  @Put(':saleId')
  @RolePermission([
    { module: ERoleModules.SALES_INBOX, operation: ERoleOperations.EDIT },
    { module: ERoleModules.SALES_REVIEW, operation: ERoleOperations.PUSH_BACK_TO_INBOX },
    { module: ERoleModules.SALES_INBOX, operation: ERoleOperations.PUSH_TO_REVIEW },
  ])
  async update(@Query('companyId') companyId: string, @Param('saleId') id: number, @Body() UpdateSaleDto: UpdateSaleDto, @Req() req: Request) {
    try {
      const sales = await this.salesService.update(+companyId, id, UpdateSaleDto, req);
      return { data: sales, message: responseMessage.updateMessage('Sale') };
    } catch (error) {
      throw error;
    }
  }
}

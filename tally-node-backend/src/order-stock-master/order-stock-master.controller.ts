import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { CreateOrderStockMasterDTO } from './dto/create-order-stock-master.dto';
import { UpdateOrderStockMasterDTO } from './dto/update-order-stock-master.dto';
import { OrderStockMasterService } from './order-stock-master.service';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { FileUtils } from 'src/common/utilities/file.utils';
import { FileConstants } from 'src/common/constants/file.constant';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { Request } from 'express';
import { GetAllOrderStockMasterDto } from './dto/get-all-order-stock-master.dto';

@ApiBearerAuth('authorization')
@Controller('order-stock-master')
export class OrderStockMasterController {
  constructor(private readonly orderStockMasterService: OrderStockMasterService) {}

  @Get()
  async findAll(@Query() getAllOrderStockMasterDto: GetAllOrderStockMasterDto) {
    try {
      const { data, totalCount } = await this.orderStockMasterService.findAll(getAllOrderStockMasterDto);
      return { message: responseMessage.fetchMessage('Order stock master'), data, totalCount };
    } catch (error) {
      throw error;
    }
  }
  @Get(':id')
  async findOne(@Query('companyId') companyId: string, @Param('id') id: string) {
    try {
      const data = await this.orderStockMasterService.findOne(+companyId, +id);
      return { message: responseMessage.fetchMessage('Order stock master'), data };
    } catch (error) {
      throw error;
    }
  }

  @Post()
  @UseInterceptors(AnyFilesInterceptor(FileUtils.multerConfig([FileConstants.FILE_TYPE.IMAGE, FileConstants.FILE_TYPE.VIDEO])))
  @ApiConsumes('multipart/form-data')
  async create(@UploadedFiles() files: Express.Multer.File[], @Body() dto: CreateOrderStockMasterDTO, @Req() req: Request) {
    try {
      await this.orderStockMasterService.create(files, dto, req);

      CommonUtils.removeFiles(files);
      return { message: responseMessage.addMessage('Order stock master') };
    } catch (error) {
      CommonUtils.removeFiles(files);
      throw error;
    }
  }

  @Put(':id')
  @UseInterceptors(AnyFilesInterceptor(FileUtils.multerConfig([FileConstants.FILE_TYPE.IMAGE, FileConstants.FILE_TYPE.VIDEO])))
  @ApiConsumes('multipart/form-data')
  async update(@Param('id') id: number, @UploadedFiles() files: Express.Multer.File[], @Body() dto: UpdateOrderStockMasterDTO, @Req() req: Request) {
    try {
      await this.orderStockMasterService.update(id, files, dto, req);

      CommonUtils.removeFiles(files);
      return { message: responseMessage.updateMessage('Order stock master') };
    } catch (error) {
      CommonUtils.removeFiles(files);
      throw error;
    }
  }

  @Delete(':id')
  async delete(@Query('companyId') companyId: string, @Param('id') id: string) {
    try {
      await this.orderStockMasterService.delete(+companyId, +id);
      return { message: responseMessage.deleteMessage('Order stock master') };
    } catch (error) {
      throw error;
    }
  }
}

import { Controller, Get, Post, Body, Param, Delete, Req, UseGuards, Query, Put } from '@nestjs/common';
import { StockMasterService } from './stock-master.service';
import { CreateStockMasterDto } from './dto/create-stock-master.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PermissionGuard } from 'src/guards/permission.guard';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ListStockDto } from './dto/list-stock.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';

@ApiBearerAuth('authorization')
@Controller('stock-master')
@UseGuards(PermissionGuard)
export class StockMasterController {
  constructor(private readonly stockMasterService: StockMasterService) {}

  @Post('add')
  @RolePermission([{ module: ERoleModules.MASTER_DATA, operation: ERoleOperations.ENABLE }])
  async create(@Body() createStockMasterDto: CreateStockMasterDto, @Req() req: ExtendedRequest) {
    try {
      await this.stockMasterService.create(createStockMasterDto, req);
      return { message: responseMessage.addMessage('stock') };
    } catch (error) {
      throw error;
    }
  }

  @Get('findAllUnSync')
  @RolePermission([{ module: ERoleModules.MASTER_DATA, operation: ERoleOperations.ENABLE }])
  async findAllUnSync(@Query() listStockDto: ListStockDto) {
    try {
      const data = await this.stockMasterService.findAllUnSync(listStockDto);
      return { data, message: responseMessage.fetchMessage('UnSynced stock') };
    } catch (error) {
      throw error;
    }
  }

  @Get(':id')
  @RolePermission([{ module: ERoleModules.MASTER_DATA, operation: ERoleOperations.ENABLE }])
  findById(@Query('companyId') companyId: string, @Param('id') id: string) {
    return this.stockMasterService.findById(+companyId, +id);
  }

  @Delete(':id')
  @RolePermission([{ module: ERoleModules.MASTER_DATA, operation: ERoleOperations.ENABLE }])
  async remove(@Param('id') id: string) {
    try {
      await this.stockMasterService.removeStock(+id);
      return { message: responseMessage.deleteMessage('Stock Ledger') };
    } catch (error) {
      throw error;
    }
  }
}

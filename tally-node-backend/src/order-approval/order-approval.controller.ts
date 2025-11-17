import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { OrderApprovalService } from './order-approval.service';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { Request } from 'express';
import { UpdateOrderApprovalDto } from './dto/update-order-approval.dto';
import { DeleteOrderApprovalDto } from './dto/delete-order-approval..dto';
import { GetAllOrderApprovalDto } from './dto/get-all-order-approval.dto';
import { CreateOrderApprovalDto } from './dto/create-order-approval.dto';
import { UpdateOrderApprovalStatusDto } from './dto/update-order-approval-status.dto';
import { CreateOrderFromStockDto } from './dto/create-order-from-stock.dto';

@ApiBearerAuth('authorization')
@Controller('order-approval')
export class OrderApprovalController {
  constructor(private readonly orderApprovalService: OrderApprovalService) {}
  @Post()
  async create(@Query('companyId') companyId: string, @Body() createOrderApprovalDto: CreateOrderApprovalDto, @Req() req: Request) {
    try {
      const expense = await this.orderApprovalService.create(+companyId, createOrderApprovalDto, req);
      return { data: expense, message: responseMessage.addMessage('Order Approval') };
    } catch (error) {
      throw error;
    }
  }

  @Post('createOrderFromStock')
  async createOrderFromStock(@Query('companyId') companyId: string, @Body() createOrderFromStockDto: CreateOrderFromStockDto, @Req() req: Request) {
    try {
      const expense = await this.orderApprovalService.createOrderFromStock(+companyId, createOrderFromStockDto, req);
      return { data: expense, message: responseMessage.addMessage('Order Approval') };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  async findAll(@Query() getAllOrderApprovalDto: GetAllOrderApprovalDto) {
    try {
      const { data, totalCount } = await this.orderApprovalService.findAllOrderApproval(getAllOrderApprovalDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Delete()
  async delete(@Body() deleteOrderApprovalDto: DeleteOrderApprovalDto, @Req() req: Request) {
    try {
      await this.orderApprovalService.delete(deleteOrderApprovalDto, req);
      return { message: responseMessage.deleteMessage('Order Approval') };
    } catch (error) {
      throw error;
    }
  }

  @Put('statusChange')
  async updateStatus(@Body() updateOrderApprovalStatusDto: UpdateOrderApprovalStatusDto, @Req() req: Request) {
    try {
      await this.orderApprovalService.updateStatus(updateOrderApprovalStatusDto, req);
      return { message: responseMessage.updateMessage('Purchase/Expense Status') };
    } catch (error) {
      throw error;
    }
  }

  @Get(':expenseId')
  async findById(@Query('companyId') companyId: string, @Param('expenseId') id: string, @Req() req: Request) {
    try {
      const data = await this.orderApprovalService.findById(+companyId, +id, req);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Put(':id')
  async update(@Query('companyId') companyId: string, @Param('id') id: number, @Body() updateOrderApprovalDto: UpdateOrderApprovalDto, @Req() req: Request) {
    try {
      const lead = await this.orderApprovalService.update(+companyId, id, updateOrderApprovalDto, req);
      return { data: lead, message: responseMessage.updateMessage('Order Approval') };
    } catch (error) {
      throw error;
    }
  }
}

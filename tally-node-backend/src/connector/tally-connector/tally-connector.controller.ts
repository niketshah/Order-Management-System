import { Body, Controller, Get, HttpCode, Param, Post, Query, Req, Res } from '@nestjs/common';
import { TallyConnectorService } from './tally-connector.service';
import { FetchRetailerDto } from './dto/fetch-retailer.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ApiBearerAuth } from '@nestjs/swagger';
import { FetchLastFiveOrdersDto } from './dto/ftech-last-five-orders.dto';
import { FetchSkuDto } from './dto/fetch-sku.dto';
import { FetchOutstandingDto } from './dto/fetch-outstanding.dto';
import { ApproveOrdersDto } from './dto/approve-orders.dto';
import { Response } from 'express';
import { ValidateOrderDto } from './dto/validate-order.dto';

@ApiBearerAuth('authorization')
@Controller('tally-connector')
export class TallyConnectorController {
  constructor(private tallyConnectorService: TallyConnectorService) {}

  @Get('retailers')
  async fetchRetailer(@Query() fetchRetailerDto: FetchRetailerDto, @Req() req: any) {
    try {
      const data = await this.tallyConnectorService.fetchRetailer(fetchRetailerDto, req);
      return { ...data, message: responseMessage.fetchMessage('Retailers') };
    } catch (error) {
      throw error;
    }
  }

  @Get('retailers/:retailerId')
  async fetchLastFiveOrder(@Query() fetchLastFiveOrdersDto: FetchLastFiveOrdersDto, @Param('retailerId') retailerId: string, @Req() req: any) {
    try {
      const data = await this.tallyConnectorService.fetchLastFiveOrder(retailerId, fetchLastFiveOrdersDto, req);
      return { data, message: responseMessage.fetchMessage('Orders') };
    } catch (error) {
      throw error;
    }
  }

  @Get('stock-items')
  async fetchSKU(@Query() fetchSkuDto: FetchSkuDto, @Req() req: any) {
    try {
      const data = await this.tallyConnectorService.fetchSKU(fetchSkuDto, req);
      return { ...data, message: responseMessage.fetchMessage('SKUs') };
    } catch (error) {
      throw error;
    }
  }

  @Post('fetchOutstanding')
  @HttpCode(200)
  async fetchOutstanding(@Body() fetchOutstandingDto: FetchOutstandingDto, @Req() req: any) {
    try {
      const data = await this.tallyConnectorService.fetchOutstanding(fetchOutstandingDto, req);
      return { data, message: responseMessage.fetchMessage('Outstanding') };
    } catch (error) {
      throw error;
    }
  }

  @Post('orders')
  @HttpCode(200)
  async approveOrders(@Body() approveOrdersDto: ApproveOrdersDto, @Res() res: Response) {
    try {
      await this.tallyConnectorService.approveOrders(approveOrdersDto, res);
    } catch (error) {
      throw error;
    }
  }

  @Post('validate-order')
  @HttpCode(200)
  async validateOrder(@Body() validateOrderDto: ValidateOrderDto, @Req() req: any) {
    try {
      await this.tallyConnectorService.validateOrder(validateOrderDto, req);
      return { message: responseMessage.validatedMessage('Order') };
    } catch (error) {
      throw error;
    }
  }
}

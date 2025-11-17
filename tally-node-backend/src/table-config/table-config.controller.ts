import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { TableConfigService } from './table-config.service';
import { Request } from 'express';
import { CreateTableConfigDto } from './dto/create-table-config.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { listTableConfigDto } from './dto/list-table-config.dto';
import { CreateTreeTableConfigDto } from './dto/create-tree-table-config.dto';

@ApiBearerAuth('authorization')
@Controller('table-config')
export class TableConfigController {
  constructor(private readonly tableConfigService: TableConfigService) {}

  @Get()
  async getTableConfig(@Query() listTableConfigDto: listTableConfigDto, @Req() req: Request) {
    const data = await this.tableConfigService.getTableConfig(listTableConfigDto, req);
    return { data: data?.configuration };
  }

  @Get('tree')
  async getTableConfigForTree(@Query() listTableConfigDto: listTableConfigDto, @Req() req: Request) {
    const data = await this.tableConfigService.getTableConfig(listTableConfigDto, req);
    return { data: data?.configuration };
  }

  @Post()
  async createTableConfig(@Body() createTableConfigDto: CreateTableConfigDto, @Req() req: Request) {
    await this.tableConfigService.createTableConfig(createTableConfigDto, req);
    return { message: responseMessage.addMessage('Configuration') };
  }

  @Post('tree')
  async createTableConfigForTree(@Body() createTableConfigDto: CreateTreeTableConfigDto, @Req() req: Request) {
    await this.tableConfigService.createTableConfig(createTableConfigDto, req);
    return { message: responseMessage.addMessage('Configuration') };
  }
}

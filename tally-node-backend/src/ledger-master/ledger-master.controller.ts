import { Controller, Get, Post, Req, Body, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { LedgerMasterService } from './ledger-master.service';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PermissionGuard } from 'src/guards/permission.guard';
import { ListLedgerDto } from './dto/list-ledger.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { CreateLedgerMasterDto } from './dto/create-ledger-master.dto';

@ApiBearerAuth('authorization')
@Controller('ledger-master')
@UseGuards(PermissionGuard)
export class LedgerMasterController {
  constructor(private readonly ledgerMasterService: LedgerMasterService) {}

  @Post('add')
  @RolePermission([{ module: ERoleModules.MASTER_DATA, operation: ERoleOperations.ENABLE }])
  async create(@Body() ledgerMasterDto: CreateLedgerMasterDto, @Req() req: ExtendedRequest) {
    try {
      await this.ledgerMasterService.create(ledgerMasterDto, req);
      return { message: responseMessage.addMessage('Ledger') };
    } catch (error) {
      throw error;
    }
  }

  @Get('findAllUnSync')
  @RolePermission([{ module: ERoleModules.MASTER_DATA, operation: ERoleOperations.ENABLE }])
  async findAllUnSync(@Query() listLedgerDto: ListLedgerDto) {
    try {
      const data = await this.ledgerMasterService.findAllUnSync(listLedgerDto);
      return { data, message: responseMessage.fetchMessage('UnSynced ledger') };
    } catch (error) {
      throw error;
    }
  }

  @Get(':id')
  @RolePermission([{ module: ERoleModules.MASTER_DATA, operation: ERoleOperations.ENABLE }])
  async findById(@Query('companyId') companyId: string, @Param('id') id: string) {
    return this.ledgerMasterService.findById(+companyId, +id);
  }

  @Delete(':id')
  @RolePermission([{ module: ERoleModules.MASTER_DATA, operation: ERoleOperations.ENABLE }])
  async remove(@Param('id') id: string) {
    try {
      await this.ledgerMasterService.removeLedger(+id);
      return { message: responseMessage.deleteMessage('Party Ledger') };
    } catch (error) {
      throw error;
    }
  }
}

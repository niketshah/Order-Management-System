import { Body, Controller, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { GiveLedgerMasterAccessDto } from './dto/give-ledger-master-access.dto';
import { LedgerMasterAccessService } from './ledger-master-access.service';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { LedgerMasterAccessLoginDto } from './dto/ledger-master-access-login.dto';

@ApiBearerAuth('authorization')
@Controller('ledger-master-access')
export class LedgerMasterAccessController {
  constructor(private readonly ledgerMasterAccessService: LedgerMasterAccessService) {}

  @Post('giveLedgerMasterAccess')
  async giveLedgerMasterAccess(@Query('companyId') companyId: string, @Body() giveLedgerMasterAccessDto: GiveLedgerMasterAccessDto, @Req() req: Request) {
    try {
      await this.ledgerMasterAccessService.giveLedgerMasterAccess(+companyId, giveLedgerMasterAccessDto, req);
      return { message: responseMessage.addMessage('Ledger Access') };
    } catch (error) {
      throw error;
    }
  }

  @Post('login')
  async login(@Body() ledgerMasterAccessLoginDto: LedgerMasterAccessLoginDto) {
    try {
      const data = await this.ledgerMasterAccessService.login(ledgerMasterAccessLoginDto);
      return { data, message: responseMessage.login('Ledger') };
    } catch (error) {
      throw error;
    }
  }
}

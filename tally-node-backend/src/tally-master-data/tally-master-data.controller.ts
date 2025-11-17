import { Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { TallyMasterDataService } from './tally-master-data.service';
import { Request } from 'express';

@ApiBearerAuth('authorization')
@Controller('tally-master-data')
export class TallyMasterDataController {
  constructor(private readonly tallyMasterDataService: TallyMasterDataService) {}

  @Get()
  async getTallyMasterData(@Query('companyId') companyId: string, @Req() req: Request) {
    const data = await this.tallyMasterDataService.getTallyMasterData(+companyId, req);
    return data;
  }

  @Post('migrateUnSyncMasterData')
  async migrateUnSyncMasterData(@Query('companyId') companyId: string, @Req() req: Request) {
    const data = await this.tallyMasterDataService.migrateUnSyncMasterData(+companyId);
    return data;
  }
}

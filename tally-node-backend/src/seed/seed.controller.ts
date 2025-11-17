import { Controller, Get, Put, Req } from '@nestjs/common';
import { SeedService } from './seed.service';
import { Request } from 'express';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('authorization')
@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Get()
  async seed(@Req() req: Request) {
    try {
      const data = await this.seedService.seed(req);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Put()
  async generateLookupMasterDataZip() {
    try {
      const data = await this.seedService.generateLookupMasterDataZip();
      return { data };
    } catch (error) {
      throw error;
    }
  }
}

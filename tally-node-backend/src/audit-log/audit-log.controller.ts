import { Controller, Get, Query, Req } from '@nestjs/common';
import { AuditHistoryDto } from './dto/audit-history.dto';
import { Request } from 'express';
import { AuditLogService } from './audit-log.service';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('authorization')
@Controller('audit-log')
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Get()
  async findAll(@Query() listCompanyDto: AuditHistoryDto, @Req() req: Request) {
    try {
      const { data, totalCount } = await this.auditLogService.findAllAuditHistory(listCompanyDto, req);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }
}

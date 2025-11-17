import { Body, Controller, Post, Query, Req } from '@nestjs/common';
import { AccomationOcrService } from './accomation-ocr.service';
import { OcrProcessManuallyDto } from './dto/ocr-process-manually.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';

@ApiBearerAuth('authorization')
@Controller('accomation-ocr')
export class AccomationOcrController {
  constructor(private readonly accomationOcrService: AccomationOcrService) {}

  @Post('jobWebhook')
  async jobWebhook(@Body() jobWebhookDto: any, @Req() req: Request) {
    try {
      await this.accomationOcrService.jobWebhook(jobWebhookDto, req);
      return;
    } catch (error) {
      throw error;
    }
  }

  @Post('processManually')
  async processManually(@Body() ocrProcessManuallyDto: OcrProcessManuallyDto, @Query('companyId') companyId: string, @Req() req: Request) {
    try {
      const data = await this.accomationOcrService.processManually(ocrProcessManuallyDto, +companyId, req);
      return data;
    } catch (error) {
      throw error;
    }
  }
}

import { Body, Controller, Get, Param, Post, Query, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { BankSplitEntryService } from './bank-split-entry.service';
import { CreateBankSplitEntryDto } from './dto/create-bank-split-entry.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileUtils } from 'src/common/utilities/file.utils';
import { FileConstants } from 'src/common/constants/file.constant';
import { FileInterceptor } from '@nestjs/platform-express';
import { CommonUtils } from 'src/common/utilities/common.utils';

@ApiBearerAuth('authorization')
@Controller('bank-split-entry')
export class BankSplitEntryController {
  constructor(private readonly bankSplitEntryService: BankSplitEntryService) {}

  @Post('upload')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', FileUtils.multerConfig([FileConstants.FILE_TYPE.EXCEL])))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Query('companyId') companyId: number, @Req() req: Request) {
    try {
      const data = await this.bankSplitEntryService.processExcelSplitEntry(file, companyId);
      CommonUtils.removeFile(file);
      return { data: data, message: responseMessage.uploadMessage('File') };
    } catch (error) {
      CommonUtils.removeFile(file);
      throw error;
    }
  }

  @Post(':bankTransactionId')
  async addSplitEntry(
    @Query('companyId') companyId: string,
    @Param('bankTransactionId') bankTransactionId: string,
    @Body() createBankSplitEntryDto: CreateBankSplitEntryDto,
    @Req() req: Request,
  ) {
    await this.bankSplitEntryService.addSplitEntry(+companyId, +bankTransactionId, createBankSplitEntryDto, req);
    return { message: responseMessage.addMessage('Split Entry') };
  }

  @Get(':bankTransactionId')
  async getSplitEntry(@Query('companyId') companyId: string, @Param('bankTransactionId') bankTransactionId: string) {
    const data = await this.bankSplitEntryService.getSplitEntry(+companyId, +bankTransactionId);
    return { data };
  }
}

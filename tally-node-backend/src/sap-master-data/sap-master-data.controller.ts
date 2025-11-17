import { Body, Controller, Delete, Get, Post, Put, Query, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { SapMasterDataService } from './sap-master-data.service';
import { ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileUtils } from 'src/common/utilities/file.utils';
import { FileConstants } from 'src/common/constants/file.constant';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { Request } from 'express';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { BulkUpdateSapMasterDataDto } from './dto/bulk-update-sap-master-data.dto';
import { GetAllSapMasterDataDto } from './dto/get-all-sap-master-data.dto';
import { UploadSapMasterDataDto } from './dto/upload-sap-master-data.dto';
import { DeleteSapMasterDataDto } from './dto/delete-sap-master-data.dto';

@ApiBearerAuth('authorization')
@Controller('sap-master-data')
export class SapMasterDataController {
  constructor(private readonly sapMasterDataService: SapMasterDataService) {}

  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', FileUtils.multerConfig([FileConstants.FILE_TYPE.EXCEL])))
  async upload(@UploadedFile() file: Express.Multer.File, @Body() uploadSapMasterDataDto: UploadSapMasterDataDto, @Req() req: Request) {
    try {
      await this.sapMasterDataService.upload(file, uploadSapMasterDataDto, req);

      CommonUtils.removeFile(file);
      return { message: responseMessage.addMessage('Sap Master Data') };
    } catch (error) {
      CommonUtils.removeFile(file);
      throw error;
    }
  }

  @Put('bulkUpdate')
  async updateBulk(@Query('companyId') companyId: string, @Body() bulkUpdateSapMasterDataDto: BulkUpdateSapMasterDataDto, @Req() req: Request) {
    try {
      await this.sapMasterDataService.updateBulk(+companyId, bulkUpdateSapMasterDataDto, req);
      return { message: responseMessage.updateMessage('Sap Master Data') };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  async getSapMasterData(@Query() getAllSapMasterDataDto: GetAllSapMasterDataDto, @Req() req: Request) {
    try {
      const data = await this.sapMasterDataService.getSapMasterData(getAllSapMasterDataDto);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @Delete()
  async delete(@Body() deleteSapMasterDataDto: DeleteSapMasterDataDto) {
    try {
      await this.sapMasterDataService.delete(deleteSapMasterDataDto);
      return { message: responseMessage.deleteMessage('Master Data') };
    } catch (error) {
      throw error;
    }
  }
}

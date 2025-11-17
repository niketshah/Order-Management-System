import { Body, Controller, Get, Post, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { CreateTallyXmlDto } from './dto/create-tally-xml.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { TallyXmlService } from './tally-xml.service';
import { EAdminModules, EAdminOperations } from 'src/common/utilities/db.utils';
import { ListXmlUploadHistoryDto } from './dto/list-xml-upload-history';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';
import { FileUtils } from 'src/common/utilities/file.utils';
import { FileConstants } from 'src/common/constants/file.constant';

@ApiBearerAuth('authorization')
@Controller('tally-xml')
export class TallyXmlController {
  constructor(private readonly tallyXmlService: TallyXmlService) {}

  @Post()
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.MANAGE_XML, operation: EAdminOperations.UPLOAD }])
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', FileUtils.multerConfig([FileConstants.FILE_TYPE.XML])))
  async create(@UploadedFile() file: Express.Multer.File, @Body() createTallyXmlDto: CreateTallyXmlDto) {
    try {
      const uploadedFile = await this.tallyXmlService.create(file, createTallyXmlDto);
      CommonUtils.removeFile(file);
      return { data: uploadedFile, message: responseMessage.uploadMessage('xml') };
    } catch (error) {
      CommonUtils.removeFile(file);
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.MANAGE_XML, operation: EAdminOperations.ENABLE }])
  @Get('xmlFileType')
  async getXmlFileType() {
    try {
      const fileType = await this.tallyXmlService.getXmlFileType();
      return { data: fileType };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.MANAGE_XML, operation: EAdminOperations.ENABLE }])
  @Get('xmlUploadHistory')
  async xmlUploadHistory(@Query() listXmlUploadHistoryDto: ListXmlUploadHistoryDto) {
    try {
      const { data, totalCount } = await this.tallyXmlService.xmlUploadHistory(listXmlUploadHistoryDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }
}

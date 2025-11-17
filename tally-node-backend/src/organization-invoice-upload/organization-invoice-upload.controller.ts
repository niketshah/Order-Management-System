import { Controller, Get, Post, Body, Param, Delete, UseGuards, UseInterceptors, UploadedFile, Req, Inject, Query, Put } from '@nestjs/common';
import { OrganizationInvoiceUploadService } from './organization-invoice-upload.service';
import { CreateOrganizationInvoiceUploadDto } from './dto/create-organization-invoice-upload.dto';
import { UpdateOrganizationInvoiceUploadDto } from './dto/update-organization-invoice-upload.dto';
import { ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { PermissionGuard } from 'src/guards/permission.guard';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileUtils } from 'src/common/utilities/file.utils';
import { FileConstants } from 'src/common/constants/file.constant';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { GetAllFilesDto } from './dto/get-all-files.dto';

@ApiBearerAuth('authorization')
@Controller('organization-invoice-upload')
@UseGuards(PermissionGuard)
export class OrganizationInvoiceUploadController {
  @Inject(OrganizationInvoiceUploadService)
  organizationInvoiceUploadService: OrganizationInvoiceUploadService;

  @Post('upload')
  @RolePermission([{ module: ERoleModules.DASHBOARD_INVOICE_UPLOAD, operation: ERoleOperations.UPLOAD }])
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', FileUtils.multerConfig([FileConstants.FILE_TYPE.IMAGE, FileConstants.FILE_TYPE.PDF])))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Body() createOrganizationInvoiceUploadDto: CreateOrganizationInvoiceUploadDto, @Req() req: ExtendedRequest) {
    try {
      await this.organizationInvoiceUploadService.handleFile(file, createOrganizationInvoiceUploadDto, req);
      CommonUtils.removeFile(file);
      return { message: responseMessage.uploadMessage('File') };
    } catch (error) {
      CommonUtils.removeFile(file);
      throw error;
    }
  }

  @Get()
  @RolePermission([{ module: ERoleModules.DASHBOARD_INVOICE_UPLOAD, operation: ERoleOperations.ENABLE }])
  async findAll(@Query() getAllFilesDto: GetAllFilesDto, @Req() req: ExtendedRequest) {
    try {
      const { data, totalCount } = await this.organizationInvoiceUploadService.findAll(getAllFilesDto, req);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Put(':id')
  @RolePermission([{ module: ERoleModules.DASHBOARD_INVOICE_UPLOAD, operation: ERoleOperations.EDIT }])
  async update(@Param('id') id: string, @Body() updateOrganizationInvoiceUploadDto: UpdateOrganizationInvoiceUploadDto, @Req() req: ExtendedRequest) {
    try {
      await this.organizationInvoiceUploadService.update(+id, updateOrganizationInvoiceUploadDto, req);
      return { message: responseMessage.uploadMessage('Invoice Upload') };
    } catch (error) {
      throw error;
    }
  }

  @Delete(':id')
  @RolePermission([{ module: ERoleModules.DASHBOARD_INVOICE_UPLOAD, operation: ERoleOperations.DELETE }])
  async remove(@Param('id') id: string, @Req() req: ExtendedRequest) {
    try {
      await this.organizationInvoiceUploadService.remove(+id, req);
      return { message: responseMessage.deleteMessage('Invoice Upload') };
    } catch (error) {
      throw error;
    }
  }
}

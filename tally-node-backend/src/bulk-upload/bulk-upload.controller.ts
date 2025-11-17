import { Controller, Get, Post, Body, UseInterceptors, UploadedFile, Req, Query, UseGuards } from '@nestjs/common';
import { BulkUploadService } from './bulk-upload.service';
import { CreateBulkUploadDto } from './dto/create-bulk-upload.dto';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { EBulkUploadModule, ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { PermissionGuard } from 'src/guards/permission.guard';
import { ListFileUploadDto } from './dto/list-file-upload.dto';
import { FileUtils } from 'src/common/utilities/file.utils';
import { FileConstants } from 'src/common/constants/file.constant';

@ApiBearerAuth('authorization')
@Controller('bulk-upload')
@UseGuards(PermissionGuard)
export class BulkUploadController {
  constructor(private readonly bulkUploadService: BulkUploadService) {}

  @Post()
  @RolePermission([
    { module: ERoleModules.EXPENSE_BULK_UPLOAD, operation: ERoleOperations.UPLOAD },
    { module: ERoleModules.SALES_BULK_UPLOAD, operation: ERoleOperations.UPLOAD },
    { module: ERoleModules.INVOICE_BULK_UPLOAD, operation: ERoleOperations.UPLOAD },
  ])
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', FileUtils.multerConfig([FileConstants.FILE_TYPE.EXCEL])))
  async create(@UploadedFile() file: Express.Multer.File, @Req() req: ExtendedRequest, @Query('companyId') companyId: number, @Body() createBulkUploadDto: CreateBulkUploadDto) {
    try {
      await this.bulkUploadService.create(file, req, companyId, createBulkUploadDto);
      CommonUtils.removeFile(file);
      return { message: responseMessage.uploadMessage('File') };
    } catch (error) {
      CommonUtils.removeFile(file);
      throw error;
    }
  }

  @Post('mappedHeader')
  @RolePermission([
    { module: ERoleModules.EXPENSE_BULK_UPLOAD, operation: ERoleOperations.UPLOAD },
    { module: ERoleModules.SALES_BULK_UPLOAD, operation: ERoleOperations.UPLOAD },
    { module: ERoleModules.INVOICE_BULK_UPLOAD, operation: ERoleOperations.UPLOAD },
  ])
  getMappedHeader(@Query('companyId') companyId: number, @Query('moduleType') module: EBulkUploadModule, @Body() headers: string[]) {
    return this.bulkUploadService.getMappedHeaders(companyId, module, headers);
  }

  @Get()
  @RolePermission([
    { module: ERoleModules.EXPENSE_BULK_UPLOAD, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.SALES_BULK_UPLOAD, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.INVOICE_BULK_UPLOAD, operation: ERoleOperations.ENABLE },
  ])
  findAll(@Query() listFileUploadDto: ListFileUploadDto) {
    return this.bulkUploadService.findAll(listFileUploadDto);
  }

  @Get('fileList')
  @RolePermission([
    { module: ERoleModules.EXPENSE_BULK_UPLOAD, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.SALES_BULK_UPLOAD, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.INVOICE_BULK_UPLOAD, operation: ERoleOperations.ENABLE },
  ])
  findAllList(@Query() listFileUploadDto: ListFileUploadDto) {
    return this.bulkUploadService.findAllList(listFileUploadDto);
  }
}

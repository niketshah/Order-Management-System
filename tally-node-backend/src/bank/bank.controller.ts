import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { PermissionGuard } from 'src/guards/permission.guard';
import { BankService } from './bank.service';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { CreateBankDto } from './dto/create-bank.dto';
import { UpdateBankDto } from './dto/update-bank.dto';
import { ListBankDto } from './dto/list-bank.dto';
import { UploadHistoryDto } from './dto/upload-history.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { UploadBankStatement } from './dto/upload-statement.dto';
import { FileUtils } from 'src/common/utilities/file.utils';
import { FileConstants } from 'src/common/constants/file.constant';
import { Request } from 'express';

@ApiBearerAuth('authorization')
@Controller('bank')
@UseGuards(PermissionGuard)
export class BankController {
  constructor(private readonly bankService: BankService) {}

  // Add Bank
  @Post()
  @RolePermission([{ module: ERoleModules.MANAGE_BANK, operation: ERoleOperations.ADD }])
  async createBank(@Body() createBankDto: CreateBankDto, @Req() req: Request) {
    try {
      const bank = await this.bankService.createBank(createBankDto, req);
      return { data: bank, message: responseMessage.addMessage('Bank') };
    } catch (error) {
      throw error;
    }
  }

  //  Get All Bank
  @Get()
  @RolePermission([{ module: ERoleModules.MANAGE_BANK, operation: ERoleOperations.ENABLE }])
  async findAllBank(@Query() listBankDto: ListBankDto) {
    try {
      const { data, totalCount } = await this.bankService.findAllBank(listBankDto);

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  //  Update Bank
  @Put(':id')
  @RolePermission([{ module: ERoleModules.MANAGE_BANK, operation: ERoleOperations.EDIT }])
  async updateBank(@Param('id') id: string, @Body() updateBankDto: UpdateBankDto, @Req() req: Request) {
    try {
      const data = await this.bankService.updateBank(+id, updateBankDto, req);
      return { data, message: responseMessage.updateMessage('Bank') };
    } catch (error) {
      throw error;
    }
  }

  // Delete Bank
  @Delete(':id')
  @RolePermission([{ module: ERoleModules.MANAGE_BANK, operation: ERoleOperations.DELETE }])
  async deleteBank(@Param('id') id: string) {
    try {
      await this.bankService.deleteBank(+id);
      return { message: responseMessage.deleteMessage('Bank') };
    } catch (error) {
      throw error;
    }
  }

  // Upload History

  @Post('uploadHistory')
  @RolePermission([
    { module: ERoleModules.MANAGE_BANK, operation: ERoleOperations.UPLOAD },
    { module: ERoleModules.MANAGE_BANK, operation: ERoleOperations.ENABLE },
  ])
  async findAllBankUpload(@Body() uploadHistoryDto: UploadHistoryDto, @Req() req: Request) {
    try {
      const { data, totalCount } = await this.bankService.findAllBankUpload(uploadHistoryDto, req);

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  // Upload Bank Statement
  @Post('upload')
  @RolePermission([{ module: ERoleModules.MANAGE_BANK, operation: ERoleOperations.ADD }])
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', FileUtils.multerConfig([FileConstants.FILE_TYPE.EXCEL, FileConstants.FILE_TYPE.PDF])))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Body() uploadBankStatement: UploadBankStatement, @Req() req: Request) {
    try {
      await this.bankService.handleFile(file, uploadBankStatement, req);
      CommonUtils.removeFile(file);
      return { message: responseMessage.uploadMessage('File') };
    } catch (error) {
      CommonUtils.removeFile(file);
      throw error;
    }
  }

  @Delete('uploadHistory/:id')
  @RolePermission([{ module: ERoleModules.MANAGE_BANK, operation: ERoleOperations.DELETE_STATEMENT }])
  async deleteBankUpload(@Param('id') id: number) {
    try {
      await this.bankService.deleteBankUpload(id);
      return { message: responseMessage.deleteMessage('Statement') };
    } catch (error) {
      throw error;
    }
  }
}

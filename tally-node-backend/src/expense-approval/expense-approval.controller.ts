import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { CreateOcrFileUploadDTO } from 'src/accomation-ocr/dto/create-ocr-file-upload.dto';
import { FileConstants } from 'src/common/constants/file.constant';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { FileUtils } from 'src/common/utilities/file.utils';
import { PermissionGuard } from 'src/guards/permission.guard';
import { ExpenseApprovalService } from './expense-approval.service';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CreateExpenseApprovalDto } from './dto/create-expense-approval.dto';
import { GetAllExpenseApprovalDto } from './dto/get-all-expense-approval.dto';
import { Request } from 'express';
import { UpdateExpenseApprovalStatusDto } from './dto/update-expense-approval-status.dto';
import { DeleteExpenseApprovalDto } from './dto/delete-expense-approval.dto';
import { UpdateExpenseApprovalDto } from './dto/update-expense-approval.dto';

@ApiBearerAuth('authorization')
@Controller('expense-approval')
@UseGuards(PermissionGuard)
export class ExpenseApprovalController {
  constructor(private readonly expenseApprovalService: ExpenseApprovalService) {}

  @Post('upload')
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: ERoleOperations.ADD }])
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', FileUtils.multerConfig([FileConstants.FILE_TYPE.IMAGE, FileConstants.FILE_TYPE.PDF])))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Body() createOcrFileUploadDTO: CreateOcrFileUploadDTO, @Req() req: Request, @Query('companyId') companyId: number) {
    try {
      await this.expenseApprovalService.handleFile(file, companyId, createOcrFileUploadDTO, req);
      CommonUtils.removeFile(file);
      return { message: responseMessage.uploadMessage('File') };
    } catch (error) {
      CommonUtils.removeFile(file);
      throw error;
    }
  }

  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', FileUtils.multerConfig([FileConstants.FILE_TYPE.IMAGE, FileConstants.FILE_TYPE.PDF])))
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: ERoleOperations.ADD }])
  async create(@Query('companyId') companyId: string, @UploadedFile() file: Express.Multer.File, @Body() createExpenseApprovalDto: CreateExpenseApprovalDto, @Req() req: Request) {
    try {
      const expense = await this.expenseApprovalService.create(+companyId, file, createExpenseApprovalDto, req);
      return { data: expense, message: responseMessage.addMessage('Expense Approval') };
    } catch (error) {
      throw error;
    }
  }

  @Put(':id')
  @RolePermission([
    { module: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: ERoleOperations.APPROVE },
    { module: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: ERoleOperations.EDIT },
  ])
  async update(@Param('id') id: string, @Query('companyId') companyId: string, @Body() updateExpenseApprovalDto: UpdateExpenseApprovalDto, @Req() req: Request) {
    try {
      const data = await this.expenseApprovalService.update(+companyId, +id, updateExpenseApprovalDto, req);
      return { data, message: responseMessage.updateMessage('Expense Approval') };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: ERoleOperations.ENABLE }])
  async findAll(@Query() getAllExpenseApprovalDto: GetAllExpenseApprovalDto, @Req() req: Request) {
    try {
      const { data, totalCount } = await this.expenseApprovalService.findAllExpenseApproval(getAllExpenseApprovalDto, req);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Put('statusChange/:id')
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: ERoleOperations.APPROVE }])
  async updateStatus(@Param('id') id: string, @Body() updateExpenseApprovalStatusDto: UpdateExpenseApprovalStatusDto, @Req() req: Request) {
    try {
      const data = await this.expenseApprovalService.updateStatus(+id, updateExpenseApprovalStatusDto, req);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @Delete()
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: ERoleOperations.DELETE }])
  async delete(@Body() deleteExpenseApprovalDto: DeleteExpenseApprovalDto) {
    try {
      await this.expenseApprovalService.delete(deleteExpenseApprovalDto);
      return { message: responseMessage.deleteMessage('Expense Approval') };
    } catch (error) {
      throw error;
    }
  }

  @Get('reUploadInvoice/:expenseApprovalId')
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: ERoleOperations.ADD }])
  async reUploadInvoice(@Query('companyId') companyId: string, @Param('expenseApprovalId') id: string, @Req() req: Request) {
    try {
      await this.expenseApprovalService.reUploadInvoice(+companyId, +id, req);
      return { message: responseMessage.reUploadSuccessfully('Expense Approval') };
    } catch (error) {
      throw error;
    }
  }

  @Get(':expenseApprovalId')
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: ERoleOperations.ENABLE }])
  async findById(@Query('companyId') companyId: string, @Param('expenseApprovalId') id: string, @Req() req: Request) {
    try {
      const data = await this.expenseApprovalService.findById(+companyId, +id, req);
      return { data };
    } catch (error) {
      throw error;
    }
  }
}

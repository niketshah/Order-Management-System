import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ExpenseService } from './expense.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { GetAllExpenseDto } from './dto/get-all-expense.dto';
import { Request } from 'express';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { PermissionGuard } from 'src/guards/permission.guard';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations, EStatus } from 'src/common/utilities/db.utils';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateOcrFileUploadDTO } from '../accomation-ocr/dto/create-ocr-file-upload.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { DeleteExpenseDto } from './dto/delete-expense..dto';
import { UpdateExpenseStatusDto } from './dto/update-expense-status.dto';
import { ActiveInactiveExpenseStatusDto } from './dto/active-inactive-expense.dto';
import { GetAllBulkExpenseDto } from './dto/get-all-bulk-expense.dto';
import { UpdateBulkExpenseDto, UpdateExpenseDetailsDto } from './dto/update-bulk-expense.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { UpdateManyExpenseDto } from './dto/update-many-expenses.dto';
import { FileUtils } from 'src/common/utilities/file.utils';
import { FileConstants } from 'src/common/constants/file.constant';
import { SetDefaultAndMapManyExpenseDto } from './dto/set-default-and-map-many-expenses.dto';

@ApiBearerAuth('authorization')
@Controller('expense')
@UseGuards(PermissionGuard)
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Post('upload')
  @RolePermission([{ module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.ADD }])
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', FileUtils.multerConfig([FileConstants.FILE_TYPE.IMAGE, FileConstants.FILE_TYPE.PDF])))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Body() createOcrFileUploadDTO: CreateOcrFileUploadDTO, @Req() req: Request, @Query('companyId') companyId: number) {
    try {
      await this.expenseService.handleFile(file, companyId, createOcrFileUploadDTO, req);
      CommonUtils.removeFile(file);
      return { message: responseMessage.uploadMessage('File') };
    } catch (error) {
      CommonUtils.removeFile(file);
      throw error;
    }
  }

  @Get()
  @RolePermission([
    { module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.EXPENSE_REVIEW, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.EXPENSE_ARCHIVE, operation: ERoleOperations.ENABLE },
  ])
  async findAll(@Query() getAllExpenseDto: GetAllExpenseDto) {
    try {
      const { data, totalCount } = await this.expenseService.findAllExpense(getAllExpenseDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Get('bulk')
  @RolePermission([
    { module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.EXPENSE_REVIEW, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.EXPENSE_ARCHIVE, operation: ERoleOperations.ENABLE },
  ])
  async findAllBulkExpense(@Query() getAllExpenseDto: GetAllBulkExpenseDto) {
    try {
      const { data, totalCount } = await this.expenseService.findAllBulkExpense(getAllExpenseDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Post()
  @RolePermission([{ module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.ADD }])
  async create(@Query('companyId') companyId: string, @Body() CreateExpenseDto: CreateExpenseDto, @Req() req: Request) {
    try {
      const expense = await this.expenseService.create(+companyId, CreateExpenseDto, req);
      return { data: expense, message: responseMessage.addMessage('Purchase/Expense') };
    } catch (error) {
      throw error;
    }
  }

  @Delete()
  @RolePermission([
    { module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.DELETE },
    { module: ERoleModules.EXPENSE_REVIEW, operation: ERoleOperations.DELETE },
    { module: ERoleModules.EXPENSE_ARCHIVE, operation: ERoleOperations.DELETE },
  ])
  async delete(@Body() deleteExpenseDto: DeleteExpenseDto, @Req() req: Request) {
    try {
      await this.expenseService.delete(deleteExpenseDto, req);
      return { message: responseMessage.deleteMessage('Purchase/Expense') };
    } catch (error) {
      throw error;
    }
  }

  @Put('activeInactive/:id')
  @RolePermission([{ module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.EDIT }])
  async activeInactive(@Param('id') id: string, @Body() activeInactiveExpenseStatusDto: ActiveInactiveExpenseStatusDto, @Req() req: Request) {
    try {
      await this.expenseService.activeInactive(+id, activeInactiveExpenseStatusDto, req);
      return {
        message:
          activeInactiveExpenseStatusDto.status == EStatus.ACTIVE ? responseMessage.activeMessage('Purchase/Expense') : responseMessage.deactivateMessage('Purchase/Expense'),
      };
    } catch (error) {
      throw error;
    }
  }

  @Put('statusChange')
  @RolePermission([
    { module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.PUSH_TO_REVIEW },
    { module: ERoleModules.EXPENSE_REVIEW, operation: ERoleOperations.PUSH_BACK_TO_INBOX },
  ])
  async updateStatus(@Body() updateExpenseStatusDto: UpdateExpenseStatusDto, @Req() req: Request) {
    try {
      await this.expenseService.updateStatus(updateExpenseStatusDto, req);
      return { message: responseMessage.updateMessage('Purchase/Expense Status') };
    } catch (error) {
      throw error;
    }
  }

  @Get('reUploadInvoice/:expenseId')
  @RolePermission([
    { module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.EDIT },
    { module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.UPLOAD },
    { module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.ADD },
  ])
  async reUploadInvoice(@Query('companyId') companyId: string, @Param('expenseId') id: string, @Req() req: Request) {
    try {
      await this.expenseService.reUploadInvoice(+companyId, +id, req);
      return { message: responseMessage.reUploadSuccessfully('Purchase/Expense') };
    } catch (error) {
      throw error;
    }
  }
  @Get(':expenseId')
  @RolePermission([{ module: ERoleModules.EXPENSE, operation: ERoleOperations.ENABLE }])
  async findById(@Query('companyId') companyId: string, @Param('expenseId') id: string, @Req() req: Request) {
    try {
      const data = await this.expenseService.findById(+companyId, +id, req);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Put('bulk/item/:id')
  @RolePermission([{ module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.EDIT }])
  async updateBulkItem(@Param('id') id: number, @Body() UpdateExpenseDto: UpdateExpenseDetailsDto) {
    try {
      const lead = await this.expenseService.updateBulkItem(id, UpdateExpenseDto);
      return { data: lead, message: responseMessage.updateMessage('Purchase/Expense') };
    } catch (error) {
      throw error;
    }
  }

  @Put('bulk/update-many')
  @RolePermission([{ module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.EDIT }])
  async updateManyBulkItem(@Body() updateManyExpenseDto: UpdateManyExpenseDto) {
    try {
      const lead = await this.expenseService.updateManyBulkItem(updateManyExpenseDto);
      return { data: lead, message: responseMessage.updateMessage('Expenses') };
    } catch (error) {
      throw error;
    }
  }

  @Put('bulk/default')
  @RolePermission([{ module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.EDIT }])
  async setDefaultWithStatusAndMap(@Body() updateManyExpenseDto: SetDefaultAndMapManyExpenseDto, @Req() req: ExtendedRequest) {
    try {
      const lead = await this.expenseService.setDefaultWithStatusAndMap(updateManyExpenseDto, req);
      return { data: lead, message: responseMessage.updateMessage('Expenses') };
    } catch (error) {
      throw error;
    }
  }

  @Put('bulk/:id')
  @RolePermission([{ module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.EDIT }])
  async updateBulk(@Query('companyId') companyId: string, @Param('id') id: number, @Body() UpdateExpenseDto: UpdateBulkExpenseDto, @Req() req: Request) {
    try {
      const lead = await this.expenseService.updateBulk(+companyId, id, UpdateExpenseDto, req);
      return { data: lead, message: responseMessage.updateMessage('Purchase/Expense') };
    } catch (error) {
      throw error;
    }
  }

  @Put(':id')
  @RolePermission([
    { module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.EDIT },
    { module: ERoleModules.EXPENSE_INBOX, operation: ERoleOperations.PUSH_TO_REVIEW },
    { module: ERoleModules.EXPENSE_REVIEW, operation: ERoleOperations.PUSH_BACK_TO_INBOX },
  ])
  async update(@Query('companyId') companyId: string, @Param('id') id: number, @Body() UpdateExpenseDto: UpdateExpenseDto, @Req() req: Request) {
    try {
      const lead = await this.expenseService.update(+companyId, id, UpdateExpenseDto, req);
      return { data: lead, message: responseMessage.updateMessage('Purchase/Expense') };
    } catch (error) {
      throw error;
    }
  }
}

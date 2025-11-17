import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PermissionGuard } from 'src/guards/permission.guard';
import { ExpenseCategoryService } from './expense-category.service';
import { CreateExpenseCategoryDto } from './dto/create-expense-category.dto';
import { Request } from 'express';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { UpdateExpenseCategoryDto } from './dto/update-expense-category.dto';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations, EStatus } from 'src/common/utilities/db.utils';
import { GetAllExpenseCategoryDto } from './dto/get-all-expense-category.dto';
import { UpdateExpenseCategoryStatusDto } from './dto/update-expense-category-status.dto';

@ApiBearerAuth('authorization')
@Controller('expense-category')
export class ExpenseCategoryController {
  constructor(private readonly expenseCategoryService: ExpenseCategoryService) {}

  @Post()
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_MANAGE_CATEGORY, operation: ERoleOperations.ADD }])
  async create(@Body() createExpenseCategoryDto: CreateExpenseCategoryDto, @Req() req: Request) {
    const data = await this.expenseCategoryService.create(createExpenseCategoryDto, req);
    return { data, message: responseMessage.addMessage('Expense Category') };
  }

  @Get()
  async findAll(@Query() getAllExpenseCategoryDto: GetAllExpenseCategoryDto) {
    const data = await this.expenseCategoryService.findAll(getAllExpenseCategoryDto);
    return data;
  }

  @Get(':id')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_MANAGE_CATEGORY, operation: ERoleOperations.EDIT }])
  async findOne(@Param('id') id: number, @Query('companyId') companyId: number) {
    const data = await this.expenseCategoryService.findOne(id, companyId);
    return { data, message: responseMessage.fetchMessage('Expense Category') };
  }

  @Put(':id')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_MANAGE_CATEGORY, operation: ERoleOperations.EDIT }])
  async update(@Param('id') id: number, @Query('companyId') companyId: number, @Body() updateExpenseCategoryDto: UpdateExpenseCategoryDto, @Req() req: Request) {
    await this.expenseCategoryService.update(id, companyId, updateExpenseCategoryDto, req);
    return { message: responseMessage.updateMessage('Expense Category') };
  }

  @Put(':id/status')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_MANAGE_CATEGORY, operation: ERoleOperations.EDIT }])
  async changeStatus(@Param('id') id: number, @Query('companyId') companyId: number, @Body() updateExpenseCategoryStatusDto: UpdateExpenseCategoryStatusDto, @Req() req: Request) {
    await this.expenseCategoryService.changeStatus(id, companyId, updateExpenseCategoryStatusDto, req);
    return {
      message: updateExpenseCategoryStatusDto.status === EStatus.ACTIVE ? responseMessage.activeMessage('Expense Category') : responseMessage.deactivateMessage('Expense Category'),
    };
  }
}

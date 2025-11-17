import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ExpenseRuleService } from './expense-rule.service';
import { PermissionGuard } from 'src/guards/permission.guard';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CreateExpenseRuleDto } from './dto/create-expense-rule.dto';
import { Request } from 'express';
import { UpdateExpenseRuleDto } from './dto/update-expense-rule.dto';
import { GetAllExpenseRuleDto } from './dto/get-all-expense-rule.dto';

@ApiBearerAuth('authorization')
@Controller('expense-rule')
@UseGuards(PermissionGuard)
export class ExpenseRuleController {
  constructor(private readonly expenseRuleService: ExpenseRuleService) {}

  @Post()
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_MANAGE_RULE, operation: ERoleOperations.ADD }])
  async create(@Body() createExpenseRuleDto: CreateExpenseRuleDto, @Req() req: Request) {
    const data = await this.expenseRuleService.create(createExpenseRuleDto, req);
    return { data, message: responseMessage.addMessage('Expense Rule') };
  }

  @Get()
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_MANAGE_RULE, operation: ERoleOperations.ENABLE }])
  async findAll(@Query() getAllExpenseRuleDto: GetAllExpenseRuleDto) {
    const data = await this.expenseRuleService.findAll(getAllExpenseRuleDto);
    return data;
  }

  @Get(':id')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_MANAGE_RULE, operation: ERoleOperations.EDIT }])
  async findOne(@Param('id') id: number, @Query('companyId') companyId: number) {
    const data = await this.expenseRuleService.findOne(id, companyId);
    return { data, message: responseMessage.fetchMessage('Expense Rule') };
  }

  @Put(':id')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_MANAGE_RULE, operation: ERoleOperations.EDIT }])
  async update(@Param('id') id: number, @Query('companyId') companyId: number, @Body() updateExpenseRuleDto: UpdateExpenseRuleDto, @Req() req: Request) {
    await this.expenseRuleService.update(id, companyId, updateExpenseRuleDto, req);
    return { message: responseMessage.updateMessage('Expense Rule') };
  }

  @Delete(':id')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_MANAGE_RULE, operation: ERoleOperations.DELETE }])
  async remove(@Param('id') id: number, @Query('companyId') companyId: number) {
    await this.expenseRuleService.remove(id, companyId);
    return { message: responseMessage.deleteMessage('Expense Rule') };
  }
}

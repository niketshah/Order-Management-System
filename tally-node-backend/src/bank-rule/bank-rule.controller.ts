import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { BankRuleService } from './bank-rule.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PermissionGuard } from 'src/guards/permission.guard';
import { CreateRuleDto } from 'src/bank-rule/dto/create-rule.dto';
import { ListRuleDto } from 'src/bank-rule/dto/list-rule.dto';
import { UpdateRuleDto } from 'src/bank-rule/dto/update-rule.dto';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';

@ApiBearerAuth('authorization')
@Controller('bank-rule')
@UseGuards(PermissionGuard)
export class BankRuleController {
  constructor(private readonly bankRuleService: BankRuleService) {}

  //  Add Rule
  @Post()
  @RolePermission([{ module: ERoleModules.MANAGE_RULE, operation: ERoleOperations.ADD }])
  async createRule(@Body() createRuleDto: CreateRuleDto, @Req() req: Request) {
    try {
      const rule = await this.bankRuleService.createRule(createRuleDto, req);
      return { data: rule, message: responseMessage.addMessage('Rule') };
    } catch (error) {
      throw error;
    }
  }

  // Get Rule
  @Get()
  @RolePermission([{ module: ERoleModules.MANAGE_RULE, operation: ERoleOperations.ENABLE }])
  async findAllRule(@Query() listRuleDto: ListRuleDto) {
    try {
      const { data, totalCount } = await this.bankRuleService.findAllRule(listRuleDto);

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  //  Update Rule
  @Put(':id')
  @RolePermission([{ module: ERoleModules.MANAGE_RULE, operation: ERoleOperations.EDIT }])
  async updateRule(@Param('id') id: string, @Body() updateRuleDto: UpdateRuleDto, @Req() req: Request) {
    try {
      const data = await this.bankRuleService.updateRule(+id, updateRuleDto, req);
      return { data, message: responseMessage.updateMessage('Rule') };
    } catch (error) {
      throw error;
    }
  }

  // Delete Rule
  @Delete(':id')
  @RolePermission([{ module: ERoleModules.MANAGE_RULE, operation: ERoleOperations.DELETE }])
  async deleteRule(@Param('id') id: string) {
    try {
      await this.bankRuleService.deleteRule(+id);
      return { message: responseMessage.deleteMessage('Rule') };
    } catch (error) {
      throw error;
    }
  }
}

import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req, Query, Put } from '@nestjs/common';
import { AgentCodeService } from './agent-code.service';
import { CreateAgentCodeDto } from './dto/create-agent-code.dto';
import { UpdateAgentCodeDto } from './dto/update-agent-code.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { EAdminModules, EAdminOperations } from 'src/common/utilities/db.utils';
import { ListAgentCodeDto } from './dto/list-agent-code.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { AssignAgentCodeToOrganizationDto } from './dto/assign-code-organization.dto';
import { AssignAgentCodeToUsersDto } from './dto/assign-code-users.dto';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';

@ApiBearerAuth('authorization')
@Controller('agent-code')
export class AgentCodeController {
  constructor(private readonly agentCodeService: AgentCodeService) {}

  @Post()
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.AGENT_CODE, operation: EAdminOperations.ADD }])
  async create(@Body() createAgentCodeDto: CreateAgentCodeDto, @Req() req: ExtendedRequest) {
    try {
      await this.agentCodeService.create(createAgentCodeDto, req);
      return { message: responseMessage.addMessage('Admin User') };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.AGENT_CODE, operation: EAdminOperations.ENABLE }])
  findAll(@Query() listAgentCodeDto: ListAgentCodeDto, @Req() req: ExtendedRequest) {
    return this.agentCodeService.findAll(listAgentCodeDto, req);
  }

  @Get('list')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.AGENT_CODE, operation: EAdminOperations.ENABLE }])
  getAll(@Req() req: ExtendedRequest) {
    return this.agentCodeService.getAll(req);
  }

  @Get('validate')
  validateCode(@Query('code') agentCode: string) {
    return this.agentCodeService.validate(agentCode);
  }

  @Put('assignCodeToOrganization')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.EDIT }])
  async assignCodeToOrganization(@Body() body: AssignAgentCodeToOrganizationDto, @Req() req: ExtendedRequest) {
    try {
      await this.agentCodeService.assignCodeToOrganization(body, req);
      return { message: responseMessage.updateMessage('Organization code') };
    } catch (error) {
      throw error;
    }
  }

  @Put('assignCodeToUsers')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_USERS, operation: EAdminOperations.EDIT }])
  async assignCodeToUsers(@Body() body: AssignAgentCodeToUsersDto, @Req() req: ExtendedRequest) {
    try {
      await this.agentCodeService.assignCodeToUsers(body, req);
      return { message: responseMessage.updateMessage('User code') };
    } catch (error) {
      throw error;
    }
  }

  @Get(':id')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.AGENT_CODE, operation: EAdminOperations.ENABLE }])
  findOne(@Param('id') id: string) {
    return this.agentCodeService.findOne(+id);
  }

  @Put(':id')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.AGENT_CODE, operation: EAdminOperations.EDIT }])
  update(@Param('id') id: string, @Body() updateAgentCodeDto: UpdateAgentCodeDto, @Req() req: ExtendedRequest) {
    return this.agentCodeService.update(+id, updateAgentCodeDto, req);
  }

  @Delete(':id')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.AGENT_CODE, operation: EAdminOperations.DELETE }])
  async remove(@Param('id') id: string) {
    try {
      await this.agentCodeService.remove(+id);
      return { message: responseMessage.deleteMessage('Agent Code') };
    } catch (error) {
      throw error;
    }
  }
}

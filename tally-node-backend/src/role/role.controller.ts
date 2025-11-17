import { Body, Controller, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { PermissionGuard } from 'src/guards/permission.guard';
import { RoleService } from './role.service';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { EAdminModules, EAdminOperations, ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { Request } from 'express';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AssignRoleDto } from './dto/assign-role.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ListRoleDto } from './dto/list-role.dto';
import { ListUserPermissionDto } from './dto/list-user-permission.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { OrGuard } from 'src/guards/or.guard';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';

@Controller('role')
@ApiBearerAuth('authorization')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post('assignRole')
  @UseGuards(OrGuard(PermissionGuard, AdminPermissionGuard))
  @RolePermission([{ module: ERoleModules.MANAGE_USER_PERMISSION, operation: ERoleOperations.EDIT }])
  async assignRole(@Body() assignRoleDto: AssignRoleDto, @Req() req: Request) {
    try {
      const role = await this.roleService.assignRole(assignRoleDto, req);
      return { data: role, message: responseMessage.updateMessage('Role') };
    } catch (error) {
      throw error;
    }
  }

  @Get('getUserPermissionList')
  @UseGuards(OrGuard(PermissionGuard, AdminPermissionGuard))
  @RolePermission([{ module: ERoleModules.MANAGE_USER_PERMISSION, operation: ERoleOperations.ENABLE }])
  async getUserPermissionList(@Query() listUserPermissionDto: ListUserPermissionDto, @Req() req: Request) {
    try {
      const { data, totalCount } = await this.roleService.getUserPermissionList(listUserPermissionDto, req);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @UseGuards(OrGuard(PermissionGuard, AdminPermissionGuard))
  @RolePermission([{ module: ERoleModules.MANAGE_ROLES, operation: ERoleOperations.ENABLE }])
  @AdminRolePermission([{ module: EAdminModules.ROLES, operation: EAdminOperations.ENABLE }])
  async getRoleList(@Query() listRoleDto: ListRoleDto, @Req() req: Request) {
    try {
      const { data, totalCount } = await this.roleService.getRoleList(listRoleDto, req);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Post()
  @UseGuards(OrGuard(PermissionGuard, AdminPermissionGuard))
  @RolePermission([{ module: ERoleModules.MANAGE_ROLES, operation: ERoleOperations.ADD }])
  @AdminRolePermission([{ module: EAdminModules.ROLES, operation: EAdminOperations.ADD }])
  async createRole(@Body() createRoleDto: CreateRoleDto, @Req() req: Request) {
    try {
      await this.roleService.createRole(createRoleDto, req);
      return { message: responseMessage.addMessage('Role') };
    } catch (error) {
      throw error;
    }
  }

  @Put(':id')
  @UseGuards(OrGuard(PermissionGuard, AdminPermissionGuard))
  @RolePermission([{ module: ERoleModules.MANAGE_ROLES, operation: ERoleOperations.EDIT }])
  @AdminRolePermission([{ module: EAdminModules.ROLES, operation: EAdminOperations.EDIT }])
  async updateRole(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto, @Req() req: Request) {
    try {
      await this.roleService.updateRole(+id, updateRoleDto, req);
      return { message: responseMessage.updateMessage('Role') };
    } catch (error) {
      throw error;
    }
  }

  @Get(':id')
  @UseGuards(OrGuard(PermissionGuard, AdminPermissionGuard))
  @AdminRolePermission([{ module: EAdminModules.ROLES, operation: EAdminOperations.ENABLE }])
  @RolePermission([{ module: ERoleModules.MANAGE_ROLES, operation: ERoleOperations.EDIT }])
  async getRoleInfo(@Param('id') id: string) {
    try {
      const role = await this.roleService.getRoleInfo(+id);
      return { data: role, message: responseMessage.fetchMessage('Role') };
    } catch (error) {
      throw error;
    }
  }
}

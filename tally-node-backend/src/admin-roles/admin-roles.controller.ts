import { Controller, Get, Post, Body, Param, Delete, Inject, Req, UseGuards, Query, Put } from '@nestjs/common';
import { AdminRolesService } from './admin-roles.service';
import { CreateAdminRoleDto } from './dto/create-admin-role.dto';
import { UpdateAdminRoleDto } from './dto/update-admin-role.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { EAdminModules, EAdminOperations } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ListAdminRoleDto } from './dto/list-admin-role.dto';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';

@ApiBearerAuth('authorization')
@Controller('admin-roles')
export class AdminRolesController {
  @Inject(AdminRolesService)
  private readonly adminRolesService: AdminRolesService;

  @Post()
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_ROLES, operation: EAdminOperations.ADD }])
  async create(@Body() createAdminRoleDto: CreateAdminRoleDto, @Req() req: ExtendedRequest) {
    try {
      await this.adminRolesService.create(createAdminRoleDto, req);
      return { message: responseMessage.addMessage('Admin Role') };
    } catch (error) {
      throw error;
    }
  }

  @Get('permissions')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([
    { module: EAdminModules.ADMIN_ROLES, operation: EAdminOperations.EDIT },
    { module: EAdminModules.ADMIN_ROLES, operation: EAdminOperations.ADD },
  ])
  findAllPermission(@Req() req: ExtendedRequest) {
    return this.adminRolesService.findAllPermission(req);
  }

  @Get()
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_ROLES, operation: EAdminOperations.ENABLE }])
  findAll(@Query() listAdminRoleDto: ListAdminRoleDto, @Req() req: ExtendedRequest) {
    return this.adminRolesService.findAll(listAdminRoleDto, req);
  }

  @Get('/list')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_ROLES, operation: EAdminOperations.ENABLE }])
  getRolesForCreateAdminUser(@Req() req: ExtendedRequest) {
    return this.adminRolesService.getRolesForCreateAdminUser(req);
  }

  @Get(':id')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_ROLES, operation: EAdminOperations.ENABLE }])
  findOne(@Param('id') id: string) {
    return this.adminRolesService.findOne(+id);
  }

  @Put(':id')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_ROLES, operation: EAdminOperations.EDIT }])
  async update(@Param('id') id: string, @Body() updateAdminRoleDto: UpdateAdminRoleDto, @Req() req: ExtendedRequest) {
    try {
      await this.adminRolesService.update(+id, updateAdminRoleDto, req);
      return { message: responseMessage.updateMessage('Admin Role') };
    } catch (error) {
      throw error;
    }
  }

  @Delete(':id')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_ROLES, operation: EAdminOperations.DELETE }])
  async remove(@Param('id') id: string) {
    try {
      await this.adminRolesService.remove(+id);
      return { message: responseMessage.deleteMessage('Admin Role') };
    } catch (error) {
      throw error;
    }
  }
}

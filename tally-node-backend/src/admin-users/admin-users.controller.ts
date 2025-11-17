import { Controller, Get, Post, Body, Param, Delete, UseGuards, Query, Req, Put } from '@nestjs/common';
import { AdminUsersService } from './admin-users.service';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto';
import { EAdminModules, EAdminOperations } from 'src/common/utilities/db.utils';
import { ListAdminUserDto } from './dto/list-admin-user.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';

@Controller('admin-users')
export class AdminUsersController {
  constructor(private readonly adminUsersService: AdminUsersService) {}

  @Post('addAdminUser')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_USERS, operation: EAdminOperations.ADD }])
  async addAdminUser(@Body() addUserDto: CreateAdminUserDto, @Req() req: ExtendedRequest) {
    try {
      await this.adminUsersService.addAdminUser(addUserDto, req);
      return { message: responseMessage.addMessage('Admin User') };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_USERS, operation: EAdminOperations.ENABLE }])
  findAll(@Query() listAdminUserDto: ListAdminUserDto, @Req() req: ExtendedRequest) {
    return this.adminUsersService.findAll(listAdminUserDto, req);
  }

  @Get('/list')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_USERS, operation: EAdminOperations.ENABLE }])
  getList(@Req() req: ExtendedRequest) {
    return this.adminUsersService.getList(req);
  }

  @Get('/getAdminUserTypes')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([
    { module: EAdminModules.ADMIN_USERS, operation: EAdminOperations.EDIT },
    { module: EAdminModules.ADMIN_USERS, operation: EAdminOperations.ADD },
  ])
  findAllUserTypes(@Req() req: ExtendedRequest) {
    return this.adminUsersService.findAllUserTypes(req);
  }

  @Get(':id')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_USERS, operation: EAdminOperations.ENABLE }])
  findOne(@Param('id') id: string) {
    return this.adminUsersService.findOne(+id);
  }

  @Put(':id')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_USERS, operation: EAdminOperations.EDIT }])
  async update(@Param('id') id: string, @Body() updateAdminUserDto: UpdateAdminUserDto, @Req() req: ExtendedRequest) {
    try {
      await this.adminUsersService.update(+id, updateAdminUserDto, req);
      return { message: responseMessage.updateMessage('Admin User') };
    } catch (error) {
      throw error;
    }
  }

  @Delete(':id')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ADMIN_USERS, operation: EAdminOperations.DELETE }])
  async remove(@Param('id') id: string) {
    try {
      await this.adminUsersService.remove(+id);
      return { message: responseMessage.deleteMessage('Admin User') };
    } catch (error) {
      throw error;
    }
  }
}

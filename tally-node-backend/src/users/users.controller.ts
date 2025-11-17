import { Body, Controller, Delete, Get, HttpStatus, Param, Post, Put, Query, Req, Res, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { PermissionGuard } from 'src/guards/permission.guard';
import { ERoleModules, ERoleOperations, EStatus, EUserTypes } from 'src/common/utilities/db.utils';
import { AddUserDto } from './dto/add-user.dto';
import { Request, Response } from 'express';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ListUserDto } from './dto/list-user.dto';
import { ListUserCompanyDto } from './dto/list-user-company';
import { ActiveInactiveUserDto } from './dto/active-inactive-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';

@ApiBearerAuth('authorization')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('addAccountant')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.ALLOCATE_ACCOUNTANT, operation: ERoleOperations.ADD }])
  async addAccountant(@Body() addUserDto: AddUserDto, @Req() req: Request) {
    try {
      addUserDto.userType = EUserTypes.ACCOUNTANT;
      await this.usersService.addUser(addUserDto, req);
      return { message: responseMessage.addMessage('User') };
    } catch (error) {
      throw error;
    }
  }

  @Post('addBusinessOwner')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.MANAGE_BUSINESS, operation: ERoleOperations.ADD }])
  async addBusinessOwner(@Body() addUserDto: AddUserDto, @Req() req: Request) {
    try {
      addUserDto.userType = EUserTypes.BUSINESS_OWNER;
      await this.usersService.addUser(addUserDto, req);
      return { message: responseMessage.addMessage('User') };
    } catch (error) {
      throw error;
    }
  }

  @Post('addUser')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.MANAGE_USER, operation: ERoleOperations.ADD }])
  async addUser(@Body() addUserDto: AddUserDto, @Req() req: Request) {
    try {
      addUserDto.userType = EUserTypes.USER;
      await this.usersService.addUser(addUserDto, req);
      return { message: responseMessage.addMessage('User') };
    } catch (error) {
      throw error;
    }
  }

  @Get('getAllUser')
  async findAllUser(@Query() listUserDto: ListUserDto, @Req() req: Request, @Res() res: Response) {
    try {
      const data = await this.usersService.findAllUser(listUserDto, req, res);
      if (data) {
        return res.status(HttpStatus.OK).send({
          data: data.data,
          totalCount: data.totalCount,
          status: HttpStatus.OK,
        });
      }
    } catch (error) {
      throw error;
    }
  }
  @Get('getAllUserWithoutUserType')
  async findAllUserWithoutUserType(@Query('companyId') companyId: number, @Req() req: Request) {
    try {
      const data = await this.usersService.findAllUserWithoutUserType(+companyId, req);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @Get('getAllExpenseApprovalUser')
  async fetchExpenseApprovalUsersByCompanyId(@Query('companyId') companyId: string, @Req() req: ExtendedRequest) {
    try {
      const data = await this.usersService.fetchExpenseApprovalUsersByCompanyId(+companyId, req);
      return { data: data };
    } catch (error) {
      throw error;
    }
  }

  @Get('getAllUserCompany')
  async findById(@Query() listUserCompanyDto: ListUserCompanyDto) {
    try {
      const { data, totalCount } = await this.usersService.getAllUserCompany(listUserCompanyDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Get('getUserProfile')
  async getUserProfile(@Req() req: ExtendedRequest) {
    try {
      const data = await this.usersService.findById(+req.userDetails.userId);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Get(':userId')
  @UseGuards(PermissionGuard)
  @RolePermission([
    { module: ERoleModules.MANAGE_BUSINESS, operation: ERoleOperations.EDIT },
    { module: ERoleModules.ALLOCATE_ACCOUNTANT, operation: ERoleOperations.EDIT },
    { module: ERoleModules.MANAGE_USER, operation: ERoleOperations.EDIT },
  ])
  async getById(@Param('userId') id: string) {
    try {
      const data = await this.usersService.findById(+id);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Delete(':userId')
  @UseGuards(PermissionGuard)
  @RolePermission([
    { module: ERoleModules.MANAGE_BUSINESS, operation: ERoleOperations.DELETE },
    { module: ERoleModules.ALLOCATE_ACCOUNTANT, operation: ERoleOperations.DELETE },
    { module: ERoleModules.MANAGE_USER, operation: ERoleOperations.EDIT },
  ])
  async delete(@Param('userId') id: string, @Req() req: Request) {
    try {
      await this.usersService.delete(+id, req);
      return { message: responseMessage.deleteMessage('User') };
    } catch (error) {
      throw error;
    }
  }

  @Put('activeInactive/:userId')
  async activeInactive(@Param('userId') id: string, @Body() activeInactiveUserDto: ActiveInactiveUserDto, @Req() req: Request) {
    try {
      await this.usersService.activeInactive(+id, activeInactiveUserDto.status, req);
      return { message: activeInactiveUserDto.status == EStatus.ACTIVE ? responseMessage.activeMessage('User') : responseMessage.deactivateMessage('User') };
    } catch (error) {
      throw error;
    }
  }

  @Put(':userId')
  @UseGuards(PermissionGuard)
  @RolePermission([
    { module: ERoleModules.MANAGE_BUSINESS, operation: ERoleOperations.EDIT },
    { module: ERoleModules.ALLOCATE_ACCOUNTANT, operation: ERoleOperations.EDIT },
    { module: ERoleModules.MANAGE_USER, operation: ERoleOperations.EDIT },
  ])
  async update(@Param('userId') userId: string, @Body() updateUserDto: UpdateUserDto, @Req() req: Request) {
    try {
      const data = await this.usersService.update(+userId, updateUserDto, req);
      return { data, message: responseMessage.updateMessage('User') };
    } catch (error) {
      throw error;
    }
  }
}

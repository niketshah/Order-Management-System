import { Controller, Get, Post, Body, Param, Delete, UseGuards, Query, Req, Put, Inject } from '@nestjs/common';
import { OperationsService } from './operations.service';
import { CreateOperationDto, UpdateOperationDto } from './dto/create-operation.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ListOperationDto } from './dto/list-operation.dto';
import { EAdminModules, EAdminOperations } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';

@Controller('operations')
@ApiBearerAuth('authorization')
@UseGuards(AdminPermissionGuard)
export class OperationsController {
  @Inject(OperationsService) operationsService: OperationsService;

  @Get('allOperations')
  @AdminRolePermission([{ module: EAdminModules.MODULES, operation: EAdminOperations.ADD }])
  findAllOperations() {
    return this.operationsService.findAllOperations();
  }

  @Post()
  @AdminRolePermission([{ module: EAdminModules.OPERATIONS, operation: EAdminOperations.ADD }])
  async create(@Body() createOperationDto: CreateOperationDto, @Req() req: Request) {
    try {
      await this.operationsService.create(createOperationDto, req);
      return { message: responseMessage.addMessage('Operation') };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @AdminRolePermission([{ module: EAdminModules.OPERATIONS, operation: EAdminOperations.ENABLE }])
  findAll(@Query() listOperationDto: ListOperationDto) {
    return this.operationsService.findAll(listOperationDto);
  }

  @Get(':id')
  @AdminRolePermission([{ module: EAdminModules.OPERATIONS, operation: EAdminOperations.ENABLE }])
  findOne(@Param('id') id: string) {
    return this.operationsService.findOne(+id);
  }

  @Put(':id')
  @AdminRolePermission([{ module: EAdminModules.OPERATIONS, operation: EAdminOperations.EDIT }])
  async update(@Param('id') id: string, @Body() updateOperationDto: UpdateOperationDto, @Req() req: Request) {
    try {
      await this.operationsService.update(+id, updateOperationDto, req);
      return { message: responseMessage.updateMessage('Operation') };
    } catch (error) {
      throw error;
    }
  }

  @Delete(':id')
  @AdminRolePermission([{ module: EAdminModules.OPERATIONS, operation: EAdminOperations.DELETE }])
  async remove(@Param('id') id: string) {
    try {
      await this.operationsService.remove(+id);
      return { message: responseMessage.deleteMessage('Operation') };
    } catch (error) {
      throw error;
    }
  }
}

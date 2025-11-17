import { Controller, Get, Post, Body, Param, Delete, UseGuards, Query, Req, Put } from '@nestjs/common';
import { ModulesService } from './modules.service';
import { CreateModuleDto } from './dto/create-module.dto';
import { UpdateModuleDto } from './dto/update-module.dto';
import { EAdminModules, EAdminOperations } from 'src/common/utilities/db.utils';
import { ListModulesDto } from './dto/list-modules.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';

@ApiBearerAuth('authorization')
@Controller('modules')
@UseGuards(AdminPermissionGuard)
export class ModulesController {
  constructor(private readonly modulesService: ModulesService) {}

  @Get('parentModules')
  @AdminRolePermission([{ module: EAdminModules.MODULES, operation: EAdminOperations.ADD }])
  findAllParents() {
    return this.modulesService.findAllParent();
  }

  @Post()
  @AdminRolePermission([{ module: EAdminModules.MODULES, operation: EAdminOperations.ADD }])
  async create(@Body() createModuleDto: CreateModuleDto, @Req() req: Request) {
    try {
      await this.modulesService.create(createModuleDto, req);
      return { message: responseMessage.addMessage('Module') };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @AdminRolePermission([{ module: EAdminModules.MODULES, operation: EAdminOperations.ENABLE }])
  findAll(@Query() listModulesDto: ListModulesDto) {
    return this.modulesService.findAll(listModulesDto);
  }

  @Get(':id')
  @AdminRolePermission([{ module: EAdminModules.MODULES, operation: EAdminOperations.ENABLE }])
  findOne(@Param('id') id: string) {
    return this.modulesService.findOne(+id);
  }

  @Put(':id')
  @AdminRolePermission([{ module: EAdminModules.MODULES, operation: EAdminOperations.EDIT }])
  async update(@Param('id') id: string, @Body() updateModuleDto: UpdateModuleDto, @Req() req: Request) {
    try {
      await this.modulesService.update(+id, updateModuleDto, req);
      return { message: responseMessage.updateMessage('Module') };
    } catch (error) {
      throw error;
    }
  }

  @Delete(':id')
  @AdminRolePermission([{ module: EAdminModules.MODULES, operation: EAdminOperations.DELETE }])
  async remove(@Param('id') id: string) {
    try {
      await this.modulesService.remove(+id);
      return { message: responseMessage.deleteMessage('Module') };
    } catch (error) {
      throw error;
    }
  }
}

import { Controller, Get, Inject, Post, Query, Req, UseGuards } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Put, Body, Param } from '@nestjs/common';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';
import { EAdminModules, EAdminOperations } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { ChangePlanDto } from './dto/change-plan.dto';

@Controller('organization')
@ApiBearerAuth('authorization')
export class OrganizationController {
  @Inject(OrganizationService) organizationService: OrganizationService;

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.EDIT }])
  @Put(':id')
  async updateOrganization(@Param('id') id: string, @Body() updateLeadDto: UpdateLeadDto) {
    try {
      await this.organizationService.update(+id, updateLeadDto);
      return { message: responseMessage.updateMessage('Lead') };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.EDIT }])
  @Get('/getPlans/:id')
  async getOrganizationPlan(@Param('id') id: string) {
    return await this.organizationService.getOrganizationPlan(+id);
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.EDIT }])
  @Post('/changePlan')
  async changePlan(@Body() changePlanDto: ChangePlanDto, @Req() req: ExtendedRequest) {
    try {
      await this.organizationService.changePlan(changePlanDto, req);
      return { message: responseMessage.updateMessage('Plan') };
    } catch (error) {
      throw error;
    }
  }
}

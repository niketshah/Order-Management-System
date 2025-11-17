import { Body, Controller, Delete, Get, HttpStatus, Param, Put, Query, Req, Res, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DateRangeDto, ListCompanyCountDto } from './dto/dashboard.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { EAdminModules, EAdminOperations, ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { OrgPlanDto } from './dto/org-plan.dto';
import { Response } from 'express';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';
import { PermissionGuard } from 'src/guards/permission.guard';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { UpdateOcrProviderDto } from './dto/update-ocr-provider.dto';

@ApiBearerAuth('authorization')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('count')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.DASHBOARD, operation: ERoleOperations.ENABLE }])
  async findAllCount(@Query() listCompanyDto: ListCompanyCountDto, @Req() req: ExtendedRequest) {
    try {
      const data = await this.dashboardService.findAllCount(listCompanyDto, req);

      return data;
    } catch (error) {
      throw error;
    }
  }

  @Get('admin')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.DASHBOARD, operation: EAdminOperations.ENABLE }])
  async getAdminDashboard(@Query() dateRangeDto: DateRangeDto, @Req() req: ExtendedRequest) {
    try {
      const data = await this.dashboardService.getAdminDashboard(dateRangeDto, req);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @Get('topOrganizations')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.DASHBOARD, operation: EAdminOperations.ENABLE }])
  async getTopOrganizations(@Req() req: ExtendedRequest) {
    try {
      return await this.dashboardService.getTopOrganizations(req);
    } catch (error) {
      throw error;
    }
  }

  @Get('topTransactionsByCompany')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.DASHBOARD, operation: EAdminOperations.ENABLE }])
  async getTopTransactionsByCompany(@Req() req: ExtendedRequest) {
    try {
      return await this.dashboardService.getTopTransactionsByCompany(req);
    } catch (error) {
      throw error;
    }
  }

  @Get('topTransactionsByUser')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.DASHBOARD, operation: EAdminOperations.ENABLE }])
  async getTopTransactionsByUser(@Req() req: ExtendedRequest) {
    try {
      return await this.dashboardService.getTopTransactionsByUser(req);
    } catch (error) {
      throw error;
    }
  }

  @Get('org-plan')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.ENABLE }])
  async getOrgPlan(@Query() orgPlanDto: OrgPlanDto, @Req() req: ExtendedRequest, @Res() res: Response) {
    try {
      const data = await this.dashboardService.getOrgPlan(orgPlanDto, req, res);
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

  @Get('ocr-providers')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.ENABLE }])
  async findAll(@Req() req: ExtendedRequest) {
    return this.dashboardService.findAllOcr(req);
  }

  @Put('ocr-provider')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.EDIT }])
  async updateOrganizationOcrProvider(@Query('id') id: string, @Body() dto: UpdateOcrProviderDto) {
    return this.dashboardService.updateOrganizationOcrProvider(+id, dto);
  }

  @Get('companies')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.ENABLE }])
  async getCompaniesByOrganization(@Query('organizationId') organizationId: string, @Req() req: ExtendedRequest) {
    return this.dashboardService.getCompaniesByOrganization(+organizationId, req);
  }

  @Delete('tally-mapping')
  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.EDIT }])
  async unmapTallyCompany(@Query('companyId') companyId: string, @Req() req: ExtendedRequest) {
    return this.dashboardService.unmapTallyCompanyByCompanyId(+companyId, req);
  }
}

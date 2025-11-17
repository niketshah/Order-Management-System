import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AdminReportsService } from './admin-reports.service';
import { EAdminModules, EAdminOperations } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { GetInstallationDto } from './dto/get-installation.dto';
import { GetCompanyInfoDto } from './dto/get-company-info.dto';
import { GetUserInfoDto } from './dto/get-user-info.dto';
import { GetSubscriptionDto } from './dto/get-subscriptions.dto';
import { Request, Response } from 'express';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { GetUsageInfoDto } from './dto/get-usage-info.dto';

@ApiBearerAuth('authorization')
@Controller('admin-reports')
@UseGuards(AdminPermissionGuard)
export class AdminReportsController {
  constructor(private readonly adminReportsService: AdminReportsService) {}

  @Post('getInstallation')
  @HttpCode(HttpStatus.OK)
  @AdminRolePermission([{ module: EAdminModules.REPORTS, operation: EAdminOperations.ENABLE }])
  async getInstallation(@Body() getInstallationDto: GetInstallationDto, @Req() req: Request, @Res() res: Response) {
    try {
      const data = await this.adminReportsService.getInstallation(getInstallationDto, req, res);
      if (data) {
        return res.status(HttpStatus.OK).send({
          data: data.data,
          message: responseMessage.fetchMessage('Installation'),
          totalCount: data.totalCount,
          status: HttpStatus.OK,
        });
      }
    } catch (error) {
      throw error;
    }
  }

  @Get('getCompanyInfo')
  @AdminRolePermission([{ module: EAdminModules.REPORTS, operation: EAdminOperations.ENABLE }])
  async getCompanyInfo(@Query() getCompanyInfoDto: GetCompanyInfoDto, @Req() req: Request, @Res() res: Response) {
    try {
      const data = await this.adminReportsService.getCompanyInfo(getCompanyInfoDto, req, res);
      if (data) {
        return res.status(HttpStatus.OK).send({
          data: data.data,
          message: responseMessage.fetchMessage('Company Info'),
          totalCount: data.totalCount,
          status: HttpStatus.OK,
        });
      }
    } catch (error) {
      throw error;
    }
  }

  @Get('getUserInfo')
  @AdminRolePermission([{ module: EAdminModules.REPORTS, operation: EAdminOperations.ENABLE }])
  async getUserInfo(@Query() getUserInfoDto: GetUserInfoDto, @Req() req: ExtendedRequest, @Res() res: Response) {
    try {
      const data = await this.adminReportsService.getUserInfo(getUserInfoDto, req, res);
      if (data) {
        return res.status(HttpStatus.OK).send({
          data: data.data,
          message: responseMessage.fetchMessage('User Info'),
          totalCount: data.totalCount,
          status: HttpStatus.OK,
        });
      }
    } catch (error) {
      throw error;
    }
  }

  @Get('getSubscription')
  @AdminRolePermission([{ module: EAdminModules.REPORTS, operation: EAdminOperations.ENABLE }])
  async getSubscription(@Query() getSubscriptionDto: GetSubscriptionDto, @Req() req: ExtendedRequest, @Res() res: Response) {
    try {
      const data = await this.adminReportsService.getSubscription(getSubscriptionDto, req, res);
      if (data) {
        return res.status(HttpStatus.OK).send({
          data: data.data,
          message: responseMessage.fetchMessage('Subscription'),
          totalCount: data.totalCount,
          status: HttpStatus.OK,
        });
      }
    } catch (error) {
      throw error;
    }
  }

  @Get('getUsageInfo')
  @AdminRolePermission([{ module: EAdminModules.REPORTS, operation: EAdminOperations.ENABLE }])
  async getUsageInfo(@Query() getUsageInfoDto: GetUsageInfoDto, @Req() req: ExtendedRequest, @Res() res: Response) {
    try {
      const data = await this.adminReportsService.getUsageInfo(getUsageInfoDto, req, res);
      if (data) {
        return res.status(HttpStatus.OK).send({
          data: data.data,
          message: responseMessage.fetchMessage('Usage Info'),
          totalCount: data.totalCount,
          status: HttpStatus.OK,
        });
      }
    } catch (error) {
      throw error;
    }
  }
}

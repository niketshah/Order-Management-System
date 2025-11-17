import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { PermissionService } from './permission.service';

@ApiBearerAuth('authorization')
@Controller('permission')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post('getUserPermission')
  async getUserPermission(@Req() req: Request, @Body('companyId') companyId: number | null) {
    try {
      const data = await this.permissionService.getUserPermission(companyId, req);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @Post('/getAdminUserPermission')
  getAllPermissions(@Req() req: Request) {
    return this.permissionService.getAdminUserPermissions(req);
  }
}

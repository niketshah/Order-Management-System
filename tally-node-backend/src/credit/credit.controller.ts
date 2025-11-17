import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CreditService } from './credit.service';
import { ListCompanyTransactionDto } from './dto/list-company-transaction.dto';
import { PermissionGuard } from 'src/guards/permission.guard';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { EAdminModules, EAdminOperations, ERoleModules, ERoleOperations, EUserTypes } from 'src/common/utilities/db.utils';
import { Request } from 'express';
import { ManageCreditDto } from './dto/manage-credit.dto';
import { ManageOrgCreditDto } from './dto/manage-org-credit.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CreditHistoryDto } from './dto/credit-history.dto';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';
import { ManageOrgBusinessDto } from './dto/manage-org-business.gto';

@ApiBearerAuth('authorization')
@Controller('credit')
export class CreditController {
  constructor(private readonly creditService: CreditService) {}

  @Post()
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.MANAGE_COMPANY, operation: ERoleOperations.ASSIGN_CREDITS }])
  async manageCredit(@Body() manageCreditDto: ManageCreditDto, @Req() req: Request) {
    try {
      const manageCreditMessage = await this.creditService.manageCredit(manageCreditDto, req);
      return { message: manageCreditMessage };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  async getAvailableCredit(@Req() req: Request, @Query('companyId') companyId: string) {
    try {
      const creditsAvailable = await this.creditService.getAvailableCredit(req, +companyId);
      return { data: creditsAvailable };
    } catch (error) {
      throw error;
    }
  }

  @Get('companyTransaction')
  async findAllCompanyTransaction(@Query() listCompanyTransactionDto: ListCompanyTransactionDto) {
    try {
      const { data, totalCount } = await this.creditService.findAllCompanyTransaction(listCompanyTransactionDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.EDIT }])
  @Post('manageOrgCredit')
  async manageOrgCredit(@Body() manageOrgCreditDto: ManageOrgCreditDto, @Req() req: Request) {
    try {
      await this.creditService.manageOrgCredit(manageOrgCreditDto, req);
      return { message: responseMessage.assignMessage(manageOrgCreditDto.isAssign ? 'Credit' : 'Debit') };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.ENABLE }])
  @Get('orgCreditHistory')
  async orgCreditHistory(@Query() creditHistoryDto: CreditHistoryDto) {
    try {
      const { data, totalCount } = await this.creditService.orgCreditHistory(creditHistoryDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.EDIT }])
  @Post('manageOrgBusiness')
  async manageOrgBusiness(@Body() manageOrgBusinessDto: ManageOrgBusinessDto, @Req() req: Request) {
    try {
      await this.creditService.manageOrgBusiness(manageOrgBusinessDto, req);
      return { message: responseMessage.assignMessage('Business') };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.ORGANIZATION, operation: EAdminOperations.EDIT }])
  @Get('getOrgBusiness/:id')
  async getOrgBusiness(@Param('id') id: number, @Req() req: Request) {
    try {
      const organizationPlanBalance = await this.creditService.getOrgBusiness(+id, req);
      return { data: organizationPlanBalance };
    } catch (error) {
      throw error;
    }
  }
}

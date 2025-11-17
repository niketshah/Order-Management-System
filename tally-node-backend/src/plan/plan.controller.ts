import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { PlanService } from './plan.service';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ApiBearerAuth } from '@nestjs/swagger';
import { EAdminModules, EAdminOperations } from 'src/common/utilities/db.utils';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { ExtendPlanDateDto } from './dto/extend-plan-date.dto';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';
import { GetPlanDto } from './dto/getPlan.dto';

@ApiBearerAuth('authorization')
@Controller('plan')
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  @Get('getPlanHistory')
  async getPlanHistory(@Req() req: Request) {
    try {
      const data = await this.planService.getPlanHistory(req);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Get('getActivePlan')
  async getActivePlan(@Req() req: Request) {
    try {
      const activePlan = await this.planService.getActivePlan(req);
      return { data: activePlan };
    } catch (error) {
      throw error;
    }
  }

  @Post('upgradePlan')
  async upgradePlan(@Query('planId') planId: string, @Req() req: Request) {
    try {
      const order = await this.planService.upgradePlan(+planId, req);
      return { data: order, message: responseMessage.addMessage('Order') };
    } catch (error) {
      throw error;
    }
  }

  @Post('verifyPlanOrder')
  async verifyPlanOrder(@Query('orderId') orderId: string, @Req() req: Request) {
    try {
      const order = await this.planService.verifyPlanOrder(orderId, req);
      return { data: order, message: responseMessage.upgradeMessage('Plan') };
    } catch (error) {
      throw error;
    }
  }

  @Post('razorPayWebHook')
  async razorPayWebHook(@Body() razorPayWebHookDto: any, @Req() req: Request) {
    try {
      await this.planService.razorPayWebHook(razorPayWebHookDto, req);
      return { data: null };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.PLANS, operation: EAdminOperations.ENABLE }])
  @Get()
  async getPlans(@Query() dto: GetPlanDto) {
    return await this.planService.getPlans(dto);
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.PLANS, operation: EAdminOperations.ADD }])
  @Post()
  async createPlan(@Body() createPlanDto: CreatePlanDto, @Req() req: Request) {
    try {
      await this.planService.createPlan(createPlanDto, req);
      return { message: responseMessage.addMessage('Plan') };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.PLANS, operation: EAdminOperations.ENABLE }])
  @Get(':planId')
  async getPlanById(@Param('planId') planId: number, @Req() req: Request) {
    try {
      const data = await this.planService.getPlanById(planId);
      return { data, message: responseMessage.fetchMessage('Plan') };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.PLANS, operation: EAdminOperations.EDIT }])
  @Put(':planId')
  async updatePlan(@Param('planId') planId: number, @Body() updatePlanDto: UpdatePlanDto, @Req() req: Request) {
    try {
      await this.planService.updatePlan(planId, updatePlanDto, req);
      return { message: responseMessage.updateMessage('Plan') };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.PLANS, operation: EAdminOperations.DELETE }])
  @Delete(':planId')
  async deletePlan(@Param('planId') planId: number, @Req() req: Request) {
    try {
      await this.planService.deletePlan(planId);
      return { message: responseMessage.deleteMessage('Plan') };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @AdminRolePermission([{ module: EAdminModules.PLANS, operation: EAdminOperations.EDIT }])
  @Post('extendPlanDate')
  async extendOrgPlanDate(@Body() extendPlanDateDto: ExtendPlanDateDto, @Req() req: Request) {
    try {
      await this.planService.extendOrgPlanDate(extendPlanDateDto);
      return { message: responseMessage.updateMessage('Plan Date') };
    } catch (error) {
      throw error;
    }
  }
}

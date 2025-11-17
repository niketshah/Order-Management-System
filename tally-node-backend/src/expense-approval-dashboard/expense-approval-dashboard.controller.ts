import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { GetCategoryWiseDataDto } from './dto/get-category-wise-data.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExpenseApprovalDashboardService } from './expense-approval-dashboard.service';
import { PermissionGuard } from 'src/guards/permission.guard';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';

@ApiBearerAuth('authorization')
@Controller('expense-approval-dashboard')
@UseGuards(PermissionGuard)
export class ExpenseApprovalDashboardController {
  constructor(private readonly expenseApprovalDashboardService: ExpenseApprovalDashboardService) {}

  @Get('category-wise')
  @RolePermission([{ module: ERoleModules.EXPENSE_APPROVAL_DASHBOARD, operation: ERoleOperations.ENABLE }])
  async getCategoryWiseData(@Query() dto: GetCategoryWiseDataDto) {
    try {
      const data = await this.expenseApprovalDashboardService.getCategoryWiseData(dto);
      return {
        message: responseMessage.fetchMessage('Category-wise expense dashboard'),
        data,
      };
    } catch (error) {
      throw error;
    }
  }
}

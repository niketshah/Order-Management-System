import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ExpenseApprovalDashboardController } from './expense-approval-dashboard.controller';
import { ExpenseApprovalDashboardService } from './expense-approval-dashboard.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { ExpenseApproval } from 'src/entities/expenseApproval.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ExpenseApproval]), SharedModule],
  providers: [ExpenseApprovalDashboardService],
  controllers: [ExpenseApprovalDashboardController],
})
export class ExpenseApprovalDashboardModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(VerifyTokenMiddleware)
      .forRoutes({ path: 'expense-approval-dashboard', method: RequestMethod.ALL }, { path: 'expense-approval-dashboard/*', method: RequestMethod.ALL });
  }
}

import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ExpenseRuleController } from './expense-rule.controller';
import { ExpenseRuleService } from './expense-rule.service';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedModule } from 'src/shared/shared.module';
import { ExpenseRule } from 'src/entities/expenseRule.entity';
import { ExpenseRuleApprover } from 'src/entities/expenseRuleApprover.entity';
import { ExpenseApprovalStatus } from 'src/entities/expenseApprovalStatus.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ExpenseRule, ExpenseRuleApprover, ExpenseApprovalStatus]), SharedModule],
  controllers: [ExpenseRuleController],
  providers: [ExpenseRuleService],
})
export class ExpenseRuleModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'expense-rule', method: RequestMethod.ALL }, { path: 'expense-rule/*', method: RequestMethod.ALL });
  }
}

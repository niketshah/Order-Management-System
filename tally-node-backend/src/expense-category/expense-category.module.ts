import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ExpenseCategoryController } from './expense-category.controller';
import { ExpenseCategoryService } from './expense-category.service';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpenseCategory } from 'src/entities/expenseCategory.entity';
import { SharedModule } from 'src/shared/shared.module';
import { ExpenseCategoryUser } from 'src/entities/expenseCategoryUser.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ExpenseCategory, ExpenseCategoryUser]), SharedModule],
  controllers: [ExpenseCategoryController],
  providers: [ExpenseCategoryService],
})
export class ExpenseCategoryModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'expense-category', method: RequestMethod.ALL }, { path: 'expense-category/*', method: RequestMethod.ALL });
  }
}

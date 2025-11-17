import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { CommentMasterController } from './comment-master.controller';
import { CommentMasterService } from './comment-master.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentMaster } from 'src/entities/commentMaster.entity';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { Expense } from 'src/entities/expense.entity';
import { Sale } from 'src/entities/sale.entity';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { Invoice } from 'src/entities/invoice.entity';
import { Quotation } from 'src/entities/quotation.entity';
import { ExpenseApproval } from 'src/entities/expenseApproval.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CommentMaster, Expense, Sale, BankTransaction, Invoice, Quotation, ExpenseApproval]), SharedModule],
  controllers: [CommentMasterController],
  providers: [CommentMasterService],
})
export class CommentMasterModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'comment-master', method: RequestMethod.ALL }, { path: 'comment-master/*', method: RequestMethod.ALL });
  }
}

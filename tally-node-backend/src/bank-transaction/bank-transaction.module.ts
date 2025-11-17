import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { BankTransactionService } from './bank-transaction.service';
import { BankTransactionController } from './bank-transaction.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { BankTransactionHelperService } from './helper/bank-transaction.helper.service';

@Module({
  imports: [TypeOrmModule.forFeature([BankTransaction]), SharedModule],
  providers: [BankTransactionService, BankTransactionHelperService],
  controllers: [BankTransactionController],
})
export class BankTransactionModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'bank-transaction', method: RequestMethod.ALL }, { path: 'bank-transaction/*', method: RequestMethod.ALL });
  }
}

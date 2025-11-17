import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { BankSplitEntryController } from './bank-split-entry.controller';
import { BankSplitEntryService } from './bank-split-entry.service';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BankSetOff } from 'src/entities/bank-set-off.entity';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { SharedModule } from 'src/shared/shared.module';
import { BankSplitEntry } from 'src/entities/bank-split-entry.entity';
import { RuleMaster } from 'src/entities/ruleMaster.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BankSetOff, BankSplitEntry, BankTransaction, RuleMaster]), SharedModule],
  controllers: [BankSplitEntryController],
  providers: [BankSplitEntryService],
})
export class BankSplitEntryModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'bank-split-entry', method: RequestMethod.ALL }, { path: 'bank-split-entry/*', method: RequestMethod.ALL });
  }
}

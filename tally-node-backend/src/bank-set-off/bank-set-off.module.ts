import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { BankSetOffService } from './bank-set-off.service';
import { BankSetOffController } from './bank-set-off.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BankSetOff } from 'src/entities/bank-set-off.entity';
import { SharedModule } from 'src/shared/shared.module';
import { BankTransaction } from 'src/entities/bank-transaction.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BankSetOff, BankTransaction]), SharedModule],
  providers: [BankSetOffService],
  controllers: [BankSetOffController],
})
export class BankSetOffModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'bank-set-off', method: RequestMethod.ALL }, { path: 'bank-set-off/*', method: RequestMethod.ALL });
  }
}

import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { BankRuleService } from './bank-rule.service';
import { BankRuleController } from './bank-rule.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { Company } from 'src/entities/company.entity';
import { User } from 'src/entities/user.entity';
import { RuleMaster } from 'src/entities/ruleMaster.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedModule } from 'src/shared/shared.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, Company, RuleMaster]), SharedModule],
  controllers: [BankRuleController],
  providers: [BankRuleService],
})
export class BankRuleModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'bank-rule', method: RequestMethod.ALL }, { path: 'bank-rule/*', method: RequestMethod.ALL });
  }
}

import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { CompanyConfigController } from './company-config.controller';
import { CompanyConfigService } from './company-config.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyConfig } from 'src/entities/companyConfig.entity';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyConfig]), SharedModule],
  controllers: [CompanyConfigController],
  providers: [CompanyConfigService],
})
export class CompanyConfigModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'company-config', method: RequestMethod.ALL }, { path: 'company-config/*', method: RequestMethod.ALL });
  }
}

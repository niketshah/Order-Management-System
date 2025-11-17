import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyNarrationConfig } from 'src/entities/companyNarrationConfig.entity';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { CompanyNarrationConfigService } from './company-config.service';
import { CompanyNarrationConfigController } from './company-config.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyNarrationConfig]), SharedModule],
  controllers: [CompanyNarrationConfigController],
  providers: [CompanyNarrationConfigService],
})
export class CompanyNarrationConfigModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(VerifyTokenMiddleware)
      .forRoutes({ path: 'company-narration-config', method: RequestMethod.ALL }, { path: 'company-narration-config/*', method: RequestMethod.ALL });
  }
}

import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { TableConfigService } from './table-config.service';
import { TableConfigController } from './table-config.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TableConfig } from 'src/entities/tableConfig.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';

@Module({
  imports: [TypeOrmModule.forFeature([TableConfig]), SharedModule],
  controllers: [TableConfigController],
  providers: [TableConfigService],
})
export class TableConfigModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'table-config', method: RequestMethod.ALL }, { path: 'table-config/*', method: RequestMethod.ALL });
  }
}

import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { ModulesService } from './modules.service';
import { ModulesController } from './modules.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Module as moduleEntity } from 'src/entities/module.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';
import { ModuleOperation } from 'src/entities/moduleOperations.entity';

@Module({
  imports: [TypeOrmModule.forFeature([moduleEntity, ModuleOperation]), SharedModule],
  controllers: [ModulesController],
  providers: [ModulesService],
})
export class ModulesModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'modules', method: RequestMethod.ALL }, { path: 'modules/*', method: RequestMethod.ALL });
  }
}

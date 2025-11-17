import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { AdminRolesService } from './admin-roles.service';
import { AdminRolesController } from './admin-roles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedModule } from 'src/shared/shared.module';
import { AdminRole } from 'src/entities/adminRoles.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { User } from 'src/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AdminRole, User]), SharedModule],
  controllers: [AdminRolesController],
  providers: [AdminRolesService],
})
export class AdminRolesModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'admin-roles', method: RequestMethod.ALL }, { path: 'admin-roles/*', method: RequestMethod.ALL });
  }
}

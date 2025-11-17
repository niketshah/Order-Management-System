import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { RoleService } from './role.service';
import { RoleController } from './role.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from 'src/entities/company.entity';
import { User } from 'src/entities/user.entity';
import { Role } from 'src/entities/role.entity';
import { UserRole } from 'src/entities/userRole.entity';
import { UserType } from 'src/entities/user-type.entity';
import { RolePermission } from 'src/entities/rolePermission.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';

@Module({
  imports: [TypeOrmModule.forFeature([UserRole, User, Role, Company, UserType, RolePermission]), SharedModule],
  providers: [RoleService],
  controllers: [RoleController],
})
export class RoleModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'role', method: RequestMethod.ALL }, { path: 'role/*', method: RequestMethod.ALL });
  }
}

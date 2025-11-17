import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { PermissionService } from './permission.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserRole } from 'src/entities/userRole.entity';
import { RolePermission } from 'src/entities/rolePermission.entity';
import { RolePermissionOperation } from 'src/entities/rolePermissionOperation.entity';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { PlanModule } from 'src/entities/planModule.entity';
import { PermissionController } from './permission.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { UsersModule } from 'src/users/users.module';
import { CompanyModule } from 'src/company/company.module';
import { User } from 'src/entities/user.entity';
import { LedgerMasterAccess } from 'src/entities/ledger-master-access.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserRole, RolePermissionOperation, RolePermission, OrganizationPlanHistory, PlanModule, User, LedgerMasterAccess]),
    UsersModule,
    CompanyModule,
  ],
  providers: [PermissionService],
  controllers: [PermissionController],
  exports: [PermissionService],
})
export class PermissionModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'permission', method: RequestMethod.ALL }, { path: 'permission/*', method: RequestMethod.ALL });
  }
}

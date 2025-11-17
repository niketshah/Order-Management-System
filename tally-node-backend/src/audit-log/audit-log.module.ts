import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { AuditLogService } from './audit-log.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from 'src/entities/auditLog.entity';
import { AuditLogController } from './audit-log.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { UsersModule } from 'src/users/users.module';
import { CompanyModule } from 'src/company/company.module';
import { LedgerMasterAccess } from 'src/entities/ledger-master-access.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog, LedgerMasterAccess]), UsersModule, CompanyModule],
  providers: [AuditLogService],
  exports: [AuditLogService],
  controllers: [AuditLogController],
})
export class AuditLogModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'audit-log', method: RequestMethod.GET }, { path: 'audit-log/*', method: RequestMethod.ALL });
  }
}

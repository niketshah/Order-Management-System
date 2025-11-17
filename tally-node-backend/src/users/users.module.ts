import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { Organization } from 'src/entities/organization.entity';
import { Lead } from 'src/entities/lead.entity';
import { LeadDetails } from 'src/entities/leadDetails.entity';
import { UserType } from 'src/entities/user-type.entity';
import { Industry } from 'src/entities/industry.entity';
import { Role } from 'src/entities/role.entity';
import { UserRole } from 'src/entities/userRole.entity';
import { LoginHistory } from 'src/entities/loginHistory.entity';
import { Company } from 'src/entities/company.entity';
import { MailerService } from 'src/common/service/mailer.service';
import { CompanyService } from 'src/company/company.service';
import { EncryptionService } from 'src/common/service/encryption.service';
import { S3Service } from 'src/common/service/s3.service';
import { PermissionService } from 'src/permission/permission.service';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { RolePermissionOperation } from 'src/entities/rolePermissionOperation.entity';
import { RolePermission } from 'src/entities/rolePermission.entity';
import { PlanModule } from 'src/entities/planModule.entity';
import { UserCompany } from 'src/entities/userCompany.entity';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { AuditLog } from 'src/entities/auditLog.entity';
import { City } from 'src/entities/city.entity';
import { TallyCompany } from 'src/entities/tallyMappingCompany.entity';
import { CompanyApiKey } from 'src/entities/company-api-key.entity';
import { ReportSequencePrefixes } from 'src/entities/ReportSequencePrefixes.entity';
import { ReportSequencePrefixesService } from 'src/report-sequence-prefixes/report-sequence-prefixes.service';
import { GstCredential } from 'src/entities/gstCredential.entity';
import { LedgerMasterAccess } from 'src/entities/ledger-master-access.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Organization,
      Lead,
      LeadDetails,
      UserType,
      Industry,
      Role,
      LoginHistory,
      Company,
      OrganizationPlanBalance,
      OrganizationPlanHistory,
      UserRole,
      RolePermissionOperation,
      RolePermission,
      PlanModule,
      UserCompany,
      AuditLog,
      City,
      Company,
      TallyCompany,
      CompanyApiKey,
      ReportSequencePrefixes,
      GstCredential,
      LedgerMasterAccess,
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersService, MailerService, EncryptionService, S3Service, PermissionService, CompanyService, AuditLogService, ReportSequencePrefixesService],
  exports: [UsersService],
})
export class UsersModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(VerifyTokenMiddleware)
      .forRoutes(
        { path: 'users/activeInactive/:userId', method: RequestMethod.PUT },
        { path: 'users/:userId', method: RequestMethod.ALL },
        { path: 'users/*', method: RequestMethod.ALL },
        { path: 'users', method: RequestMethod.ALL },
      );
  }
}

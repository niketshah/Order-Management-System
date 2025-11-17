import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from 'src/entities/company.entity';
import { User } from 'src/entities/user.entity';
import { Industry } from 'src/entities/industry.entity';
import { City } from 'src/entities/city.entity';
import { Organization } from 'src/entities/organization.entity';
import { Lead } from 'src/entities/lead.entity';
import { Role } from 'src/entities/role.entity';
import { UserRole } from 'src/entities/userRole.entity';
import { LoginHistory } from 'src/entities/loginHistory.entity';
import { UserCompany } from 'src/entities/userCompany.entity';
import { UserType } from 'src/entities/user-type.entity';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { PlanModule } from 'src/entities/planModule.entity';
import { RolePermission } from 'src/entities/rolePermission.entity';
import { RolePermissionOperation } from 'src/entities/rolePermissionOperation.entity';
import { UsersService } from 'src/users/users.service';
import { MailerService } from 'src/common/service/mailer.service';
import { EncryptionService } from 'src/common/service/encryption.service';
import { S3Service } from 'src/common/service/s3.service';
import { PermissionService } from 'src/permission/permission.service';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { AuditLog } from 'src/entities/auditLog.entity';
import { GstDetailService } from 'src/common/service/gstDetail.service';
import { TallyCompany } from 'src/entities/tallyMappingCompany.entity';
import { CompanyApiKey } from 'src/entities/company-api-key.entity';
import { ReportSequencePrefixesService } from 'src/report-sequence-prefixes/report-sequence-prefixes.service';
import { ReportSequencePrefixes } from 'src/entities/ReportSequencePrefixes.entity';
import { GstCredential } from 'src/entities/gstCredential.entity';
import { LedgerMasterAccess } from 'src/entities/ledger-master-access.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Company,
      User,
      Industry,
      City,
      Organization,
      Lead,
      Role,
      UserRole,
      LoginHistory,
      UserCompany,
      UserType,
      OrganizationPlanBalance,
      OrganizationPlanHistory,
      RolePermissionOperation,
      RolePermission,
      PlanModule,
      AuditLog,
      TallyCompany,
      CompanyApiKey,
      ReportSequencePrefixes,
      GstCredential,
      LedgerMasterAccess,
    ]),
  ],
  controllers: [CompanyController],
  providers: [CompanyService, UsersService, MailerService, EncryptionService, S3Service, PermissionService, AuditLogService, GstDetailService, ReportSequencePrefixesService],
  exports: [CompanyService],
})
export class CompanyModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes(
      { path: 'company/:companyId', method: RequestMethod.ALL },
      { path: 'company/apiKey/:companyId', method: RequestMethod.GET },
      {
        path: 'company/bulkMode/:companyId',
        method: RequestMethod.PUT,
      },
      {
        path: 'company/activeInactive/:companyId',
        method: RequestMethod.PUT,
      },
      {
        path: 'company/migrateCompanyData',
        method: RequestMethod.ALL,
      },
      {
        path: 'company/add-gst-user-credential/:companyId',
        method: RequestMethod.ALL,
      },
      {
        path: 'company/gst-user-credential',
        method: RequestMethod.ALL,
      },
      { path: 'company', method: RequestMethod.ALL },
      { path: 'company/*', method: RequestMethod.ALL },
    );
  }
}

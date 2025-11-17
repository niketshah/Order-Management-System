import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { InvoiceService } from './invoice.service';
import { InvoiceController } from './invoice.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Invoice } from 'src/entities/invoice.entity';
import { RolePermission } from 'src/entities/rolePermission.entity';
import { PermissionService } from 'src/permission/permission.service';
import { RolePermissionOperation } from 'src/entities/rolePermissionOperation.entity';
import { UserRole } from 'src/entities/userRole.entity';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { PlanModule } from 'src/entities/planModule.entity';
import { InvoiceBillNoSequence } from 'src/entities/invoiceBillNoSequence.entity';
import { InvoiceHelperService } from './helper/invoice.helper.service';
import { Company } from 'src/entities/company.entity';
import { User } from 'src/entities/user.entity';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { AuditLog } from 'src/entities/auditLog.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { UsersModule } from 'src/users/users.module';
import { CompanyModule } from 'src/company/company.module';
import { InvoiceEWayBill } from 'src/entities/invoiceEWayBill.entity';
import { EInvoice } from 'src/entities/eInvoice.entity';
import { CityService } from 'src/city/city.service';
import { CommonService } from 'src/common/service/common.service';
import { City } from 'src/entities/city.entity';
import { State } from 'src/entities/state.entity';
import { S3Service } from 'src/common/service/s3.service';
import { EWayBillService } from './service/e-way-bill.service';
import { EWayBillUtilityService } from 'src/e-way-bill/e-way-bill.utility.service';
import { EncryptionService } from 'src/common/service/encryption.service';
import { GspApiLog } from 'src/entities/gspApiLog.entity';
import { EWayBillTestingUser } from 'src/entities/eWayTestingUser.entity';
import { GstCredential } from 'src/entities/gstCredential.entity';
import { EInvoiceService } from './service/e-invoice.service';
import { EInvoiceUtilityService } from 'src/e-invoice/e-invoice.utility.service';
import { LookupMasterData } from 'src/entities/lookupMasterData.entity';
import { SaleModule } from 'src/sale/sale.module';
import { CompanyConfigService } from 'src/company-config/company-config.service';
import { CompanyConfig } from 'src/entities/companyConfig.entity';
import { Files } from 'src/entities/file.entity';
import { InvoiceSetup } from 'src/entities/invoice-setup.entity';
import { SharedModule } from 'src/shared/shared.module';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Invoice,
      RolePermissionOperation,
      UserRole,
      RolePermission,
      Company,
      User,
      State,
      EInvoice,
      City,
      EWayBillTestingUser,
      GstCredential,
      GspApiLog,
      AuditLog,
      InvoiceBillNoSequence,
      OrganizationPlanHistory,
      PlanModule,
      InvoiceEWayBill,
      LookupMasterData,
      CompanyConfig,
      Files,
      InvoiceSetup,
    ]),
    UsersModule,
    CompanyModule,
    SaleModule,
    SharedModule,
  ],
  controllers: [InvoiceController],
  providers: [
    InvoiceService,
    PermissionService,
    InvoiceHelperService,
    AuditLogService,
    CityService,
    CommonService,
    S3Service,
    EWayBillService,
    EWayBillUtilityService,
    EncryptionService,
    EInvoiceService,
    EInvoiceUtilityService,
    CompanyConfigService,
  ],
  exports: [InvoiceService],
})
export class InvoiceModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'invoice', method: RequestMethod.ALL }, { path: 'invoice/*', method: RequestMethod.ALL });
  }
}

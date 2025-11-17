import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CompanyModule } from './company/company.module';
import { AuditLogModule } from './audit-log/audit-log.module';
import { LeadModule } from './lead/lead.module';
import { SeedModule } from './seed/seed.module';
import { CityModule } from './city/city.module';
import { LookupModule } from './lookup/lookup.module';
import { CreditModule } from './credit/credit.module';
import { CountryModule } from './country/country.module';
import { RoleModule } from './role/role.module';
import ormConfig from './config/orm.config';
import { PermissionModule } from './permission/permission.module';
import { FileModule } from './file/file.module';
import { PlanModule } from './plan/plan.module';
import { TableConfigModule } from './table-config/table-config.module';
import { CacheModule } from '@nestjs/cache-manager';
import { TallyXmlModule } from './tally-xml/tally-xml.module';
import { ExpenseModule } from './expense/expense.module';
import { AccomationOcrModule } from './accomation-ocr/accomation-ocr.module';
import { TallyMasterDataModule } from './tally-master-data/tally-master-data.module';
import { join } from 'path';
import { ServeStaticModule } from '@nestjs/serve-static';
import { CommentMasterModule } from './comment-master/comment-master.module';
import { BankModule } from './bank/bank.module';
import { BankRuleModule } from './bank-rule/bank-rule.module';
import { SaleModule } from './sale/sale.module';
import { BankTransactionModule } from './bank-transaction/bank-transaction.module';
import { BankSetOffModule } from './bank-set-off/bank-set-off.module';
import { BankSplitEntryModule } from './bank-split-entry/bank-split-entry.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { OperationsModule } from './operations/operations.module';
import { ModulesModule } from './modules/modules.module';
import { TallyConnectorModule } from './connector/tally-connector/tally-connector.module';
import { AdminUsersModule } from './admin-users/admin-users.module';
import { AdminRolesModule } from './admin-roles/admin-roles.module';
import { AdminReportsModule } from './admin-reports/admin-reports.module';
import { AgentCodeModule } from './agent-code/agent-code.module';
import { CompanyGstLedgerMappingModule } from './company-gst-ledger-mapping/company-gst-ledger-mapping.module';
import { MyDocumentsModule } from './my-documents/my-documents.module';
import { OrganizationModule } from './organization/organization.module';
import { BulkUploadModule } from './bulk-upload/bulk-upload.module';
import { StockMasterModule } from './stock-master/stock-master.module';
import { LedgerMasterModule } from './ledger-master/ledger-master.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ReportSequencePrefixesModule } from './report-sequence-prefixes/report-sequence-prefixes.module';
import { InvoiceModule } from './invoice/invoice.module';
import { CompanyNarrationConfigModule } from './company-narration-config/company-config.module';
import { CompanyConfigModule } from './company-config/company-config.module';
import { QuotationController } from './quotation/quotation.controller';
import { QuotationModule } from './quotation/quotation.module';
import { QuotationSetupModule } from './quotation-setup/quotation-setup.module';
import { OrganizationInvoiceUploadModule } from './organization-invoice-upload/organization-invoice-upload.module';
import { SrNoSequenceModule } from './sr-no-sequence/sr-no-sequence.module';
import { SapMasterDataModule } from './sap-master-data/sap-master-data.module';
import { ExpenseCategoryModule } from './expense-category/expense-category.module';
import { ExpenseRuleModule } from './expense-rule/expense-rule.module';
import { ExpenseApprovalModule } from './expense-approval/expense-approval.module';
import { ExpenseApprovalDashboardModule } from './expense-approval-dashboard/expense-approval-dashboard.module';
import { EventsModule } from './events/events.module';
import { InvoiceSetupModule } from './invoice-setup/invoice-setup.module';
import { OrderApprovalModule } from './order-approval/order-approval.module';
import { LedgerMasterAccessModule } from './ledger-master-access/ledger-master-access.module';
import { OrderStockMasterModule } from './order-stock-master/order-stock-master.module';

@Module({
  imports: [
    CacheModule.register({
      // ttl: 1,   // Time to live (0 = no caching)
      max: 0, // Maximum number of items stored in cache (0 = disable)
      isGlobal: true, // Make cache settings global across the application
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'), // Directory where your files are stored
      serveRoot: '/uploads', // URL path prefix to access files
    }),
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot(ormConfig()),
    ThrottlerModule.forRoot([
      {
        // no more than 100 calls in a minute.
        name: 'default',
        ttl: 60000, // 60 second
        limit: 100,
      },
    ]),
    AuthModule,
    UsersModule,
    CompanyModule,
    AuditLogModule,
    LeadModule,
    SeedModule,
    CityModule,
    LookupModule,
    CreditModule,
    CountryModule,
    RoleModule,
    PermissionModule,
    FileModule,
    PlanModule,
    TableConfigModule,
    TallyXmlModule,
    ExpenseModule,
    AccomationOcrModule,
    TallyMasterDataModule,
    CommentMasterModule,
    BankModule,
    BankRuleModule,
    CompanyConfigModule,
    CompanyNarrationConfigModule,
    SaleModule,
    BankTransactionModule,
    BankSetOffModule,
    BankSplitEntryModule,
    DashboardModule,
    OperationsModule,
    ModulesModule,
    TallyConnectorModule,
    AdminUsersModule,
    AdminRolesModule,
    AdminReportsModule,
    AgentCodeModule,
    CompanyGstLedgerMappingModule,
    MyDocumentsModule,
    OrganizationModule,
    BulkUploadModule,
    StockMasterModule,
    LedgerMasterModule,
    ReportSequencePrefixesModule,
    InvoiceModule,
    QuotationModule,
    QuotationSetupModule,
    OrganizationInvoiceUploadModule,
    SrNoSequenceModule,
    SapMasterDataModule,
    ExpenseCategoryModule,
    ExpenseRuleModule,
    ExpenseApprovalModule,
    ExpenseApprovalDashboardModule,
    EventsModule,
    InvoiceSetupModule,
    LedgerMasterAccessModule,
    OrderApprovalModule,
    OrderStockMasterModule,
  ],
  controllers: [AppController, QuotationController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}

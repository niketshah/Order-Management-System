import { Module } from '@nestjs/common';
import { AuditLogModule } from 'src/audit-log/audit-log.module';
import { CompanyModule } from 'src/company/company.module';
import { PermissionModule } from 'src/permission/permission.module';
import { UsersModule } from 'src/users/users.module';

/** NOTE: Do not import this module into below imported module
 * This module is used for remove multiple imports from every module file
 */
@Module({
  imports: [UsersModule, CompanyModule, AuditLogModule, PermissionModule],
  exports: [UsersModule, CompanyModule, AuditLogModule, PermissionModule],
})
export class SharedModule {}

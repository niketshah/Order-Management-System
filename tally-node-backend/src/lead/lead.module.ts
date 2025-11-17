import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { LeadController } from './lead.controller';
import { LeadService } from './lead.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lead } from 'src/entities/lead.entity';
import { UserType } from 'src/entities/user-type.entity';
import { LeadDetails } from 'src/entities/leadDetails.entity';
import { Industry } from 'src/entities/industry.entity';
import { User } from 'src/entities/user.entity';
import { MailerService } from 'src/common/service/mailer.service';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { AuditLog } from 'src/entities/auditLog.entity';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([Lead, UserType, LeadDetails, Industry, User, AuditLog]), SharedModule],
  providers: [LeadService, MailerService, AuditLogService],
  controllers: [LeadController],
})
export class LeadModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'lead/lead-status', method: RequestMethod.GET });
  }
}

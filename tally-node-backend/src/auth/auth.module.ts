import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { Lead } from 'src/entities/lead.entity';
import { LoginHistory } from 'src/entities/loginHistory.entity';
import { UserType } from 'src/entities/user-type.entity';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { UserVerification } from 'src/entities/userVerification.entity';
import { LookupMasterData } from 'src/entities/lookupMasterData.entity';
import { AgentCode } from 'src/entities/agentCode.entity';
import { SharedModule } from 'src/shared/shared.module';
import { MailerService } from 'src/common/service/mailer.service';
import { ReportSequencePrefixes } from 'src/entities/ReportSequencePrefixes.entity';
import { ReportSequencePrefixesService } from 'src/report-sequence-prefixes/report-sequence-prefixes.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lead, User, UserType, LookupMasterData, OrganizationPlanHistory, LoginHistory, UserVerification, AgentCode, ReportSequencePrefixes]),
    SharedModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, MailerService, ReportSequencePrefixesService],
})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(VerifyTokenMiddleware)
      .forRoutes(
        { path: 'auth/changePassword', method: RequestMethod.POST },
        { path: 'auth/logout', method: RequestMethod.POST },
        { path: 'auth/auditHistory', method: RequestMethod.GET },
      );
  }
}

import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { AdminUsersService } from './admin-users.service';
import { AdminUsersController } from './admin-users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { UserType } from 'src/entities/user-type.entity';
import { MailerService } from 'src/common/service/mailer.service';
import { Organization } from 'src/entities/organization.entity';
import { UserAssignedAgentCode } from 'src/entities/userAssignedAgentCode.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserType, Organization, UserAssignedAgentCode]), SharedModule],
  controllers: [AdminUsersController],
  providers: [AdminUsersService, MailerService],
})
export class AdminUsersModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'admin-users', method: RequestMethod.ALL }, { path: 'admin-users/*', method: RequestMethod.ALL });
  }
}

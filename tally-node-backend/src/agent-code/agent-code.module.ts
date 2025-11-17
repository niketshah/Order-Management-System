import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { AgentCodeService } from './agent-code.service';
import { AgentCodeController } from './agent-code.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { SharedModule } from 'src/shared/shared.module';
import { AgentCode } from 'src/entities/agentCode.entity';
import { Organization } from 'src/entities/organization.entity';
import { UserAssignedAgentCode } from 'src/entities/userAssignedAgentCode.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AgentCode, User, Organization, UserAssignedAgentCode]), SharedModule],
  controllers: [AgentCodeController],
  providers: [AgentCodeService],
})
export class AgentCodeModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(VerifyTokenMiddleware)
      .exclude({ path: 'agent-code/validate', method: RequestMethod.GET })
      .forRoutes({ path: 'agent-code', method: RequestMethod.ALL }, { path: 'agent-code/*', method: RequestMethod.ALL });
  }
}

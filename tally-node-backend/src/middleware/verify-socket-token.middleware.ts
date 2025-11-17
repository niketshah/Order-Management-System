import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { AuthenticatedSocket } from 'src/gateways/gateway.adapter';
import { Repository } from 'typeorm';
import * as jwt from 'jsonwebtoken';
import { SocketUtils } from 'src/common/utilities/socket.utils';
import { ELoginFrom } from 'src/common/models/common.model';
import { CompanyService } from 'src/company/company.service';
import { UsersService } from 'src/users/users.service';
import { SocketService } from 'src/socket/socket.service';
import { SocketConstants } from 'src/common/constants/socket.constant';

@Injectable()
export class VerifySocketTokenMiddleware {
  constructor(
    private readonly companyService: CompanyService,
    private readonly usersService: UsersService,
    private readonly socketService: SocketService,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async verify(socket: AuthenticatedSocket, next: (err?: any) => void) {
    const token = socket.handshake.query.token || socket.handshake.auth.token;
    try {
      if (!token) {
        const apiKey = socket.handshake.auth['x-api-key']?.toString();
        if (!apiKey) return next(new UnauthorizedException('Authorization Denied!'));

        const company = await this.companyService.findByApiKey(apiKey);
        if (!company) return next(new UnauthorizedException('Authorization Denied!'));

        const userDetails = await this.usersService.findById(company.createdBy);
        if (!userDetails) return next(new UnauthorizedException('Authorization Denied!'));

        socket.userDetails = {
          userId: company.createdBy,
          userIpAddress: socket.handshake.address,
          organizationId: userDetails.organizationId.id,
          isSapOrganization: userDetails.organizationId.isSapOrganization,
          userType: userDetails.userTypeId.name,
          loginFrom: ELoginFrom.WEB,
          userDisplayName: userDetails.displayName,
        };
        socket.join(userDetails.id.toString());
        await this.socketService.selectCompany(SocketConstants.EVENT_TYPE.SELECT_COMPANY, { companyId: company.id }, socket);
        next();
      } else {
        const tokenData = jwt.verify(token, process.env.JWT_SECRET);
        const userId = tokenData['token'].userId;

        const userDetails = await this.userRepository.findOne({
          where: { id: userId },
          relations: { organizationId: true, userTypeId: true },
          select: {
            organizationId: { id: true, name: true, isSapOrganization: true },
            userTypeId: { name: true },
          },
        });

        if (!userDetails) {
          return next(new UnauthorizedException('Authorization Denied!'));
        }

        if (userDetails.tokenVersion !== tokenData['token'].tokenVersion) {
          return next(new UnauthorizedException('Authorization Denied!'));
        }

        socket.userDetails = {
          userId: userDetails.id,
          userIpAddress: socket.handshake.address,
          organizationId: userDetails.organizationId.id,
          organizationName: userDetails.organizationId.name,
          isSapOrganization: userDetails.organizationId.isSapOrganization,
          userType: userDetails.userTypeId.name,
          loginFrom: tokenData['token'].loginFrom,
          userDisplayName: userDetails.displayName,
        };

        socket.join(userId.toString());
        if (ELoginFrom.EXE === socket.userDetails.loginFrom) {
          socket.join(SocketUtils.getSocketExcRoomId(userDetails.id));
        }
        next();
      }
    } catch (err) {
      next(new UnauthorizedException('Authorization Denied!'));
    }
  }
}

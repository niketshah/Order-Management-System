import { AppGateway } from 'src/gateways/app.gateway';
import { AuthenticatedSocket } from 'src/gateways/gateway.adapter';

export interface ISocketResponseModel {
  requestId?: string;
  event: string;
  data?: any;
  status?: number;
  message?: string;
}

export class SocketUtils {
  static sendSocketResponse(client: AuthenticatedSocket, response: ISocketResponseModel) {
    client.emit('response', {
      event: response.event,
      data: response.data || null,
      status: response.status || 200,
      message: response.message || '',
      requestId: response.requestId || '',
      socketId: client.id,
    });
  }

  static sendSocketResponseToRoom(client: AuthenticatedSocket, roomId: string, response: ISocketResponseModel) {
    client.to(roomId).emit('response', {
      event: response.event,
      data: response.data || null,
      status: response.status || 200,
      message: response.message || '',
      requestId: response.requestId || '',
      socketId: client.id,
    });
  }

  static sendIoResponseToRoom(roomId: string, response: ISocketResponseModel) {
    if (AppGateway.server) {
      AppGateway.server.to(roomId).emit('response', {
        event: response.event,
        data: response.data || null,
        status: response.status || 200,
        message: response.message || '',
        requestId: response.requestId || '',
      });
    }
  }

  static getSocketExcRoomId(userId: number) {
    return 'exc_' + userId;
  }

  static getCompanyRoomId(companyId: number) {
    return this.getCompanyRoomIdPremix() + companyId;
  }

  static getOrganizationRoomId(organizationId: number) {
    return this.getOrganizationRoomIdPremix() + organizationId;
  }

  static getCompanyRoomIdPremix() {
    return 'company_';
  }

  static getOrganizationRoomIdPremix() {
    return 'organization_';
  }

  static leaveAllCompanyRoom(client: AuthenticatedSocket) {
    const rooms = Array.from(client.rooms).filter(room => room.startsWith(SocketUtils.getCompanyRoomIdPremix()));
    for (const room of rooms) {
      client.leave(room);
    }
  }

  static leaveOrganizationRoom(client: AuthenticatedSocket) {
    const rooms = Array.from(client.rooms).filter(room => room.startsWith(SocketUtils.getOrganizationRoomIdPremix()));
    for (const room of rooms) {
      client.leave(room);
    }
  }
}

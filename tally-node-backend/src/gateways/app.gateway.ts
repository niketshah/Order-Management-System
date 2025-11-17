import { WebSocketGateway, SubscribeMessage, OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { SocketConstants } from 'src/common/constants/socket.constant';
import { SocketService } from 'src/socket/socket.service';
import { SocketUtils } from 'src/common/utilities/socket.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { AuthenticatedSocket, ITallyCompanyModel } from './gateway.adapter';
import { VerifySocketTokenMiddleware } from 'src/middleware/verify-socket-token.middleware';
import { BadRequestException, Logger, MethodNotAllowedException } from '@nestjs/common';
import { ELoginFrom } from 'src/common/models/common.model';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class AppGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  /** Store All Connected Client Id */
  private connectedClients = new Map<string, AuthenticatedSocket>();
  private connectedClientTallyCompany = new Map<number, ITallyCompanyModel[]>();

  /** WebSocket Server Instance */
  @WebSocketServer() io: Server;

  static server: Server;

  private readonly logger = new Logger('SOCKET');

  constructor(
    private socketService: SocketService,
    private readonly verifySocketTokenMiddleware: VerifySocketTokenMiddleware,
  ) {}

  /** Called When Socket server initialized */
  afterInit(server: Server) {
    this.io = server;
    AppGateway.server = server;

    /** Add Auth middleware */
    this.io.use((socket: AuthenticatedSocket, next: (err?: any) => void) => {
      this.verifySocketTokenMiddleware.verify(socket, next);
    });

    console.log('Socket server initialized');
  }

  /** Every new connection will call this function  */
  handleConnection(client: AuthenticatedSocket) {
    console.log(`Client connected: ${client.id}`);
    this.connectedClients.set(client.id, client);
    this.socketService.selectOrganization(client);
  }

  /** Every connection call this function when they disconnect */
  handleDisconnect(client: AuthenticatedSocket) {
    console.log(`Client disconnected: ${client.id}`);
    /** Delete user socket */
    this.connectedClients.delete(client.id);

    /** Leave connected rooms */
    client.leave(client.userDetails.userId.toString());
    SocketUtils.leaveAllCompanyRoom(client);
    SocketUtils.leaveOrganizationRoom(client);
    if (ELoginFrom.EXE === client.userDetails.loginFrom) {
      client.leave(SocketUtils.getSocketExcRoomId(client.userDetails.userId));
    }

    /** Delete user's tally guid */
    if (this.connectedClientTallyCompany.has(client.userDetails.userId)) {
      const activeTallyCompany: ITallyCompanyModel[] = this.connectedClientTallyCompany.get(client.userDetails.userId)?.filter(e => e.socketId !== client.id) || [];
      this.connectedClientTallyCompany.set(client.userDetails.userId, activeTallyCompany);
      this.socketService.handleTallyCompanyGuid(SocketConstants.EVENT_TYPE.TALLY_COMPANY_GUID, activeTallyCompany, client);
    }
  }

  /** Handle Request Method Which will Called By Angular App */
  @SubscribeMessage('request')
  async handleRequest(client: AuthenticatedSocket, payload: { event: string; data: any }): Promise<void> {
    const { event, data = {} } = payload;

    /** Validate request payload */
    if (!event) {
      throw new BadRequestException(responseMessage.requiredField('event'));
    }

    /** Execute Event Method */
    try {
      let response;
      if (data) {
        data.tallySelectedCompany = this.connectedClientTallyCompany.get(client.userDetails.userId) || [];
      }
      switch (event) {
        case SocketConstants.EVENT_TYPE.SELECT_COMPANY: // emit from angular
          response = await this.socketService.selectCompany(event, data, client);
          break;
        case SocketConstants.EVENT_TYPE.GET_XML_DATA: // emit from angular
          response = await this.socketService.handleGetXmlDataRequest(event, data, client);
          break;
        case SocketConstants.EVENT_TYPE.CREATE_TALLY_DATA_FROM_EXC: // emit from exc
          response = await this.socketService.createTallyDataRequest(event, data, client);
          break;
        case SocketConstants.EVENT_TYPE.TALLY_COMPANY_GUID: // emit from exc
          const activeTallyCompany: ITallyCompanyModel[] = this.connectedClientTallyCompany.get(client.userDetails.userId)?.filter(e => e.socketId !== client.id) || [];
          if (activeTallyCompany.findIndex(e => e.tallyGuid === data.tallyGuid) === -1) {
            activeTallyCompany.push({ tallyGuid: data.tallyGuid, tallyCompanyName: data.tallyCompanyName, socketId: client.id });
            this.connectedClientTallyCompany.set(client.userDetails.userId, activeTallyCompany);
          }
          this.socketService.handleTallyCompanyGuid(event, activeTallyCompany, client);
          break;
        case SocketConstants.EVENT_TYPE.POST_XML_DATA: // emit from angular
          response = await this.socketService.createTallyPostDataRequest(event, data, client);
          break;
        case SocketConstants.EVENT_TYPE.POST_XML_DATA_RESPONSE_EXE: //  emit from exc
          response = await this.socketService.handleTallyPostDataResponse(event, data, client);
          break;
        case SocketConstants.EVENT_TYPE.POST_MULTIPLE_XML_DATA: // emit from angular
          response = await this.socketService.createMultipleTallyPostDataRequest(event, data, client);
          break;
        default:
          throw new MethodNotAllowedException(responseMessage.notAllowed(`Event ${event}`));
      }

      /** Send Success response */

      return SocketUtils.sendSocketResponse(client, {
        event,
        data: response?.data,
        message: response?.message,
        requestId: data?.requestId,
      });
    } catch (error) {
      this.logger.error(
        `Error occurred in socket request:: [event] -> ${event} 
        [xmlType] -> ${data?.xmlType} 
        [userId] -> ${client.userDetails?.userId} 
        [companyId] -> ${client.userDetails?.companyId} 
        [status] -> ${error?.status} 
        [error] -> ${error?.message}`,
      );
      /** Handle Error */
      if (error.status && error.message) {
        return SocketUtils.sendSocketResponse(client, {
          event,
          data: error.response?.data || null,
          status: error.status,
          message: error.message,
          requestId: data?.requestId,
        });
      } else {
        return SocketUtils.sendSocketResponse(client, {
          event,
          data: null,
          status: 500,
          message: responseMessage.internalServerError(),
          requestId: data?.requestId,
        });
      }
    }
  }
}

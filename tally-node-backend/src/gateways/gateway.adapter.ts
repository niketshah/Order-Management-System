import { IoAdapter } from '@nestjs/platform-socket.io';
import { Server, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';
import { IUserDetails } from 'src/common/models/common.model';

export interface AuthenticatedSocket extends Socket {
  userDetails?: IUserDetails;
  tallyCompany?: ITallyCompanyModel;
  companyId?: number;
}

export interface ITallyCompanyModel {
  tallyGuid: string;
  tallyCompanyName: string;
  socketId: string;
}

@Injectable()
export class WebsocketAdapter extends IoAdapter {
  createIOServer(port: number, options?: any): Server {
    const server = super.createIOServer(port, { ...options, transports: ['websocket'], maxHttpBufferSize: 1e7 /** 10MB*/ });
    return server;
  }
}

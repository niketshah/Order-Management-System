import { inject, Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';
import { Subject } from 'rxjs';
import { AuthService } from './auth.service';
import { MessageService } from 'primeng/api';
import { ISocketResponseModel } from '../models/socket.model';
import { LocalStorageService } from './localstorage.service';
import { SocketConstants } from '../constant/socket.constant';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  _authService = inject(AuthService);
  _messageService = inject(MessageService);
  _localStorageService = inject(LocalStorageService);
  socket!: Socket | null;
  public message$: Subject<ISocketResponseModel> = new Subject();

  initSocket() {
    const token = this._authService.getToken();
    if (!this.socket && token) {
      this.socket = io(environment.SocketUrl, {
        auth: { token: token },
        transports: ['websocket'],
        closeOnBeforeunload: false
      });
      this.socket!.on('connect', () => {
        this.handleSocketEvents();
        const companyId = this._localStorageService.getCompanyId();
        if (companyId) {
          this.sendMessage({
            event: SocketConstants.EVENT_TYPE.SELECT_COMPANY,
            data: { companyId }
          });
        }
      });
      this.socket!.on('disconnect', () => {
        this.socket!.off('response');
      });
    }
  }

  handleSocketEvents() {
    if (this.socket) {
      this.socket.on('response', (response: ISocketResponseModel) => {
        const { event, data, status, message } = response;
        this.message$.next(response);
        if (status !== 200) {
          this._messageService.add({
            severity: 'error',
            summary: 'Rejected',
            detail: message || 'Something went wrong!',
            life: 3000
          });
        }
      });
    }
  }

  sendMessage(message: { event: string; data: any }) {
    if (this.socket) {
      this.socket.emit('request', message);
    }
  }

  disconnectSocket() {
    this.socket?.disconnect();
    this.socket = null;
  }
}

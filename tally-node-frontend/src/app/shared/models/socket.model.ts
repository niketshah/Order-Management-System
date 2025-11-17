export interface ISocketResponseModel {
  event: string;
  data?: any;
  status?: number;
  message?: string;
  socketId?: string;
  requestId?: string;
}

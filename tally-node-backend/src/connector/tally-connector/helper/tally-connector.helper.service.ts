import { BadRequestException, Injectable } from '@nestjs/common';
import { SocketConstants } from 'src/common/constants/socket.constant';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import io from 'socket.io-client';
import { v4 as uuid } from 'uuid';
import { ISocketResponseModel } from 'src/common/utilities/socket.utils';

@Injectable()
export class TallyConnectorHelperService {
  getDataFromTally<T>(data: { companyId: number; apiKey: string; xmlType: string; tallyGuid: string; tallyCompanyName: string; json: Object }): Promise<T> {
    return new Promise((resolve, reject) => {
      const { companyId, apiKey, xmlType, tallyGuid, tallyCompanyName, json } = data;
      const socket = io(process.env.SOCKET_SERVER_URL, {
        auth: {
          ['x-api-key']: apiKey,
        },
        transports: ['websocket'],
      });
      if (!socket) {
        reject(new BadRequestException(responseMessage.errorOccurred('connecting tally')));
      } else {
        socket.on('connect', () => {
          console.log('Tally Socket Connected successfully ....');
          const currentRequestId = uuid();
          socket.emit('request', {
            event: SocketConstants.EVENT_TYPE.GET_XML_DATA,
            data: {
              xmlType,
              companyId: companyId,
              mappedTallyGuid: tallyGuid,
              mappedTallyCompanyName: tallyCompanyName,
              requestId: currentRequestId,
              isDirectResponse: true,
              myJsonObject: json,
            },
          });
          socket.on('response', (response: ISocketResponseModel) => {
            const { event, data, status, message, requestId } = response;
            if (requestId === currentRequestId) {
              if (event === SocketConstants.EVENT_TYPE.POST_XML_DATA_RESPONSE_TO_JSON) {
                if (status === 200) {
                  resolve(data.json);
                } else {
                  reject(new BadRequestException(message || responseMessage.errorOccurred('fetching data from tally')));
                }
                socket?.disconnect();
              } else if ((event === SocketConstants.EVENT_TYPE.GET_XML_DATA || event === SocketConstants.EVENT_TYPE.TALLY_DATA_RECEIVED_FROM_EXC) && status !== 200) {
                reject(new BadRequestException(message || responseMessage.errorOccurred('fetching data from tally')));
                socket?.disconnect();
              }
            }
          });
        });
        socket.on('disconnect', () => {
          console.log('Tally Socket Disconnected .....');
          reject(new BadRequestException(responseMessage.errorOccurred('fetching data from tally')));
        });
      }
    });
  }
}

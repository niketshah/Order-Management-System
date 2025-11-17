import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { IAgentCode, IAgentCodeList, IAgentCodes } from '../../shared/models/agentCode.model';

@Injectable({
  providedIn: 'root'
})
export class AgentCodeService {
  private readonly apiUrl = environment.APIUrl;
  _http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getAllCodes(userParams: string) {
    return this._http.get<IResponsePayload<IAgentCodes[]>>(this.apiUrl + '/agent-code' + userParams, {
      headers: this.reqHeader
    });
  }

  getAllCodesList() {
    return this._http.get<IResponsePayload<IAgentCodeList[]>>(this.apiUrl + '/agent-code/list', {
      headers: this.reqHeader
    });
  }

  getAgentCode(id: number) {
    return this._http.get<IResponsePayload<IAgentCodes>>(this.apiUrl + '/agent-code/' + id, {
      headers: this.reqHeader
    });
  }

  createAgentCode(payload: Nullable<IAgentCode>) {
    return this._http.post<IResponsePayload<undefined>>(this.apiUrl + '/agent-code', payload, {
      headers: this.reqHeader
    });
  }

  updateAgentCode(payload: Nullable<IAgentCode>) {
    return this._http.put<IResponsePayload<undefined>>(this.apiUrl + '/agent-code/' + payload.id, payload, {
      headers: this.reqHeader
    });
  }

  deleteAgentCode(id: number) {
    return this._http.delete<IResponsePayload<undefined>>(this.apiUrl + '/agent-code/' + id, {
      headers: this.reqHeader
    });
  }

  assignAgentCodeToOrganization(payload: { id: number; code: string }) {
    return this._http.put<IResponsePayload<undefined>>(this.apiUrl + '/agent-code/assignCodeToOrganization', payload, {
      headers: this.reqHeader
    });
  }

  assignAgentCodeToUser(payload: { userIds: number[] | null; agentCodeId: number | null }) {
    return this._http.put<IResponsePayload<undefined>>(this.apiUrl + '/agent-code/assignCodeToUsers', payload, {
      headers: this.reqHeader
    });
  }
}

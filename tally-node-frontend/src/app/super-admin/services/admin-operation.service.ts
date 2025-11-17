import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { IOperationCreate, IOperationList, IOperations } from '../../shared/models/operation.model';

@Injectable({
  providedIn: 'root'
})
export class AdminOperationService {
  private readonly apiUrl = environment.APIUrl;
  _http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getAllOperations(userParams: string) {
    return this._http.get<IResponsePayload<IOperations[]>>(this.apiUrl + '/operations' + userParams, {
      headers: this.reqHeader
    });
  }

  getOperation(id: number) {
    return this._http.get<IResponsePayload<IOperations>>(this.apiUrl + '/operations/' + id, {
      headers: this.reqHeader
    });
  }

  createOperation(payload: Nullable<IOperationCreate>) {
    return this._http.post<IResponsePayload<undefined>>(this.apiUrl + '/operations', payload, { headers: this.reqHeader });
  }

  updateOperation(payload: Nullable<IOperationCreate>) {
    return this._http.put<IResponsePayload<undefined>>(this.apiUrl + '/operations/' + payload.id, payload, { headers: this.reqHeader });
  }

  deleteOperation(id: number) {
    return this._http.delete<IResponsePayload<undefined>>(this.apiUrl + '/operations/' + id, {
      headers: this.reqHeader
    });
  }

  getOperationList() {
    return this._http.get<IResponsePayload<IOperationList[]>>(this.apiUrl + '/operations/allOperations', {
      headers: this.reqHeader
    });
  }
}

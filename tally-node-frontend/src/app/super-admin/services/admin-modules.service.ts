import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { IModules, IModulesCreate, IParentModules } from '../../shared/models/modules.model';

@Injectable({
  providedIn: 'root'
})
export class AdminModulesService {
  private readonly apiUrl = environment.APIUrl;
  _http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getAllModules(userParams: string) {
    return this._http.get<IResponsePayload<IModules[]>>(this.apiUrl + '/modules' + userParams, {
      headers: this.reqHeader
    });
  }

  getParentModules() {
    return this._http.get<IResponsePayload<IParentModules[]>>(this.apiUrl + '/modules/parentModules', {
      headers: this.reqHeader
    });
  }

  getModule(id: string | number) {
    return this._http.get<IResponsePayload<IModules>>(this.apiUrl + '/modules/' + id, {
      headers: this.reqHeader
    });
  }

  createModule(payload: Nullable<IModulesCreate>) {
    return this._http.post<IResponsePayload<undefined>>(this.apiUrl + '/modules', payload, { headers: this.reqHeader });
  }

  updateModule(payload: Nullable<IModulesCreate>) {
    return this._http.put<IResponsePayload<undefined>>(this.apiUrl + '/modules/' + payload.id, payload, { headers: this.reqHeader });
  }
  deleteModule(id: number) {
    return this._http.delete<IResponsePayload<undefined>>(this.apiUrl + '/modules/' + id, {
      headers: this.reqHeader
    });
  }
}

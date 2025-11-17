import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IResponsePayload } from '../../shared/models/common.model';
import { IRoleModel } from '../../shared/models/role.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminRoleService {
  private readonly apiUrl = environment.APIUrl;
  _http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getRole(userParams: string) {
    return this._http.get<IResponsePayload<IRoleModel[]>>(this.apiUrl + '/role' + userParams, {
      headers: this.reqHeader
    });
  }

  getRoleByID(id: any) {
    return this._http.get<IResponsePayload<IRoleModel>>(this.apiUrl + '/role/' + id, {
      headers: this.reqHeader
    });
  }

  updateRole(id: any, data: object) {
    return this._http.put(this.apiUrl + '/role/' + `${id}`, data, {
      headers: this.reqHeader
    });
  }

  saveRole(data: object) {
    return this._http.post(this.apiUrl + '/role', data, {
      headers: this.reqHeader
    });
  }

  getModule() {
    return this._http.get(this.apiUrl + '/lookup/modules', {
      headers: this.reqHeader
    });
  }
}

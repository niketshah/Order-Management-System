import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { IAdminUserCreate, IUserTypes } from '../../shared/models/adminUser.model';

@Injectable({
  providedIn: 'root'
})
export class AdminUsersService {
  private readonly apiUrl = environment.APIUrl;
  _http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getAdminUsers(userParams: string) {
    return this._http.get<IResponsePayload<any[]>>(this.apiUrl + '/admin-users' + userParams, {
      headers: this.reqHeader
    });
  }

  getAdminUsersList() {
    return this._http.get<IResponsePayload<{ id: number; displayName: string }[]>>(this.apiUrl + '/admin-users/list', {
      headers: this.reqHeader
    });
  }

  createAdminUser(payload: Nullable<IAdminUserCreate>) {
    return this._http.post<IResponsePayload<undefined>>(this.apiUrl + '/admin-users/addAdminUser', payload, {
      headers: this.reqHeader
    });
  }

  getAdminUserTypes() {
    return this._http.get<IResponsePayload<IUserTypes[]>>(this.apiUrl + '/admin-users/getAdminUserTypes', {
      headers: this.reqHeader
    });
  }
  getAdminUser(id: string | number) {
    return this._http.get<IResponsePayload<any>>(this.apiUrl + '/admin-users/' + id, {
      headers: this.reqHeader
    });
  }
  updateAdminUser(payload: Nullable<any>) {
    return this._http.put<IResponsePayload<undefined>>(this.apiUrl + '/admin-users/' + payload['id'], payload, {
      headers: this.reqHeader
    });
  }

  deleteAdminUser(id: number) {
    return this._http.delete<IResponsePayload<undefined>>(this.apiUrl + '/admin-users/' + id, {
      headers: this.reqHeader
    });
  }
}

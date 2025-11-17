import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IResponsePayload } from '../../shared/models/common.model';
import { IAdminCreateRolePayload, IAdminPermissionsList, IAdminRoles } from '../../shared/models/adminRoles.model';

@Injectable({
  providedIn: 'root'
})
export class AdminRolesService {
  private readonly apiUrl = environment.APIUrl;
  _http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getAllPermissions() {
    return this._http.get<IResponsePayload<IAdminPermissionsList>>(this.apiUrl + '/admin-roles/permissions', {
      headers: this.reqHeader
    });
  }

  createRole(payload: IAdminCreateRolePayload) {
    return this._http.post<IResponsePayload<any>>(this.apiUrl + '/admin-roles', payload, {
      headers: this.reqHeader
    });
  }

  getAllRoles(userParams: string) {
    return this._http.get<IResponsePayload<IAdminRoles[]>>(this.apiUrl + '/admin-roles' + userParams, {
      headers: this.reqHeader
    });
  }

  getRolesToCreateAdminUser() {
    return this._http.get<IResponsePayload<IAdminRoles[]>>(this.apiUrl + '/admin-roles/list', {
      headers: this.reqHeader
    });
  }

  getRole(id: string | number) {
    return this._http.get<IResponsePayload<IAdminRoles>>(this.apiUrl + '/admin-roles/' + id, {
      headers: this.reqHeader
    });
  }

  updateRole(payload: IAdminCreateRolePayload, id: number) {
    return this._http.put<IResponsePayload<undefined>>(this.apiUrl + '/admin-roles/' + id, payload, { headers: this.reqHeader });
  }

  deleteRole(id: number) {
    return this._http.delete<IResponsePayload<undefined>>(this.apiUrl + '/admin-roles/' + id, {
      headers: this.reqHeader
    });
  }
}

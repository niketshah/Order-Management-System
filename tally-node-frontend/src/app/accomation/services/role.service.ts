import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { IResponsePayload } from '../../shared/models/common.model';
import { IRoleModel } from '../../shared/models/role.model';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private readonly apiUrl = environment.APIUrl;
  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });
  _localStorageService = inject(LocalStorageService);
  _http = inject(HttpClient);

  getModule() {
    return this._http.get(this.apiUrl + '/lookup/modules', {
      headers: this.reqHeader
    });
  }

  getRole(userParams: string) {
    const companyId = this._localStorageService.getCompanyId();
    if (companyId && userParams) {
      userParams += `&companyId=${companyId}`; // Add `&` for query string separation
    }
    return this._http.get<IResponsePayload<IRoleModel[]>>(this.apiUrl + '/role' + userParams, {
      headers: this.reqHeader
    });
  }

  getRoleByID(id: any) {
    return this._http.get<IResponsePayload<IRoleModel>>(this.apiUrl + '/role/' + id, {
      headers: this.reqHeader
    });
  }

  // getOperation() {
  //     return this.http.get(this.apiUrl + '/operation', {
  //         headers: this.reqHeader
  //     });
  // }

  saveRole(data: object) {
    return this._http.post(this.apiUrl + '/role', data, {
      headers: this.reqHeader
    });
  }

  updateRole(id: any, data: object) {
    return this._http.put(this.apiUrl + '/role/' + `${id}`, data, {
      headers: this.reqHeader
    });
  }

  getRoleAllocation(userParams: string) {
    const companyId = this._localStorageService.getCompanyId();
    if (companyId && userParams) {
      userParams += `&companyId=${companyId}`; // Add `&` for query string separation
    }
    return this._http.get(this.apiUrl + '/role/getUserPermissionList' + userParams, {
      headers: this.reqHeader
    });
  }

  saveRoleAllocation(data: object) {
    return this._http.post(this.apiUrl + '/role/assignRole', data, {
      headers: this.reqHeader
    });
  }
}

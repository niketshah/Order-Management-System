import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { IResponsePayload } from '../../shared/models/common.model';

@Injectable({
  providedIn: 'root'
})
export class AccountantService {
  apiUrl = environment.APIUrl;
  private userTypes = environment.userTypes;

  getUserCompanyHistory = '/users/getAllUserCompany/';

  private readonly http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  addAccountant(data: object) {
    return this.http.post(this.apiUrl + '/users/addAccountant', data, { headers: this.reqHeader });
  }

  updateAccount(id: any, data: object): Observable<IResponsePayload<unknown>> {
    return this.http.put<IResponsePayload<unknown>>(this.apiUrl + '/users/' + id, data, {
      headers: this.reqHeader
    });
  }

  getAccountant(userParam: string): Observable<any> {
    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };

    return this.http.get(this.apiUrl + '/users/getAllUser' + `?userType=${this.userTypes.ACCOUNTANT}` + userParam, options);
  }

  deleteAccountant(id: any) {
    return this.http.delete(this.apiUrl + '/users/' + id, {
      headers: this.reqHeader
    });
  }
  getUserCompany(userParam: string) {
    return this.http.get(this.apiUrl + '/users/getAllUserCompany' + userParam, { headers: this.reqHeader });
  }

  activeInactiveAccountant(id: number, status: object) {
    return this.http.put(this.apiUrl + '/users/activeInactive/' + id, status, { headers: this.reqHeader });
  }
}

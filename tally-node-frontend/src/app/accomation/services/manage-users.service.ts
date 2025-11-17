import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { IAssignUserForm } from '../../shared/models/agentCode.model';
import { IAddManageUser, IManageUsers } from '../../shared/models/manage-users.model';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { ListAccountDataModel } from '../../shared/models/accountant.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';

@Injectable({
  providedIn: 'root'
})
export class ManageUsersService {
  apiUrl = environment.APIUrl;
  private userTypes = environment.userTypes;

  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  addUsers(data: Nullable<IAddManageUser>): Observable<IResponsePayload<unknown>> {
    return this.http.post<IResponsePayload<unknown>>(this.apiUrl + '/users/addUser', data, { headers: this.reqHeader });
  }

  getManageUsers(userParam: string): Observable<any> {
    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };

    return this.http.get(this.apiUrl + '/users/getAllUser' + `?userType=${this.userTypes.USER}` + userParam, options);
  }

  getApproverUsers(): Observable<IResponsePayload<ListAccountDataModel[]>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<ListAccountDataModel[]>>(this.apiUrl + `/users/getAllExpenseApprovalUser?companyId=${companyId}`, { headers: this.reqHeader });
  }

  getAllUserWithoutUserType(): Observable<IResponsePayload<ListAccountDataModel[]>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<ListAccountDataModel[]>>(this.apiUrl + `/users/getAllUserWithoutUserType?companyId=${companyId}`, { headers: this.reqHeader });
  }
}

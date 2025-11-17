import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BusinessService {
  apiUrl = environment.APIUrl;
  private userTypes = environment.userTypes;

  private readonly http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  postBusiness(data: object) {
    return this.http.post(this.apiUrl + '/users/addBusinessOwner', data, { headers: this.reqHeader });
  }

  updateBusiness(id: any, data: object) {
    return this.http.put(this.apiUrl + '/users/' + id, data, {
      headers: this.reqHeader
    });
  }

  getBusiness(userParam: string): Observable<any> {
    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };

    return this.http.get(this.apiUrl + '/users/getAllUser' + `?userType=${this.userTypes.BUSINESS_OWNER}` + userParam, options);
  }

  deleteBusiness(id: any) {
    return this.http.delete(this.apiUrl + '/users/' + id, {
      headers: this.reqHeader
    });
  }

  activeInactiveBusiness(id: number, status: object) {
    return this.http.put(this.apiUrl + '/users/activeInactive/' + id, status, { headers: this.reqHeader });
  }
}

import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IResponsePayload } from '../../shared/models/common.model';
import { ICompanyInfoReport, IInstallationReport, IInstallationReportBody, ISubscriptionReport, IUsageInfoReport, IUserInfoReport } from '../model/reports.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminReportsService {
  private readonly apiUrl = environment.APIUrl;
  _http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getInstallation(body: IInstallationReportBody): Observable<IResponsePayload<IInstallationReport[] | Blob>> {
    const isExport = !!body.exportData;
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this._http.post<IResponsePayload<IInstallationReport[] | Blob>>(this.apiUrl + '/admin-reports/getInstallation', body, options);
  }

  getCompanyInfo(userParams: string): Observable<IResponsePayload<ICompanyInfoReport[] | Blob>> {
    const isExport = userParams.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this._http.get<IResponsePayload<ICompanyInfoReport[] | Blob>>(this.apiUrl + '/admin-reports/getCompanyInfo' + userParams, options);
  }

  getUserInfo(userParams: string): Observable<IResponsePayload<IUserInfoReport[] | Blob>> {
    const isExport = userParams.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this._http.get<IResponsePayload<IUserInfoReport[] | Blob>>(this.apiUrl + '/admin-reports/getUserInfo' + userParams, options);
  }

  getUsageInfo(userParams: string): Observable<IResponsePayload<IUsageInfoReport[] | Blob>> {
    const isExport = userParams.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this._http.get<IResponsePayload<IUsageInfoReport[] | Blob>>(this.apiUrl + '/admin-reports/getUsageInfo' + userParams, options);
  }

  getSubscription(userParams: string): Observable<IResponsePayload<ISubscriptionReport[] | Blob>> {
    const isExport = userParams.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this._http.get<IResponsePayload<ISubscriptionReport[] | Blob>>(this.apiUrl + '/admin-reports/getsubscription' + userParams, options);
  }
}

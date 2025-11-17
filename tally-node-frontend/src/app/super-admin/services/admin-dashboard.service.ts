import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IResponsePayload } from '../../shared/models/common.model';
import { IDashboardCount, ITopCompanyGrid, ITopOrganizationGrid, ITopUserGrid } from '../../shared/models/dashboard.model';
import { forkJoin } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminDashboardService {
  private readonly apiUrl = environment.APIUrl;
  _http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getDashboard(userParams: string) {
    const dashboardCounts$ = this._http.get<IResponsePayload<IDashboardCount>>(this.apiUrl + '/dashboard/admin' + userParams, { headers: this.reqHeader });

    const topOrganizations$ = this._http.get<IResponsePayload<ITopOrganizationGrid>>(this.apiUrl + '/dashboard/topOrganizations', { headers: this.reqHeader });

    const companyGrid$ = this._http.get<IResponsePayload<ITopCompanyGrid>>(this.apiUrl + '/dashboard/topTransactionsByCompany', { headers: this.reqHeader });

    const userGrid$ = this._http.get<IResponsePayload<ITopUserGrid>>(this.apiUrl + '/dashboard/topTransactionsByUser', { headers: this.reqHeader });

    return forkJoin({
      dashboardCounts: dashboardCounts$,
      topOrganizations: topOrganizations$,
      companyGrid: companyGrid$,
      userGrid: userGrid$
    });
  }
}

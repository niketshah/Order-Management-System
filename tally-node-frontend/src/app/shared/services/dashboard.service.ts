import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { IResponsePayload } from '../models/common.model';
import { IDashboard } from '../models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  http = inject(HttpClient);

  apiUrl = environment.APIUrl;

  private reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getCompanyTransaction(params: string): Observable<IResponsePayload<IDashboard[]>> {
    return this.http.get<IResponsePayload<IDashboard[]>>(this.apiUrl + '/dashboard/count' + params, { headers: this.reqHeader });
  }
}

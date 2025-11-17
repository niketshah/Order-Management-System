import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PlanService {
  private apiUrl = environment.APIUrl;
  private reqHeader = new HttpHeaders({ 'Content-Type': 'application/json' });
  constructor(private http: HttpClient) {}

  upgradePlan(planId: number): Observable<any> {
    return this.http.post(this.apiUrl + `/plan/upgradePlan?planId=${planId}`, {
      headers: this.reqHeader
    });
  }

  verifyPlanOrder(orderId: string): Observable<any> {
    return this.http.post(this.apiUrl + `/plan/verifyPlanOrder?orderId=${orderId}`, {
      headers: this.reqHeader
    });
  }
}

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IAddEditPlan, ILookUpUserType, IPlanList, IPlanModules } from '../model/sa.plan.model';
import { Observable } from 'rxjs';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SaPlanService {
  http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  apiUrl = environment.APIUrl;

  getPlanModule(): Observable<IResponsePayload<IPlanModules[]>> {
    return this.http.get<IResponsePayload<IPlanModules[]>>(this.apiUrl + '/lookup/planModules', {
      headers: this.reqHeader
    });
  }

  getPlanUserType(): Observable<IResponsePayload<ILookUpUserType[]>> {
    return this.http.get<IResponsePayload<ILookUpUserType[]>>(this.apiUrl + '/lookup/userType', {
      headers: this.reqHeader
    });
  }

  addPlan(body: Nullable<IAddEditPlan>): Observable<IResponsePayload<undefined>> {
    return this.http.post<IResponsePayload<undefined>>(this.apiUrl + '/plan', body, {
      headers: this.reqHeader
    });
  }

  editPlan(id: number, body: Nullable<IAddEditPlan>): Observable<IResponsePayload<null>> {
    return this.http.put<IResponsePayload<null>>(this.apiUrl + '/plan/' + id, body, {
      headers: this.reqHeader
    });
  }

  getPlans(userParams: string): Observable<IResponsePayload<IPlanList[]>> {
    return this.http.get<IResponsePayload<IPlanList[]>>(this.apiUrl + '/plan' + userParams, {
      headers: this.reqHeader
    });
  }

  getPlanById(id: number): Observable<IResponsePayload<IAddEditPlan>> {
    return this.http.get<IResponsePayload<IAddEditPlan>>(this.apiUrl + '/plan/' + id, {
      headers: this.reqHeader
    });
  }
}

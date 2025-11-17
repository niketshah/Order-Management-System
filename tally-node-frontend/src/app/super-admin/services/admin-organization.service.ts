import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IOrganizationCompany, IResponsePayload, Nullable } from '../../shared/models/common.model';
import { environment } from '../../../environments/environment';
import { IExtendPlanDate, IManageOrgBusiness, IManageOrgCredit, IOrganizationPlanBalanceResponse, IOrgCreditHistory, IOrgPlan } from '../model/org-plan.model';
import { ILead } from '../../shared/models/lead.model';
import { Plan } from '../../shared/models/plan.model';
import { IOCRProviders } from '../../shared/models/lookupMasterData.model';
import { EOcrProviderType } from '../../shared/models/ocr-provider.model';

@Injectable({
  providedIn: 'root'
})
export class AdminOrganizationService {
  _http = inject(HttpClient);

  reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  apiUrl = environment.APIUrl;

  getOrgPlan(params: string): Observable<IResponsePayload<IOrgPlan[] | Blob>> {
    const isExport = params.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this._http.get<IResponsePayload<IOrgPlan[] | Blob>>(this.apiUrl + '/dashboard/org-plan' + params, options);
  }

  manageOrgCredit(body: IManageOrgCredit): Observable<IResponsePayload<undefined>> {
    return this._http.post<IResponsePayload<undefined>>(this.apiUrl + '/credit/manageOrgCredit', body, { headers: this.reqHeader });
  }

  orgCreditHistory(params: string): Observable<IResponsePayload<IOrgCreditHistory[]>> {
    return this._http.get<IResponsePayload<IOrgCreditHistory[]>>(this.apiUrl + '/credit/orgCreditHistory' + params, { headers: this.reqHeader });
  }

  extendPlanDate(body: IExtendPlanDate): Observable<IResponsePayload<undefined>> {
    return this._http.post<IResponsePayload<undefined>>(this.apiUrl + '/plan/extendPlanDate', body, { headers: this.reqHeader });
  }

  updateLeadDetails(payload: Nullable<ILead>): Observable<IResponsePayload<undefined>> {
    return this._http.put<IResponsePayload<undefined>>(this.apiUrl + '/organization/' + payload.id, payload, { headers: this.reqHeader });
  }

  manageOrgBusiness(body: IManageOrgBusiness): Observable<IResponsePayload<undefined>> {
    return this._http.post<IResponsePayload<undefined>>(this.apiUrl + '/credit/manageOrgBusiness', body, { headers: this.reqHeader });
  }

  getOrgBusiness(id: number): Observable<IResponsePayload<IOrganizationPlanBalanceResponse>> {
    return this._http.get<IResponsePayload<IOrganizationPlanBalanceResponse>>(this.apiUrl + '/credit/getOrgBusiness/' + id, { headers: this.reqHeader });
  }

  getOrgPlans(orgId: number) {
    return this._http.get<IResponsePayload<Plan[]>>(this.apiUrl + '/organization/getPlans/' + orgId, { headers: this.reqHeader });
  }

  changePlan(orgId: number, planId: number) {
    return this._http.post<IResponsePayload<undefined>>(this.apiUrl + '/organization/changePlan', { orgId, planId }, { headers: this.reqHeader });
  }
  getAllOcrProviders() {
    return this._http.get<IResponsePayload<IOCRProviders[]>>(this.apiUrl + '/dashboard/ocr-providers');
  }

  updateOcrProvider(orgId: number, providerId: number, type: EOcrProviderType) {
    return this._http.put<IResponsePayload<undefined>>(`${this.apiUrl}/dashboard/ocr-provider?id=${orgId}`, { providerId, type });
  }

  getCompaniesByOrganization(orgId: number) {
    return this._http.get<IResponsePayload<IOrganizationCompany[]>>(`${this.apiUrl}/dashboard/companies?organizationId=${orgId}`);
  }

  unmapTallyCompany(companyId: number) {
    return this._http.delete<IResponsePayload<undefined>>(`${this.apiUrl}/dashboard/tally-mapping?companyId=${companyId}`);
  }
}

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable, Subject } from 'rxjs';
import {
  IAddCompanyNarrationConfigModel,
  IAddTallyCompanyModel,
  ICompanyConfigModel,
  ICompanyNarrationConfigResponse,
  IGstCredentialModel,
  IGstResponse
} from '../../shared/models/company.model';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private readonly apiUrl = environment.APIUrl;

  companyCreditUrl = '/credit/companyTransaction';
  refreshTopBarCompany$: Subject<void> = new Subject();

  private readonly http = inject(HttpClient);
  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getCompanyData(userParam: string) {
    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };

    return this.http.get(this.apiUrl + '/company' + userParam, options);
  }

  getCompanyById(id: number) {
    return this.http.get(this.apiUrl + '/company/' + id, { headers: this.reqHeader });
  }

  addCompanyData(data: object) {
    return this.http.post(this.apiUrl + '/company', data, { headers: this.reqHeader });
  }

  updateCompany(companyId: number, data: object) {
    return this.http.put(this.apiUrl + '/company/' + companyId, data, { headers: this.reqHeader });
  }

  getCityData(id: number) {
    return this.http.get(this.apiUrl + '/cities/' + id, {
      headers: this.reqHeader
    });
  }

  getStateData(id: number) {
    return this.http.get(this.apiUrl + '/cities/' + id, {
      headers: this.reqHeader
    });
  }

  getGSTStatesData() {
    return this.http.get(this.apiUrl + '/cities/gstStates', {
      headers: this.reqHeader
    });
  }

  getCountryData() {
    return this.http.get(this.apiUrl + '/countries', {
      headers: this.reqHeader
    });
  }

  getAuditLogs(params: string) {
    return this.http.get(this.apiUrl + '/audit-log' + params, { headers: this.reqHeader });
  }

  deleteCompany(id: number) {
    return this.http.delete(this.apiUrl + '/company/' + id, { headers: this.reqHeader });
  }

  activeInactiveCompany(id: number, status: object) {
    return this.http.put(this.apiUrl + '/company/activeInactive/' + id, status, { headers: this.reqHeader });
  }

  addCredit(data: object) {
    return this.http.post(this.apiUrl + '/credit', data, {
      headers: this.reqHeader
    });
  }

  tallyCompanyMapping(data: IAddTallyCompanyModel) {
    return this.http.post(this.apiUrl + '/company/tallyCompanyMapping', data, {
      headers: this.reqHeader
    });
  }

  addCompanyNarrationConfig(data: IAddCompanyNarrationConfigModel) {
    return this.http.post(this.apiUrl + '/company-narration-config', data, { headers: this.reqHeader });
  }

  getCompanyNarrationConfig(param: string) {
    return this.http.get<IResponsePayload<ICompanyNarrationConfigResponse>>(this.apiUrl + '/company-narration-config' + param, {
      headers: this.reqHeader
    });
  }

  getCompanyConfig(companyId: number) {
    return this.http.get<IResponsePayload<ICompanyConfigModel>>(this.apiUrl + `/company-config?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  addCompanyConfig(data: Nullable<ICompanyConfigModel>) {
    return this.http.post<IResponsePayload<null>>(this.apiUrl + '/company-config', data, { headers: this.reqHeader });
  }

  addBankSetOffConfig(data: Nullable<ICompanyConfigModel>) {
    return this.http.post<IResponsePayload<null>>(this.apiUrl + '/company-config/bank-setoff', data, { headers: this.reqHeader });
  }

  fetchGstDetails(gstNumber: string) {
    return this.http.get<IResponsePayload<IGstResponse>>(this.apiUrl + '/company/getGSTDetails/' + gstNumber, { headers: this.reqHeader });
  }

  getGstCredential(companyId: number) {
    return this.http.get<IResponsePayload<IGstCredentialModel>>(this.apiUrl + `/company/add-gst-user-credential/${companyId}`, {
      headers: this.reqHeader
    });
  }

  addGstCredential(data: Nullable<IGstCredentialModel>) {
    return this.http.post<IResponsePayload<null>>(this.apiUrl + '/company/gst-user-credential', data, { headers: this.reqHeader });
  }
}

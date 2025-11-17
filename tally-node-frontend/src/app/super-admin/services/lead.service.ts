import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LeadConversion } from '../model/common.model';
import { IResponsePayload } from '../../shared/models/common.model';

@Injectable({
  providedIn: 'root'
})
export class LeadService {
  private readonly apiUrl = environment.APIUrl;
  _http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getLeadStatus(userParams: string) {
    const isExport = userParams.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this._http.get<IResponsePayload<Blob | LeadConversion[]>>(this.apiUrl + '/lead/lead-status' + userParams, options);
  }
}

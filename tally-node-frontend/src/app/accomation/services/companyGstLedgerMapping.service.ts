import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { ECompanyGstLedgerMappingModuleType, ICompanyGstLedgerMappingModel } from '../../shared/models/companyGstMapping.model';
import { Observable } from 'rxjs';
import { IResponsePayload } from '../../shared/models/common.model';

@Injectable({
  providedIn: 'root'
})
export class CompanyGstLedgerMappingService {
  apiUrl = environment.APIUrl;
  http = inject(HttpClient);
  _localStorageService = inject(LocalStorageService);

  private reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getCompanyGstLedgerMap(moduleType: ECompanyGstLedgerMappingModuleType): Observable<IResponsePayload<ICompanyGstLedgerMappingModel[]>> {
    const companyId = this._localStorageService.getCompanyId();
    const url = `${this.apiUrl}/company-gst-ledger-mapping?moduleType=${moduleType}&companyId=${companyId}`;
    return this.http.get<IResponsePayload<ICompanyGstLedgerMappingModel[]>>(url, { headers: this.reqHeader });
  }
}

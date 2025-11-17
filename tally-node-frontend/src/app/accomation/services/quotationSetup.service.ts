import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { Observable } from 'rxjs';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { IQuotationSetup } from '../../shared/models/quotationSetup.model';

@Injectable({
  providedIn: 'root'
})
export class QuotationSetupService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getQuotationSetup(): Observable<IResponsePayload<IQuotationSetup>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<IQuotationSetup>>(this.apiUrl + `/quotation-setup?companyId=${companyId}`);
  }

  createQuotationSetup(value: Nullable<IQuotationSetup>): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<undefined>>(`${this.apiUrl}/quotation-setup?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }
}

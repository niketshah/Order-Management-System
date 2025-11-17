import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { Observable } from 'rxjs';
import { IResponsePayload } from '../../shared/models/common.model';
import { IInvoiceSetup } from '../../shared/models/invoiceSetupModel.model';
import { Nullable } from 'primeng/ts-helpers';

@Injectable({
  providedIn: 'root'
})
export class InvoiceSetupService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getInvoiceSetup(): Observable<IResponsePayload<IInvoiceSetup>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<IInvoiceSetup>>(this.apiUrl + `/invoice-setup?companyId=${companyId}`);
  }

  createInvoiceSetup(value: Nullable<IInvoiceSetup>): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<undefined>>(`${this.apiUrl}/invoice-setup?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }
}

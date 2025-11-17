import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { Observable } from 'rxjs';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { IDeleteQuotation, IQuotation, IQuotationNoSequenceResModel, IQuotations } from '../../shared/models/quotation.model';

@Injectable({
  providedIn: 'root'
})
export class QuotationService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  private reqFileHeader = new HttpHeaders({
    Accept: 'application/pdf'
  });

  getQuotationInboxData(userParam: string): Observable<IResponsePayload<IQuotations[]>> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`; // Add `&` for query string separation
    }

    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this.http.get<IResponsePayload<IQuotations[]>>(this.apiUrl + '/quotation' + userParam, options);
  }

  deleteQuotation(payload: IDeleteQuotation): Observable<IResponsePayload<undefined>> {
    return this.http.delete<IResponsePayload<undefined>>(this.apiUrl + '/quotation/', {
      body: payload,
      headers: this.reqHeader
    });
  }

  addQuotation(value: Nullable<IQuotation>): Observable<IResponsePayload<IQuotation>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<IQuotation>>(`${this.apiUrl}/quotation?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  updateQuotation(value: Nullable<IQuotation>): Observable<IResponsePayload<IQuotation>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<IQuotation>>(`${this.apiUrl}/quotation/${value.id}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  getQuotationById(quotationId: string | number): Observable<IResponsePayload<IQuotation>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<IQuotation>>(`${this.apiUrl}/quotation/${quotationId}?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  // Get quotation no sequence
  getQuotationNoSequence(seriesName: string | null): Observable<IResponsePayload<IQuotationNoSequenceResModel>> {
    const companyId = this.localStorageService.getCompanyId();
    let url = `${this.apiUrl}/quotation/getQuotationNoSequence?companyId=${companyId}`;
    if (seriesName) {
      url += `&seriesName=${encodeURIComponent(seriesName)}`;
    }
    return this.http.get<IResponsePayload<IQuotationNoSequenceResModel>>(url, { headers: this.reqHeader });
  }

  cloneQuotation(quotationId: number | string): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<undefined>>(`${this.apiUrl}/quotation/${quotationId}/clone?companyId=${companyId}`, {}, { headers: this.reqHeader });
  }

  // Convert quotation to Invoice API
  convertQuotationToInvoice(id: number): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/quotation/convertQuotationToInvoice?quotationId=${id}&companyId=${companyId}`;
    return this.http.post<IResponsePayload<undefined>>(url, {}, { headers: this.reqHeader });
  }

  // Convert quotation to Invoice API
  downloadQuotation(id: number): Observable<Blob> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/quotation/downloadQuotation?quotationId=${id}&companyId=${companyId}`;
    return this.http.get(url, { headers: this.reqFileHeader, responseType: 'blob' });
  }
}

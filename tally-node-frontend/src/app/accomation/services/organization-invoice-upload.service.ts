import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { IOrganizationUpload, IUpdateOrganizationUpload } from '../../shared/models/organizationUpload.model';

@Injectable({
  providedIn: 'root'
})
export class OrganizationInvoiceUploadService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  uploadInvoice(data: FormData) {
    return this.http.post(this.apiUrl + `/organization-invoice-upload/upload`, data, {
      headers: {}
    });
  }

  getUploadList(userParam: string): Observable<IResponsePayload<IOrganizationUpload[]>> {
    const isExport = userParam.includes('salesData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this.http.get<IResponsePayload<any[]>>(this.apiUrl + '/organization-invoice-upload' + userParam, options);
  }

  updateInvoice(payload: Nullable<IUpdateOrganizationUpload>): Observable<IResponsePayload<undefined>> {
    return this.http.put<IResponsePayload<undefined>>(this.apiUrl + `/organization-invoice-upload/` + payload.id, payload, {
      headers: this.reqHeader
    });
  }
  deleteInvoice(id: number): Observable<IResponsePayload<undefined>> {
    return this.http.delete<IResponsePayload<undefined>>(this.apiUrl + `/organization-invoice-upload/` + id, {
      headers: this.reqHeader
    });
  }

  refreshInvoice(documentId: number): Observable<IResponsePayload<undefined>> {
    return this.http.get<IResponsePayload<undefined>>(`${this.apiUrl}/organization-invoice-upload/refreshInvoice/${documentId}`, {
      headers: this.reqHeader
    });
  }
}

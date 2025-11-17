import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IResponsePayload } from '../../shared/models/common.model';
import { Observable } from 'rxjs';
import { IXmlUploadHistory } from '../model/common.model';

@Injectable({
  providedIn: 'root'
})
export class AdminXmlService {
  _http = inject(HttpClient);
  apiUrl = environment.APIUrl;

  reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getXmlFileType(): Observable<IResponsePayload<{ key: string; value: string }[]>> {
    return this._http.get<IResponsePayload<{ key: string; value: string }[]>>(this.apiUrl + '/tally-xml/xmlFileType', { headers: this.reqHeader });
  }

  uploadXml(body: FormData): Observable<IResponsePayload<undefined>> {
    return this._http.post<IResponsePayload<undefined>>(this.apiUrl + '/tally-xml', body, { headers: {} });
  }

  getXmlUploadHistory(params: string): Observable<IResponsePayload<IXmlUploadHistory[]>> {
    return this._http.get<IResponsePayload<IXmlUploadHistory[]>>(this.apiUrl + '/tally-xml/xmlUploadHistory' + params, { headers: this.reqHeader });
  }
}

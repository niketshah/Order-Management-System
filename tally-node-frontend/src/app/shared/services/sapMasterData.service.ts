import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { Observable } from 'rxjs';
import { IResponsePayload, Nullable } from '../models/common.model';
import { IDeleteSapMasterData, IEditSapMasterData, ISapMasterData } from '../models/sapMasterData.model';

@Injectable({
  providedIn: 'root'
})
export class SapMasterDataService {
  apiUrl = environment.APIUrl;

  _http = inject(HttpClient);
  _localStorageService = inject(LocalStorageService);

  reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  uploadExcelMapping(data: FormData): Observable<IResponsePayload<unknown>> {
    return this._http.post<IResponsePayload<unknown>>(this.apiUrl + `/sap-master-data`, data, {
      headers: {}
    });
  }

  getMappedBranch(param: string): Observable<IResponsePayload<ISapMasterData[]>> {
    return this._http.get<IResponsePayload<ISapMasterData[]>>(`${this.apiUrl}/sap-master-data` + param, {
      headers: this.reqHeader
    });
  }

  bulkUpdate(body: Nullable<IEditSapMasterData>): Observable<IResponsePayload<undefined>> {
    return this._http.put<IResponsePayload<undefined>>(`${this.apiUrl}/sap-master-data/bulkUpdate?companyId=${this._localStorageService.getCompanyId()}`, body, {
      headers: this.reqHeader
    });
  }

  deleteSapMasterData(body: IDeleteSapMasterData): Observable<IResponsePayload<undefined>> {
    return this._http.delete<IResponsePayload<undefined>>(this.apiUrl + '/sap-master-data/', {
      body,
      headers: this.reqHeader
    });
  }
}

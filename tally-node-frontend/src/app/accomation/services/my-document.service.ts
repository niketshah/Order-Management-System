import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { IResponsePayload } from '../../shared/models/common.model';
import { EMyDocumentType, IDocumentGroupingType, IDocumentGroupListModel, IDocumentListFilterFormModel, IDocumentListModel } from '../../shared/models/myDocuments.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';
@Injectable({
  providedIn: 'root'
})
export class MyDocumentService {
  private readonly apiUrl = environment.APIUrl;
  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getDocumentGroups(type: EMyDocumentType, groupBy: IDocumentGroupingType): Observable<IResponsePayload<IDocumentGroupListModel[]>> {
    const companyId = this.localStorageService.getCompanyId();
    const url = `${this.apiUrl}/my-documents?type=${type}&companyId=${companyId}&groupBy=${groupBy}`;
    return this.http.get<IResponsePayload<IDocumentGroupListModel[]>>(url, {
      headers: this.reqHeader
    });
  }

  getDocumentList(tPayload: IDocumentListFilterFormModel): Observable<IResponsePayload<IDocumentListModel[]>> {
    const companyId = this.localStorageService.getCompanyId();
    let result = Object.keys(tPayload)
      .filter((key) => {
        const typedKey = key as keyof IDocumentListFilterFormModel;
        const value = tPayload[typedKey];
        return value !== null && value !== '';
      })
      .map((key) => {
        const typedKey = key as keyof IDocumentListFilterFormModel;
        if (tPayload[typedKey]) {
          return `${key}=${encodeURIComponent(tPayload[typedKey])}`;
        } else {
          return '';
        }
      })
      .join('&');
    const url = `${this.apiUrl}/my-documents/list?companyId=${companyId}&${result}`;
    return this.http.get<IResponsePayload<IDocumentListModel[]>>(url, {
      headers: this.reqHeader
    });
  }
}

import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AccomationOcrService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);
  private readonly _localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  accomationOcrJobProcessManually(tPayload: { jobId: number }): Observable<any> {
    const companyId = this._localStorageService.getCompanyId();
    return this.http.post(this.apiUrl + `/accomation-ocr/processManually?companyId=${companyId}`, tPayload, {
      headers: this.reqHeader
    });
  }

  accomationOcrJobProcessManuallyWithoutCompany(tPayload: { jobId: number }): Observable<any> {
    const companyId = this._localStorageService.getCompanyId();
    return this.http.post(this.apiUrl + `/accomation-ocr/processManually`, tPayload, {
      headers: this.reqHeader
    });
  }
}

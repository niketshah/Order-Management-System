import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { IGiveLedgerMasterAccess, ILedgerMasterAccessLogin } from '../models/ledger-master-access.model';
import { Observable } from 'rxjs';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';

@Injectable({
  providedIn: 'root'
})
export class LedgerMasterAccessService {
  http = inject(HttpClient);
  private readonly apiUrl = environment.APIUrl;
  private readonly localStorageService = inject(LocalStorageService);
  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  login(tPayload: Nullable<ILedgerMasterAccessLogin>): Observable<IResponsePayload<{ token: string; partyGUID: string; companyId: number }>> {
    return this.http.post<IResponsePayload<{ token: string; partyGUID: string; companyId: number }>>(`${this.apiUrl}/ledger-master-access/login`, tPayload, {
      headers: this.reqHeader
    });
  }

  giveLedgerMasterAccess(tPayload: Nullable<IGiveLedgerMasterAccess>): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<undefined>>(`${this.apiUrl}/ledger-master-access/giveLedgerMasterAccess?companyId=${companyId}`, tPayload, {
      headers: this.reqHeader
    });
  }
}

import { HttpClient, HttpHandler, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { IAddLedger, IUnSyncMasterLedgers } from '../../shared/models/addLedger.model';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';

@Injectable({
  providedIn: 'root'
})
export class LedgerMasterService {
  apiUrl = environment.APIUrl;
  http = inject(HttpClient);
  _localStorageService = inject(LocalStorageService);

  private reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  createLedgerMaster(data: Nullable<IAddLedger>) {
    const companyId = this._localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<undefined>>(
      `${this.apiUrl}/ledger-master/add`,
      { ...data, companyId },
      {
        headers: this.reqHeader
      }
    );
  }

  findAllUnSync() {
    const companyId = this._localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<IUnSyncMasterLedgers[]>>(`${this.apiUrl}/ledger-master/findAllUnSync?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }
}

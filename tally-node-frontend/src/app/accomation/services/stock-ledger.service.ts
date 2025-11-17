import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ICreateStockLedger, IUnSyncStockLedgers } from '../../shared/models/stockLedger.model';
import { IResponsePayload } from '../../shared/models/common.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';

@Injectable({
  providedIn: 'root'
})
export class StockLedgersService {
  apiUrl = environment.APIUrl;
  http = inject(HttpClient);
  private readonly _localStorageService = inject(LocalStorageService);

  private reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  createStockLedger(data: ICreateStockLedger) {
    return this.http.post<IResponsePayload<undefined>>(`${this.apiUrl}/stock-master/add`, data, {
      headers: this.reqHeader
    });
  }

  findAllUnSync() {
    const companyId = this._localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<IUnSyncStockLedgers[]>>(`${this.apiUrl}/stock-master/findAllUnSync?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }
}

import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { IOrderStockMasterCreate, IOrderStockMasters } from '../../shared/models/order-stock-master.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';

@Injectable({
  providedIn: 'root'
})
export class OrderStockMasterService {
  private readonly apiUrl = environment.APIUrl;
  _http = inject(HttpClient);
  _localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getAllOrderStockMaster(userParams: string) {
    const companyId = this._localStorageService.getCompanyId();
    if (userParams) userParams += `&companyId=${companyId}`;
    else userParams = `?companyId=${companyId}`;
    return this._http.get<IResponsePayload<IOrderStockMasters[]>>(this.apiUrl + '/order-stock-master' + userParams, {
      headers: this.reqHeader
    });
  }

  getOrderStockMaster(id: number) {
    const companyId = this._localStorageService.getCompanyId();
    return this._http.get<IResponsePayload<IOrderStockMasters>>(this.apiUrl + '/order-stock-master/' + id + `?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  createOrderStockMaster(payload: FormData | Nullable<IOrderStockMasterCreate>) {
    const companyId = this._localStorageService.getCompanyId();
    if (payload instanceof FormData) {
      payload.set('companyId', companyId?.toString() || '');
    } else {
      payload.companyId = companyId;
    }
    return this._http.post<IResponsePayload<undefined>>(this.apiUrl + '/order-stock-master', payload, { headers: payload instanceof FormData ? {} : this.reqHeader });
  }

  updateOrderStockMaster(id: number, payload: FormData | Nullable<IOrderStockMasterCreate>) {
    const companyId = this._localStorageService.getCompanyId();
    if (payload instanceof FormData) {
      payload.set('companyId', companyId?.toString() || '');
    } else {
      payload.companyId = companyId;
    }
    return this._http.put<IResponsePayload<undefined>>(this.apiUrl + '/order-stock-master/' + id, payload, { headers: payload instanceof FormData ? {} : this.reqHeader });
  }

  deleteOrderStockMaster(id: number) {
    return this._http.delete<IResponsePayload<undefined>>(this.apiUrl + '/order-stock-master/' + id, {
      headers: this.reqHeader
    });
  }
}

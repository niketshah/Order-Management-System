import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { Observable } from 'rxjs';
import { EInvoiceStatus, IResponsePayload, Nullable } from '../../shared/models/common.model';
import { IDeleteSale, IPushToReviewSale, ISale, ISales } from '../../shared/models/sales.model';
import { IBulkSales, ISaleDetails } from '../../shared/models/bulkSales.model';
import { IExcelMultipleUpdatePayload, SetDefaultAndMapManyExpSales } from '../../shared/models/excelMultipleUpdate.model';

@Injectable({
  providedIn: 'root'
})
export class SalesService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  uploadInvoice(data: FormData) {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post(this.apiUrl + `/sale/upload?companyId=${companyId}`, data, {
      headers: {}
    });
  }

  getSalesInboxData(userParam: string): Observable<IResponsePayload<ISales[]>> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`; // Add `&` for query string separation
    }

    const isExport = userParam.includes('salesData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this.http.get<IResponsePayload<ISales[]>>(this.apiUrl + '/sale' + userParam, options);
  }

  deleteSale(payload: IDeleteSale): Observable<IResponsePayload<undefined>> {
    return this.http.delete<IResponsePayload<undefined>>(this.apiUrl + '/sale/', {
      body: payload,
      headers: this.reqHeader
    });
  }

  updateStatus(payload: IPushToReviewSale): Observable<IResponsePayload<undefined>> {
    return this.http.put<IResponsePayload<undefined>>(this.apiUrl + `/sale/statusChange`, payload, {
      headers: this.reqHeader
    });
  }

  addSalesWithStatus(value: Nullable<ISale>, status: EInvoiceStatus): Observable<IResponsePayload<ISale>> {
    const companyId = this.localStorageService.getCompanyId();
    value = { ...value, processStatus: status };
    return this.http.post<IResponsePayload<ISale>>(`${this.apiUrl}/sale?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  getSalesById(saleId: string | number): Observable<IResponsePayload<ISale>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<ISale>>(`${this.apiUrl}/sale/${saleId}?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  updateSalesWithStatus(value: Nullable<ISale>, status: EInvoiceStatus): Observable<IResponsePayload<ISale>> {
    const companyId = this.localStorageService.getCompanyId();
    value = { ...value, processStatus: status };
    return this.http.put<IResponsePayload<ISale>>(`${this.apiUrl}/sale/${value.id}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  refreshInvoice(documentId: number): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<undefined>>(`${this.apiUrl}/sale/refreshInvoice/${documentId}?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  reUploadInvoice(salesId: number): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<undefined>>(`${this.apiUrl}/sale/reUploadInvoice/${salesId}?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  getSalesInboxBulkData(userParam: string): Observable<IResponsePayload<IBulkSales[]>> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`; // Add `&` for query string separation
    }

    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this.http.get<IResponsePayload<IBulkSales[]>>(this.apiUrl + '/sale/bulk' + userParam, options);
  }

  updateBulkSalesWithStatus(value: Nullable<IBulkSales>, status: EInvoiceStatus): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    value = { ...value, processStatus: status };
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/sale/bulk/${value.id}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  setDefaultValuesAndMapBulkSales(payload: SetDefaultAndMapManyExpSales): Observable<IResponsePayload<undefined>> {
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/sale/bulk/default`, payload, {
      headers: this.reqHeader
    });
  }

  partialSalesUpdate(value: Nullable<IBulkSales>) {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/sale/bulk/${value.id}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  salesItemUpdate(salesId: number, value: Nullable<ISaleDetails>) {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/sale/bulk/item/${salesId}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  updateManyBulkSales(payload: Partial<IExcelMultipleUpdatePayload>): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    payload = { ...payload.valueToUpdate, id: payload.id, companyId: companyId ?? 0 };
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/sale/bulk/update-many`, payload, {
      headers: this.reqHeader
    });
  }
}

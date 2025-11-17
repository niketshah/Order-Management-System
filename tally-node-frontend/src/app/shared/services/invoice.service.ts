import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LocalStorageService } from './localstorage.service';
import { IResponsePayload, Nullable } from '../models/common.model';
import { IDeleteInvoice, IInvoice, IInvoices } from '../models/invoice.model';
import { IBulkInvoice, IBulkInvoiceUpdate } from '../models/bulkInvoice.model';

import { IInvoiceMultipleUpdatePayload } from '../models/invoiceMultipleUpdate.model';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private apiUrl = environment.APIUrl;

  constructor(
    private http: HttpClient,
    private localStorageService: LocalStorageService
  ) {}

  private reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  private reqFileHeader = new HttpHeaders({
    Accept: 'application/pdf'
  });

  // List Invoice Data API
  getInvoiceInboxData(userParam: string): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`; // Add `&` for query string separation
    }

    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this.http.get<IResponsePayload<IInvoices[]>>(this.apiUrl + '/invoice' + userParam, options);
  }

  deleteInvoice(payload: IDeleteInvoice): Observable<IResponsePayload<undefined>> {
    return this.http.delete<IResponsePayload<undefined>>(this.apiUrl + '/invoice/', {
      body: payload,
      headers: this.reqHeader
    });
  }

  createInvoice(tPayload: Nullable<IInvoice>) {
    const companyId = this.localStorageService.getCompanyId(); // Get companyId
    const url = `${this.apiUrl}/invoice?companyId=${companyId}`;
    return this.http.post(url, tPayload, {
      headers: this.reqHeader
    });
  }

  getInvoiceById(invoiceId: string | number): Observable<IResponsePayload<IInvoice>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<IInvoice>>(`${this.apiUrl}/invoice/${invoiceId}?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  updateInvoice(value: Nullable<IInvoice>): Observable<IResponsePayload<IInvoice>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<IInvoice>>(`${this.apiUrl}/invoice/${value.id}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  downloadInvoiceById(id: number, fileType: string): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/invoice/downloadInvoice?invoiceId=${id}&companyId=${companyId}&fileType=${fileType}`;
    return this.http.get(url, {
      headers: this.reqFileHeader,
      responseType: 'blob'
    });
  }

  // Generate E-Way Bill API
  generateEWayBill(invoiceId: number, tPayload: Nullable<IInvoice>): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/invoice/generateEWayBill?invoiceId=${invoiceId}&companyId=${companyId}`;

    return this.http.post(url, tPayload, { headers: this.reqHeader });
  }

  // Preview E-Way Bill API
  previewEWayBill(invoiceId: number, tPayload: any): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/invoice/previewEWayBill?invoiceId=${invoiceId}&companyId=${companyId}`;

    return this.http.post(url, tPayload, { headers: this.reqFileHeader, responseType: 'blob' });
  }

  // Cancel E-Way Bill API
  cancelEWayBill(invoiceId: number): Observable<any> {
    const companyId = +(this.localStorageService.getCompanyId() ?? 0);
    const url = this.apiUrl + '/invoice/cancelEWayBill';

    return this.http.post(url, { invoiceId, companyId }, { headers: this.reqHeader });
  }

  // Get E-Way Bill Data API
  getEWayBill(eWayBillId: number): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/invoice/getEWayBill?eWayBillId=${eWayBillId}&companyId=${companyId}`;
    return this.http.get(url, { headers: this.reqHeader });
  }

  // Download/Print E-Way Bill API
  printEWayBill(eWayBillId: number, isShort: boolean, isGeneratedByIrn: boolean): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/invoice/printEWayBill?eWayBillId=${eWayBillId}&companyId=${companyId}&isShort=${isShort}&isGeneratedByIrn=${isGeneratedByIrn}`;
    return this.http.get(url, { headers: this.reqFileHeader, responseType: 'blob' });
  }

  // Download/Print E-Way Bill API
  printEInvoice(eInvoiceId: number): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/invoice/printEInvoice?eInvoiceId=${eInvoiceId}&companyId=${companyId}`;
    return this.http.get(url, { headers: this.reqFileHeader, responseType: 'blob' });
  }

  // Convert Invoice to Sales Invoice API
  convertInvoiceToSale(id: number): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/invoice/convertInvoiceToSale?invoiceId=${id}&companyId=${companyId}`;
    return this.http.post(url, {}, { headers: this.reqHeader });
  }

  // Multiple Delete E-Way Bill API
  deleteInvoiceTransaction(tPayload: IDeleteInvoice): Observable<any> {
    const url = this.apiUrl + `/invoice/deleteInvoiceTransaction`;
    return this.http.put(url, tPayload, { headers: this.reqHeader });
  }

  // Generate E-Invoice API
  generateEInvoice(invoiceId: number, tPayload: Nullable<IInvoice>): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/invoice/generateEInvoice?invoiceId=${invoiceId}&companyId=${companyId}`;

    return this.http.post(url, tPayload, { headers: this.reqHeader });
  }

  // Generate E-Way By IRN API
  generateEWayByIRN(invoiceId: number, tPayload: IInvoice): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/invoice/generateEWayByIRN?invoiceId=${invoiceId}&companyId=${companyId}`;

    return this.http.post(url, tPayload, { headers: this.reqHeader });
  }
  // Cancel With Delete E-Invoice API
  cancelEInvoice(invoiceId: number): Observable<any> {
    const companyId = +(this.localStorageService.getCompanyId() ?? 0);
    const url = this.apiUrl + '/invoice/cancelEInvoice';

    return this.http.post(url, { invoiceId, companyId }, { headers: this.reqHeader });
  }

  // Get E-Invoice Data API
  getEInvoiceData(eInvoiceId: number): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/invoice/getEInvoice?eInvoiceId=${eInvoiceId}&companyId=${companyId}`;
    return this.http.get(url, { headers: this.reqHeader });
  }

  // Get GSP JSON Response
  downloadGspResponseJson(params: string): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/invoice/downloadGspResponse?companyId=${companyId}&${params}`;
    return this.http.get(url, { headers: this.reqHeader });
  }

  // Get bill no sequence
  getBillNoSequence(tPayload: { voucherTypeGUID: string; voucherNumberSerial: string }): Observable<IResponsePayload<{ nextBillNo: number }>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<{ nextBillNo: number }>>(this.apiUrl + `/invoice/getBillNoSequence`, { ...tPayload, companyId }, { headers: this.reqHeader });
  }

  getInvoiceInboxBulkData(param: string): Observable<IResponsePayload<IBulkInvoice[]>> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && param) {
      param += `&companyId=${companyId}`;
    }

    const isExport = param.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this.http.get<IResponsePayload<IBulkInvoice[]>>(this.apiUrl + '/invoice/bulk' + param, options);
  }

  updateManyBulkInvoice(payload: Partial<IInvoiceMultipleUpdatePayload>): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    payload = { ...payload.valueToUpdate, id: payload.id, companyId: companyId ?? 0 };
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/invoice/bulk/update-many`, payload, {
      headers: this.reqHeader
    });
  }

  updateBulkInvoice(value: Nullable<IBulkInvoiceUpdate>): Observable<IResponsePayload<IInvoice>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<IInvoice>>(`${this.apiUrl}/invoice/bulk/${value.id}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }
}

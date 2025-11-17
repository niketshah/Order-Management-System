import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { EInvoiceStatus, IResponsePayload, Nullable } from '../../shared/models/common.model';
import { IDeleteExpense, IExpense, IExpenses, IPushToReview } from '../../shared/models/expense.model';
import { IBulkExpense, IExpenseDetails } from '../../shared/models/bulkExpense.model';
import { IExcelMultipleUpdatePayload, SetDefaultAndMapManyExpSales } from '../../shared/models/excelMultipleUpdate.model';

export enum fileType {
  IMAGE = 'image',
  PDF = 'pdf'
}

export enum pageType {
  SINGLE_PAGE = 'singlePage',
  MULTI_PAGE = 'multiplePage'
}

export enum invoiceType {
  SINGLE_INVOICE = 'singleInvoice',
  MULTIPLE_INVOICE = 'multipleInvoice'
}

export interface FileDetail {
  name: string;
  size: number;
  type: string;
  thumbnail?: string;
  pageCount?: number;
  fromPage?: number;
  toPage?: number;
  showRadioButtons?: boolean;
  invoiceType?: invoiceType;
  file: File;
  uploaded: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getExpenseInboxData(userParam: string): Observable<IResponsePayload<IExpenses[]>> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`; // Add `&` for query string separation
    }

    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this.http.get<IResponsePayload<IExpenses[]>>(this.apiUrl + '/expense' + userParam, options);
  }

  getExpenseInboxBulkData(userParam: string): Observable<IResponsePayload<IBulkExpense[]>> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`; // Add `&` for query string separation
    }

    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this.http.get<IResponsePayload<IBulkExpense[]>>(this.apiUrl + '/expense/bulk' + userParam, options);
  }

  uploadInvoice(data: FormData) {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post(this.apiUrl + `/expense/upload?companyId=${companyId}`, data, {
      headers: {}
    });
  }

  getExpenseById(expenseId: string | number): Observable<IResponsePayload<IExpense>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<IExpense>>(`${this.apiUrl}/expense/${expenseId}?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  activeInactive(id: number, status: string): Observable<IResponsePayload<null>> {
    const tPayload = {
      status,
      companyId: Number(this.localStorageService.getCompanyId())
    };
    return this.http.put<IResponsePayload<null>>(`${this.apiUrl}/expense/activeInactive/${id}`, tPayload, {
      headers: this.reqHeader
    });
  }

  updateStatus(tPayload: IPushToReview): Observable<IResponsePayload<undefined>> {
    return this.http.put<IResponsePayload<undefined>>(this.apiUrl + `/expense/statusChange`, tPayload, {
      headers: this.reqHeader
    });
  }

  deleteExpense(tPayload: IDeleteExpense) {
    return this.http.delete<IResponsePayload<undefined>>(this.apiUrl + '/expense/', {
      body: tPayload,
      headers: this.reqHeader
    });
  }

  addExpenseWithStatus(value: Nullable<IExpense>, status: EInvoiceStatus): Observable<IResponsePayload<IExpense>> {
    const companyId = this.localStorageService.getCompanyId();
    value = { ...value, processStatus: status };
    return this.http.post<IResponsePayload<IExpense>>(`${this.apiUrl}/expense?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  updateExpenseWithStatus(value: Nullable<IExpense>, status: EInvoiceStatus): Observable<IResponsePayload<IExpense>> {
    const companyId = this.localStorageService.getCompanyId();
    value = { ...value, processStatus: status };
    return this.http.put<IResponsePayload<IExpense>>(`${this.apiUrl}/expense/${value.id}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  refreshInvoice(documentId: number): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<undefined>>(`${this.apiUrl}/expense/refreshInvoice/${documentId}?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  reUploadInvoice(salesId: number): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<undefined>>(`${this.apiUrl}/expense/reUploadInvoice/${salesId}?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  updateBulkExpenseWithStatus(value: Nullable<IBulkExpense>, status: EInvoiceStatus): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    value = { ...value, processStatus: status };
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/expense/bulk/${value.id}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  partialExpenseUpdate(value: Nullable<IBulkExpense>) {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/expense/bulk/${value.id}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  expenseItemUpdate(expenseId: number, value: Nullable<IExpenseDetails>) {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/expense/bulk/item/${expenseId}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  updateManyBulkExpense(payload: Partial<IExcelMultipleUpdatePayload>): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    payload = { ...payload.valueToUpdate, id: payload.id, companyId: companyId ?? 0 };
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/expense/bulk/update-many`, payload, {
      headers: this.reqHeader
    });
  }

  setDefaultValuesAndMapBulkExpense(payload: SetDefaultAndMapManyExpSales): Observable<IResponsePayload<undefined>> {
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/expense/bulk/default`, payload, {
      headers: this.reqHeader
    });
  }
}

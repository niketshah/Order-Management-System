import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { IResponsePayload } from '../../shared/models/common.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { LocalStorageKey } from '../../shared/constant/localStorageKey.constant';

@Injectable({
  providedIn: 'root'
})
export class CommonService {
  private readonly apiUrl = environment.APIUrl;
  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  private expenseExcelMode: boolean = false;
  private salesExcelMode: boolean = false;
  private invoiceExcelMode: boolean = false;

  constructor() {
    this.expenseExcelMode = this.localStorageService.getItem(LocalStorageKey.IS_EXPENSE_BULK_MODE) ?? false;
    this.salesExcelMode = this.localStorageService.getItem(LocalStorageKey.IS_SALES_BULK_MODE) ?? false;
    this.invoiceExcelMode = this.localStorageService.getItem(LocalStorageKey.IS_INVOICE_BULK_MODE) ?? false;
  }

  getCredit() {
    let url = this.apiUrl + '/credit';
    const companyId = this.localStorageService.getCompanyId();
    if (companyId) {
      url += `?companyId=${companyId}`;
    }
    return this.http.get<{ data: number }>(url, {
      headers: this.reqHeader
    });
  }

  validateAgentCode(agentCode: string) {
    return this.http.get<IResponsePayload<{ isValid: boolean }>>(`${this.apiUrl}/agent-code/validate?code=${agentCode}`, {
      headers: this.reqHeader
    });
  }

  get isExpenseBulkMode(): boolean {
    return this.expenseExcelMode;
  }

  get isSalesBulkMode(): boolean {
    return this.salesExcelMode;
  }

  get isInvoiceBulkMode(): boolean {
    return this.invoiceExcelMode;
  }

  set isExpenseBulkMode(mode: boolean) {
    this.expenseExcelMode = mode;
    this.localStorageService.setItem(LocalStorageKey.IS_EXPENSE_BULK_MODE, mode);
    this.saveExcelMode();
  }

  set isSalesBulkMode(mode: boolean) {
    this.salesExcelMode = mode;
    this.localStorageService.setItem(LocalStorageKey.IS_SALES_BULK_MODE, mode);
    this.saveExcelMode();
  }

  set isInvoiceBulkMode(mode: boolean) {
    this.invoiceExcelMode = mode;
    this.localStorageService.setItem(LocalStorageKey.IS_INVOICE_BULK_MODE, mode);
    this.saveExcelMode();
  }

  saveExcelMode() {
    const companyId = this.localStorageService.getCompanyId();
    this.http
      .put<IResponsePayload<undefined>>(
        `${this.apiUrl}/company/bulkMode/${companyId}`,
        { expenseExcelMode: this.isExpenseBulkMode, salesExcelMode: this.isSalesBulkMode, invoiceExcelMode: this.isInvoiceBulkMode },
        {
          headers: this.reqHeader
        }
      )
      .subscribe();
  }
}

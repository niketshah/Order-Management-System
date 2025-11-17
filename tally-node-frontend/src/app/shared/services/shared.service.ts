import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LocalStorageService } from './localstorage.service';
import { LocalStorageKey } from '../constant/localStorageKey.constant';
import { CompanyListModel } from '../models/company.model';
import { Store } from '@ngrx/store';
import { SessionStorageService } from './session-storage.service';

interface Column {
  field: string;
  header: string;
}

export interface Config {
  display: boolean;
  apiUrl: string;
  detailsTableHeader: string;
  columns: Column[];
  audit: boolean;
  entityName: string;
  param: string;
}

export interface ChatConfig {
  display: boolean;
  entityName: string;
  id: any;
  type: string;
}

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  private apiUrl = environment.APIUrl;
  private chatbotApiUrl = environment.ChatBotUrl;
  private reqHeader = new HttpHeaders({ 'Content-Type': 'application/json' });

  showSelectCompanyDialogPopup: Subject<boolean> = new Subject();
  releaseSelectCompanyPopup: Subject<boolean> = new Subject();

  _store = inject(Store);
  _http = inject(HttpClient);
  _localStorageService = inject(LocalStorageService);
  _sessionStorageService = inject(SessionStorageService);

  getData(params: string): Observable<any> {
    return this.sendRequest(params, this.apiUrl);
  }

  auditHistoryData(params: string): Observable<any> {
    return this.sendRequest(params, `${this.apiUrl}/auth/auditHistory`);
  }

  sendMessage(body: any): Observable<any> {
    return this.sendPostRequest(body, '/comment-master');
  }

  getChatMessage(params: string): Observable<any> {
    return this.sendRequest(params, `${this.apiUrl}/comment-master`);
  }

  private sendRequest(params: string, url: string): Observable<any> {
    const companyId = this._localStorageService.getCompanyId();
    if (companyId) {
      params += `&companyId=${companyId}`; // Add `&` for query string separation
    }
    return this._http.get(url + params, { headers: this.reqHeader });
  }

  private sendPostRequest(body: any, endpoint: string): Observable<any> {
    return this._http.post(this.apiUrl + endpoint, body, {
      headers: this.reqHeader
    });
  }

  uploadFile(formData: FormData) {
    return this._http.post(this.apiUrl + `/file/upload`, formData, { headers: {} });
  }

  getFileBySignedUrl(signedUrl: string) {
    return this._http.post(this.apiUrl + `/file/getFileBySignedUrl`, { signedUrl }, { responseType: 'blob' });
  }

  onCompanySelect(company: CompanyListModel) {
    this._localStorageService.setItem(LocalStorageKey.COMPANY_ID, company.id);
    this._localStorageService.setItem(LocalStorageKey.COMPANY_NAME, company.businessName);
    this._localStorageService.setItem(LocalStorageKey.COMPANY_STATE, company.state);
    this._localStorageService.setItem(LocalStorageKey.IS_EXPENSE_BULK_MODE, company.expenseExcelMode);
    this._localStorageService.setItem(LocalStorageKey.IS_SALES_BULK_MODE, company.salesExcelMode);
    this._localStorageService.setItem(LocalStorageKey.IS_INVOICE_BULK_MODE, company.invoiceExcelMode);
    this._localStorageService.setTallyCompany(company.tallyCompany);
    this._sessionStorageService.clear();
    setTimeout(() => {
      window.location.reload();
    }, 100);
  }

  sendChatBotMessage(body: { query: string }): Observable<any> {
    return this._http.post(this.chatbotApiUrl + '/chat', body, { headers: this.reqHeader });
  }
}

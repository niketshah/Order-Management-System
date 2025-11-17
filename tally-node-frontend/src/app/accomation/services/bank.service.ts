import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import {
  IAddSetOffEntry,
  IBankSetOffConfig,
  IBankStatementData,
  IBankTransaction,
  IBulkUpdate,
  IDeleteBankTransaction,
  IGetSetOffEntry,
  IGetSettleAmtModel,
  IListBankMain,
  ISetOffEntry,
  ISetOffFormModel,
  ISetoffSettledAmt
} from '../../shared/models/bank.model';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { IPushToReview } from '../../shared/models/bank.model';

@Injectable({
  providedIn: 'root'
})
export class BankService {
  private readonly apiUrl = environment.APIUrl;
  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  // Manage Bank APIs

  addBank(data: object) {
    return this.http.post(this.apiUrl + '/bank', data, { headers: this.reqHeader });
  }

  getBank(userParam: string): Observable<IResponsePayload<IListBankMain[]>> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`; // Add `&` for query string separation
    } else if (companyId && !userParam) {
      userParam += `?companyId=${companyId}`;
    }
    return this.http.get<IResponsePayload<IListBankMain[]>>(this.apiUrl + '/bank' + userParam, { headers: this.reqHeader });
  }

  updateBank(bankId: number, data: object) {
    return this.http.put(this.apiUrl + '/bank/' + bankId, data, { headers: this.reqHeader });
  }

  deleteBankMain(id: number) {
    return this.http.delete(this.apiUrl + '/bank/' + id, { headers: this.reqHeader });
  }

  getBankUploadHistory(body: any): Observable<IResponsePayload<IBankStatementData[]>> {
    return this.http.post<IResponsePayload<IBankStatementData[]>>(this.apiUrl + '/bank/uploadHistory', body, {
      headers: this.reqHeader
    });
  }

  deleteBankUploadHistory(id: number) {
    return this.http.delete(this.apiUrl + '/bank/uploadHistory/' + id, {
      headers: this.reqHeader
    });
  }

  uploadStatement(data: object) {
    return this.http.post(this.apiUrl + `/bank/upload`, data, {
      headers: {}
    });
  }

  updateBankTransaction(id: number, data: Partial<IBankTransaction>) {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + `/bank-transaction/${id}?companyId=${companyId}`;
    return this.http.put<IResponsePayload<null>>(url, data, { headers: this.reqHeader });
  }

  deleteBankTransaction(tPayload: IDeleteBankTransaction) {
    return this.http.delete(this.apiUrl + '/bank-transaction/deleteBankTransaction', {
      body: tPayload,
      headers: this.reqHeader
    });
  }

  addRule(data: object) {
    return this.http.post(this.apiUrl + '/bank-rule', data, { headers: this.reqHeader });
  }

  getRule(userParam: string): Observable<any> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`; // Add `&` for query string separation
    }
    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };

    return this.http.get(this.apiUrl + '/bank-rule' + userParam, options);
  }

  updateRule(companyId: number, data: object) {
    return this.http.put(this.apiUrl + '/bank-rule/' + companyId, data, { headers: this.reqHeader });
  }

  deleteRule(id: number) {
    return this.http.delete(this.apiUrl + '/bank-rule/' + id, { headers: this.reqHeader });
  }

  // ------------ Bank Inbox ------------

  getBankTransaction(body: Object): Observable<IResponsePayload<IBankTransaction[]>> {
    return this.http.post<IResponsePayload<IBankTransaction[]>>(this.apiUrl + '/bank-transaction', body, {
      headers: this.reqHeader
    });
  }

  updateStatus(payload: IPushToReview) {
    return this.http.put(this.apiUrl + `/bank-transaction/statusChange`, payload, {
      headers: this.reqHeader
    });
  }

  updateBulk(payload: Nullable<IBulkUpdate>) {
    return this.http.put(this.apiUrl + `/bank-transaction/bulkUpdate`, payload, {
      headers: this.reqHeader
    });
  }

  // ------------ Set Off Entry ------------
  getSetOffEntry(bankTransactionId: number, userParam: string): Observable<IResponsePayload<IGetSetOffEntry[]>> {
    return this.http.get<IResponsePayload<IGetSetOffEntry[]>>(this.apiUrl + '/bank-set-off/' + bankTransactionId + userParam, { headers: this.reqHeader });
  }

  addSetOffEntry(bankTransactionId: number, userParam: string, body: { setOffList: IAddSetOffEntry[] }): Observable<IResponsePayload<null>> {
    return this.http.post<IResponsePayload<null>>(this.apiUrl + '/bank-set-off/' + bankTransactionId + userParam, body, { headers: this.reqHeader });
  }

  getSettledAmountEntry(tEntity: IGetSettleAmtModel[]) {
    const companyId = this.localStorageService.getCompanyId();
    const url = this.apiUrl + '/bank-set-off/getSettledAmt?companyId=' + companyId;
    return this.http.post<IResponsePayload<ISetoffSettledAmt[]>>(url, { ref: tEntity }, { headers: this.reqHeader });
  }

  // all set off delete by company id

  deleteAllSetOffByCompanyId(id: number) {
    return this.http.delete(this.apiUrl + '/bank-set-off/deleteSetOff/' + id, {
      headers: this.reqHeader
    });
  }

  // ------------ Split Entry ------------

  addSplitEntry(bankTransactionId: number, userParam: string, body: { splitEntryList: ISetOffEntry[] }): Observable<IResponsePayload<null>> {
    return this.http.post<IResponsePayload<null>>(this.apiUrl + '/bank-split-entry/' + bankTransactionId + userParam, body, { headers: this.reqHeader });
  }

  getSplitEntry(bankTransactionId: number, userParam: string): Observable<IResponsePayload<ISetOffEntry[]>> {
    return this.http.get<IResponsePayload<ISetOffEntry[]>>(this.apiUrl + '/bank-split-entry/' + bankTransactionId + userParam, { headers: this.reqHeader });
  }

  processSplitEntryExcel(data: FormData): Observable<IResponsePayload<Partial<ISetOffEntry>[]>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<Partial<ISetOffEntry>[]>>(this.apiUrl + `/bank-split-entry/upload?companyId=${companyId}`, data, {
      headers: {}
    });
  }

  // ---------------------- bank setoff config

  addBankSetOffConfig(data: Nullable<IBankSetOffConfig>): Observable<IResponsePayload<unknown>> {
    return this.http.post<IResponsePayload<unknown>>(this.apiUrl + '/company-config/bank-setoff', data, { headers: this.reqHeader });
  }
}

import { inject, Injectable } from '@angular/core';
import { IDeleteOrderApproval, IOrderApproval, IOrderApprovals } from '../models/order-approval.model';
import { Observable } from 'rxjs';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LocalStorageService } from '../../shared/services/localstorage.service';

@Injectable({
  providedIn: 'root'
})
export class OrderApprovalService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  addOrderApproval(value: Nullable<IOrderApproval>): Observable<IResponsePayload<IOrderApproval>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<IOrderApproval>>(`${this.apiUrl}/order-approval?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  updateOrderApproval(value: Nullable<IOrderApproval>): Observable<IResponsePayload<IOrderApproval>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<IOrderApproval>>(`${this.apiUrl}/order-approval/${value.id}?companyId=${companyId}`, value, {
      headers: this.reqHeader
    });
  }

  getOrderApprovalById(orderApprovalId: string | number): Observable<IResponsePayload<IOrderApproval>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<IOrderApproval>>(`${this.apiUrl}/order-approval/${orderApprovalId}?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  getOrderApprovalInboxData(userParam: string): Observable<IResponsePayload<IOrderApprovals[]>> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`; // Add `&` for query string separation
    }

    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this.http.get<IResponsePayload<IOrderApprovals[]>>(this.apiUrl + '/order-approval' + userParam, options);
  }

  deleteOrderApproval(tPayload: IDeleteOrderApproval) {
    return this.http.delete<IResponsePayload<undefined>>(this.apiUrl + '/order-approval/', {
      body: tPayload,
      headers: this.reqHeader
    });
  }
}

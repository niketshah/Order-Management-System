import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { EExpenseApprovalProcessStatus, IResponsePayload, Nullable } from '../../shared/models/common.model';
import {
  IApproved,
  ICreateExpenseApproval,
  IDeleteExpenseApproval,
  IExpenseApproval,
  IExpenseApprovals,
  IPendingApproval,
  IUpdateExpenseApprovalStatus
} from '../../shared/models/expenseApproval.model';

@Injectable({
  providedIn: 'root'
})
export class ExpenseApprovalService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getExpenseApprovalData(userParam: string): Observable<IResponsePayload<IExpenseApprovals[]>> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`; // Add `&` for query string separation
    }

    const isExport = userParam.includes('exportData=true');
    const options = {
      headers: this.reqHeader,
      responseType: isExport ? ('blob' as 'json') : 'json'
    };
    return this.http.get<IResponsePayload<IExpenseApprovals[]>>(this.apiUrl + '/expense-approval' + userParam, options).pipe(
      map((response: IResponsePayload<IExpenseApprovals[]>) => {
        if (response.data && response.data.length) {
          response.data = response.data.map((item: IExpenseApprovals) => {
            const approvedBy = this.parseApprovedBy(item.approvedBy) as IApproved[];
            const pendingApprovers = this.parseApprovedBy(item.pendingApprovers) as IPendingApproval[];
            return {
              ...item,
              isEditable:
                (item.processStatus === EExpenseApprovalProcessStatus.SAVED ||
                  item.processStatus === EExpenseApprovalProcessStatus.UPLOADED ||
                  item.processStatus === EExpenseApprovalProcessStatus.DUPLICATE) &&
                approvedBy.length === 0,
              pendingApprovers: pendingApprovers,
              approvedBy: approvedBy,
              pendingApproverNames: pendingApprovers.map((i) => i.name).join(', '),
              approvedByNames: approvedBy.map((i) => i.name).join(', ')
            };
          });
        }
        return response;
      })
    );
  }

  uploadInvoice(data: FormData) {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post(this.apiUrl + `/expense-approval/upload?companyId=${companyId}`, data, {
      headers: {}
    });
  }

  addManuallyInvoice(data: FormData) {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<undefined>>(this.apiUrl + `/expense-approval?companyId=${companyId}`, data, {
      headers: {}
    });
  }

  getExpenseApprovalById(expenseApprovalId: string | number): Observable<IResponsePayload<IExpenseApproval>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<IExpenseApproval>>(`${this.apiUrl}/expense-approval/${expenseApprovalId}?companyId=${companyId}`, {
      headers: this.reqHeader
    });
  }

  updateExpense(tPayload: Nullable<ICreateExpenseApproval>): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/expense-approval/${tPayload.id}?companyId=${companyId}`, tPayload, {
      headers: this.reqHeader
    });
  }

  updateStatus(id: number, tPayload: IUpdateExpenseApprovalStatus): Observable<IResponsePayload<undefined>> {
    return this.http.put<IResponsePayload<undefined>>(this.apiUrl + `/expense-approval/statusChange/` + id, tPayload, {
      headers: this.reqHeader
    });
  }

  deleteExpenseApproval(tPayload: IDeleteExpenseApproval) {
    return this.http.delete<IResponsePayload<undefined>>(this.apiUrl + '/expense-approval/', {
      body: tPayload,
      headers: this.reqHeader
    });
  }

  private parseApprovedBy(value: string | IApproved[] | IPendingApproval[]): IApproved[] | IPendingApproval[] {
    try {
      if (!value) return [];
      return typeof value === 'string' ? JSON.parse(value) : value;
    } catch {
      return [];
    }
  }
}

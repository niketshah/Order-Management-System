import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { IResponsePayload } from '../../shared/models/common.model';
import { IExpenseApprovalDashboardData } from '../../shared/models/expenseApprovalDashboard.model';

@Injectable({
  providedIn: 'root'
})
export class ExpenseApprovalDashboardService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getCategoryWiseData(params: string) {
    if (params) {
      params += '&companyId=' + this.localStorageService.getCompanyId();
    } else {
      params += '?companyId=' + this.localStorageService.getCompanyId();
    }
    return this.http.get<IResponsePayload<IExpenseApprovalDashboardData[]>>(this.apiUrl + '/expense-approval-dashboard/category-wise' + params, { headers: this.reqHeader });
  }
}

import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { IResponsePayload, Nullable } from '../../shared/models/common.model';
import { Observable } from 'rxjs';
import { IRuleCreate } from '../../shared/models/expenseRule.model';
import { IRules } from '../../shared/models/rules.model';

@Injectable({
  providedIn: 'root'
})
export class RulesService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  addRules(value: Nullable<IRuleCreate>): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<undefined>>(
      `${this.apiUrl}/expense-rule`,
      { ...value, companyId },
      {
        headers: this.reqHeader
      }
    );
  }

  getAllRules(userParam: string): Observable<IResponsePayload<IRules[]>> {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`;
    }
    return this.http.get<IResponsePayload<IRules[]>>(this.apiUrl + '/expense-rule' + userParam, { headers: this.reqHeader });
  }

  getRule(id: number): Observable<IResponsePayload<IRules>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<IRules>>(`${this.apiUrl}/expense-rule/${id}?companyId=${companyId}`, { headers: this.reqHeader });
  }

  updateRule(value: Partial<Nullable<IRuleCreate>>): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<undefined>>(
      `${this.apiUrl}/expense-rule/${value.id}?companyId=${companyId}`,
      { ...value, companyId },
      {
        headers: this.reqHeader
      }
    );
  }

  deleteRule(id: number): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.delete<IResponsePayload<undefined>>(`${this.apiUrl}/expense-rule/${id}?companyId=${companyId}`, { headers: this.reqHeader });
  }
}

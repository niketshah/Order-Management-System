import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { ICategory, ICreateCategory, ICreateCategoryPayload } from '../../shared/models/category.model';
import { Observable } from 'rxjs';
import { EStatus, IResponsePayload, Nullable } from '../../shared/models/common.model';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private readonly apiUrl = environment.APIUrl;

  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  addCategory(value: Nullable<ICreateCategoryPayload>): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<undefined>>(
      `${this.apiUrl}/expense-category`,
      { ...value, companyId },
      {
        headers: this.reqHeader
      }
    );
  }

  updateCategory(payload: Nullable<ICreateCategoryPayload>) {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<undefined>>(`${this.apiUrl}/expense-category/${payload.id}?companyId=${companyId}`, payload, {
      headers: this.reqHeader
    });
  }

  getAllCategories(userParam: string): Observable<IResponsePayload<ICategory[]>> {
    const companyId = this.localStorageService.getCompanyId();
    if (userParam) {
      userParam += `&companyId=${companyId}`;
    } else {
      userParam += `?companyId=${companyId}`;
    }
    return this.http.get<IResponsePayload<ICategory[]>>(this.apiUrl + '/expense-category' + userParam, { headers: this.reqHeader });
  }

  getMasterCategories(): Observable<IResponsePayload<ICategory[]>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<ICategory[]>>(`${this.apiUrl}/expense-category?companyId=${companyId}&status=${EStatus.ACTIVE}`, { headers: this.reqHeader });
  }

  getCategory(id: number): Observable<IResponsePayload<ICategory>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.get<IResponsePayload<ICategory>>(`${this.apiUrl}/expense-category/${id}?companyId=${companyId}`, { headers: this.reqHeader });
  }

  activeInActiveCategory(id: number, status: EStatus): Observable<IResponsePayload<undefined>> {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.put<IResponsePayload<undefined>>(
      `${this.apiUrl}/expense-category/${id}/status?companyId=${companyId}`,
      { status },
      {
        headers: this.reqHeader
      }
    );
  }
}

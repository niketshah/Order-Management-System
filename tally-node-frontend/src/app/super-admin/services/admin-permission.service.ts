import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../shared/services/auth.service';
import { IPermission, IPermissionStore } from '../../shared/models/permission.model';
import { IResponsePayload } from '../../shared/models/common.model';

interface Permission {
  formName: string;
  operationName: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AdminPermissionService {
  private readonly apiUrl = environment.APIUrl;

  http = inject(HttpClient);
  authService = inject(AuthService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getAdminPermission(): Observable<IResponsePayload<IPermissionStore>> {
    return this.http.post<IResponsePayload<IPermissionStore>>(this.apiUrl + '/permission/getAdminUserPermission', {
      headers: this.reqHeader
    });
  }

  hasPermission(permissions: IPermission[], formName: string, operation: string): boolean {
    return permissions.some((permission) => permission.formName === formName && permission.operationName.includes(operation));
  }

  hasPermissionInList(permissions: IPermission[], formNames: Set<string>, operation: string): boolean {
    return permissions.some((p) => formNames.has(p.formName) && p.operationName.includes(operation));
  }
}

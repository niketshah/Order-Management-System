import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../shared/services/auth.service';
import { IPermission, IPermissionResponse, IPermissionStore } from '../../shared/models/permission.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { IResponsePayload } from '../../shared/models/common.model';

interface Permission {
  formName: string;
  operationName: string[];
}

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private readonly apiUrl = environment.APIUrl;

  http = inject(HttpClient);
  authService = inject(AuthService);
  _localStorageService = inject(LocalStorageService);

  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getPermission(): Observable<IResponsePayload<IPermissionResponse>> {
    const companyId = this._localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<IPermissionResponse>>(
      this.apiUrl + '/permission/getUserPermission',
      { companyId },
      {
        headers: this.reqHeader
      }
    );
  }

  getPermissions(): Observable<IPermissionStore> {
    return this.getPermission().pipe(
      map((response) => ({
        permissions: response.data.rolePermissions.map((permission) => ({
          formName: permission.module?.name,
          operationName: permission.operation.map((op) => op.operation.name)
        })),
        modules: response.moduleNames
      })),
      catchError((error) => {
        console.error('Permission fetch error', error);
        throw error;
      })
    );
  }

  hasPermission(permissions: IPermission[], formName: string, operation: string): boolean {
    return permissions.some((permission) => permission.formName === formName && permission.operationName.includes(operation));
  }

  hasPermissionInList(permissions: IPermission[], formNames: Set<string>, operation: string): boolean {
    return permissions.some((p) => formNames.has(p.formName) && p.operationName.includes(operation));
  }
}

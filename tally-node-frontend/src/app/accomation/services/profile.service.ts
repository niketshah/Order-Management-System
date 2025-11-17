import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = environment.APIUrl;

  constructor(private http: HttpClient) {}

  private reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getUserProfile(): Observable<any> {
    return this.http.get(this.apiUrl + '/users/getUserProfile', {
      headers: this.reqHeader
    });
  }

  getUserPlanHistory(): Observable<any> {
    return this.http.get(this.apiUrl + '/plan/getPlanHistory', {
      headers: this.reqHeader
    });
  }
}

export interface UserDataResponse {
  id: number;
  displayName: string;
  email: string;
  number: string;
  status: string;
  organizationId: OrganizationModel;
  userCompany: any[];
  userTypeId: UserTypeModel;
  userRoles: UserRoleModel[];
}
export interface OrganizationModel {
  id: number;
  name: string;
  createdByUser: {
    displayName: string;
  };
}
export interface OrganizationModel {
  id: number;
  companyId: CompanyIdModel;
}
export interface CompanyIdModel {
  id: number;
  businessName: string;
}
export interface UserTypeModel {
  name: string;
}
export interface UserRoleModel {
  id: number;
  status: string;
  roleId: RoleModel;
}
export interface RoleModel {
  id: number;
  name: string;
}

import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LocalStorageKey } from '../constant/localStorageKey.constant';
import { LocalStorageService } from './localstorage.service';
import { Router } from '@angular/router';
import { CommonConstant } from '../constant/common.constant';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = environment.APIUrl;

  registrationData: any = {};

  private readonly http = inject(HttpClient);
  private readonly _localStorageService = inject(LocalStorageService);
  private readonly router = inject(Router);

  setToken(token: string): void {
    this._localStorageService.setItem(LocalStorageKey.ACCESS_TOKEN, token);
  }

  getToken(): string | null {
    return this._localStorageService.getItem(LocalStorageKey.ACCESS_TOKEN);
  }

  removeToken(): void {
    this._localStorageService.removeItem(LocalStorageKey.ACCESS_TOKEN);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  clearStorageData(): void {
    const appName = this._localStorageService.getAppName();
    sessionStorage.clear();
    this._localStorageService.clear();
    this._localStorageService.setAppName(appName);
  }

  loginUser(loginParam: any) {
    return this.http.post(this.apiUrl + '/auth/login', loginParam, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  logOutHistory(token: string) {
    return this.http.post(
      this.apiUrl + '/auth/logout',
      { token: this.getToken() },
      {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        })
      }
    );
  }

  userType() {
    return this.http.get(this.apiUrl + '/lookup/userType', {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  registerLeads(userParam: any) {
    return this.http.post(this.apiUrl + '/lead', userParam, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  updateLeads(id: any, userParam: any) {
    // return of(LeadResponseData);
    return this.http.put(this.apiUrl + '/lead/' + id, userParam, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  getIndustry() {
    return this.http.get(this.apiUrl + '/lookup/industry', {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  getPlan(userParam: string) {
    return this.http.get(this.apiUrl + '/lookup/plan' + userParam, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  registerLeadDetails(userParam: any) {
    return this.http.post(this.apiUrl + '/lead/leadDetail', userParam, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  sendOtp(userParam: any) {
    return this.http.post(this.apiUrl + '/lead/sendOtp', userParam, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  registerUser(userParam: any) {
    return this.http.post(this.apiUrl + '/auth/register', userParam, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  getStoredData(): any {
    return this.registrationData ? this.registrationData : null;
  }

  addStoredData(name: string, item: any): void {
    const data = this.getStoredData();
    data[name] = item;
    sessionStorage.setItem('formValue', data);
  }

  removeData(): void {
    sessionStorage.clear();
  }

  forgotPasswordSendOtp(userParam: any) {
    return this.http.post(this.apiUrl + '/auth/forgotPassword/sendOtp', userParam, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  forgotPasswordVerifyOtp(userParam: any) {
    return this.http.post(this.apiUrl + '/auth/forgotPassword/verifyOtp', userParam, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  forgotPasswordChange(userParam: any) {
    return this.http.post(this.apiUrl + '/auth/forgotPassword/changePassword', userParam, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  changePassword(changePasswordParam: any) {
    return this.http.post(this.apiUrl + '/auth/changePassword', changePasswordParam, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json; charset=utf-8'
      })
    });
  }

  navigateToLoginPage() {
    const appName = this._localStorageService.getAppName();
    switch (appName) {
      case CommonConstant.APP_NAME.PUBLIC_ORDER_APPROVAL:
        this.router.navigate(['/publicAuth']);
        break;
      default:
        this.router.navigate(['/']);
        break;
    }
  }
}

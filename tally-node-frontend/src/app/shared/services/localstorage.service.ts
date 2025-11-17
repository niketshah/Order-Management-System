import { inject, Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { LocalStorageKey } from '../constant/localStorageKey.constant';
import { ITallyCompanyModel, State } from '../models/company.model';
import { JwtHelperService } from '@auth0/angular-jwt';
import { CommonConstant } from '../constant/common.constant';
@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {
  _jwtHelper = inject(JwtHelperService);

  private storageSubject = new Subject<{ key: string; value: string | null }>();
  private decodedToken = null;

  private parseJsonFunc(value: string): any {
    try {
      return JSON.parse(value);
    } catch (error) {
      return value;
    }
  }

  // Observable to watch storage changes
  watchStorage(): Observable<{ key: string; value: string | null }> {
    return this.storageSubject.asObservable();
  }

  // Set item in local storage and notify subscribers if value changes
  setItem(key: string, value: any): void {
    const currentValue = this.getItem(key);
    if (currentValue !== value) {
      value = JSON.stringify(value);
      localStorage.setItem(key, value);
      this.storageSubject.next({ key, value });
    }
  }

  // Get item from local storage with optional parsing for JSON
  getItem<T = string>(key: string): T | null {
    const value = localStorage.getItem(key);
    return value ? (this.parseJsonFunc(value) as T) : null;
  }

  clear() {
    for (var k in window.localStorage) {
      if (k == LocalStorageKey.EMAIL || k == LocalStorageKey.PASSWORD) continue;
      delete window.localStorage[k];
    }
    this.decodedToken = null;
  }

  // Specifically retrieve the company ID (com_id) from local storage
  getCompanyId(): number | null {
    return this.getItem(LocalStorageKey.COMPANY_ID);
  }

  // Remove item from local storage and notify subscribers
  removeItem(key: string): void {
    localStorage.removeItem(key);
    this.storageSubject.next({ key, value: null });
  }

  setTallyCompany(tallyCompany: ITallyCompanyModel | undefined) {
    this.setItem(LocalStorageKey.TALL_COMPANY, tallyCompany);
  }

  getTallyCompany(): ITallyCompanyModel | null {
    return this.getItem(LocalStorageKey.TALL_COMPANY);
  }

  getUserType(): string {
    const decodedToken = this.getDecodedToken();
    const userType = decodedToken.token?.userType;
    return userType;
  }

  getUserRole(): string {
    const decodedToken = this.getDecodedToken();
    const role = decodedToken.token?.role;
    return role;
  }

  getUserId(): string {
    const decodedToken = this.getDecodedToken();
    const userId = decodedToken.token?.userId;
    return userId;
  }

  getOrganizationId(): string {
    const decodedToken = this.getDecodedToken();
    const organizationId = decodedToken.token?.organizationId;
    return organizationId;
  }

  getUserEmail(): string {
    const decodedToken = this.getDecodedToken();
    const email = decodedToken.token?.email;
    return email;
  }

  getUserTypeId(): string {
    const decodedToken = this.getDecodedToken();
    const userTypeId = decodedToken.token?.userTypeId;
    return userTypeId;
  }

  isSapOrganization(): boolean {
    const decodedToken = this.getDecodedToken();
    const isSapOrganization = decodedToken.token?.isSapOrganization;
    return !!isSapOrganization;
  }

  private getDecodedToken(): any {
    if (this.decodedToken) {
      return this.decodedToken;
    } else {
      const token = this.getItem(LocalStorageKey.ACCESS_TOKEN);
      this.decodedToken = this._jwtHelper.decodeToken(token as string);
      return this.decodedToken;
    }
  }

  getCompanyState() {
    return this.getItem<State>(LocalStorageKey.COMPANY_STATE);
  }

  getAppName() {
    return this.getItem<string>(LocalStorageKey.APP_NAME) || CommonConstant.APP_NAME.ACCOMATION;
  }

  setAppName(appName: string) {
    this.setItem(LocalStorageKey.APP_NAME, appName);
  }

  getPartyGUID() {
    return this.getItem<string>(LocalStorageKey.PARTY_GUID);
  }

  setPartyGUID(partyGUID: string) {
    this.setItem(LocalStorageKey.PARTY_GUID, partyGUID);
  }
}

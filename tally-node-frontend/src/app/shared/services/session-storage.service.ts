import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { SessionStorageKey } from '../constant/sessionStorageKey.constant';

@Injectable({
  providedIn: 'root'
})
export class SessionStorageService {
  private storageSubject = new Subject<{ key: string; value: string | null }>();

  private parseJsonFunc(value: string): any {
    try {
      return JSON.parse(value);
    } catch (error) {
      return value;
    }
  }

  // Set item in local storage and notify subscribers if value changes
  setItem(key: string, value: any): void {
    const currentValue = this.getItem(key);
    if (currentValue !== value) {
      value = JSON.stringify(value);
      sessionStorage.setItem(key, value);
      this.storageSubject.next({ key, value });
    }
  }

  // Get item from local storage with optional parsing for JSON
  getItem<T = string>(key: string): T | null {
    const value = sessionStorage.getItem(key);
    return value ? (this.parseJsonFunc(value) as T) : null;
  }

  clear() {
    sessionStorage.clear();
  }

  getBankId(): number | null {
    return this.getItem(SessionStorageKey.BANK_ID);
  }

  getBankStatementId(): number | null {
    return this.getItem(SessionStorageKey.BANK_STATEMENT_ID);
  }
}

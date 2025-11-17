import { initializeApp } from '@firebase/app';
import { getAnalytics, logEvent } from '@firebase/analytics';
import { EFirebaseAnalyticEvent } from '../models/firebase.model';
import { inject, Injectable, isDevMode } from '@angular/core';
import { LocalStorageService } from '../services/localstorage.service';
import { LocalStorageKey } from '../constant/localStorageKey.constant';
import { environment } from '../../../environments/environment';

@Injectable()
export class FirebaseUtilityService {
  private readonly _localStorageService = inject(LocalStorageService);
  private readonly app = !isDevMode() ? initializeApp(environment.firebase) : null;
  private readonly analytics = this.app ? getAnalytics(this.app) : null;

  constructor() {}

  logCustomEvents(event: EFirebaseAnalyticEvent, data: any = {}) {
    if (this.analytics) {
      logEvent(this.analytics, event, { ...data, ...this.getUserData() });
    }
  }

  logLoginEvent() {
    if (this.analytics) {
      logEvent(this.analytics, 'login', { method: 'web', ...this.getUserData() });
    }
  }

  logSignupEvent() {
    if (this.analytics) {
      logEvent(this.analytics, 'sign_up', { method: 'web', ...this.getUserData() });
    }
  }

  private getUserData() {
    return {
      companyId: this._localStorageService.getCompanyId(),
      companyName: this._localStorageService.getItem(LocalStorageKey.COMPANY_NAME),
      userType: this._localStorageService.getUserType(),
      organizationId: this._localStorageService.getOrganizationId(),
      userId: this._localStorageService.getUserId(),
      userEmail: this._localStorageService.getUserEmail()
    };
  }
}

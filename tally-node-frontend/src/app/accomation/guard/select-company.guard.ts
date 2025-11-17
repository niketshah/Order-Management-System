import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { SharedService } from '../../shared/services/shared.service';
import { LocalStorageKey } from '../../shared/constant/localStorageKey.constant';

export const selectCompanyGuard: CanActivateFn = (route, state) => {
  const _localStorageService = inject(LocalStorageService);
  const _sharedService = inject(SharedService);
  if (_localStorageService.getItem(LocalStorageKey.COMPANY_ID)) {
    _sharedService.showSelectCompanyDialogPopup.next(false);
    return true;
  } else {
    _sharedService.showSelectCompanyDialogPopup.next(true);
    return _sharedService.releaseSelectCompanyPopup;
  }
};

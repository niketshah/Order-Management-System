import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LocalStorageKey } from '../../shared/constant/localStorageKey.constant';

export const checkPlanGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const isActivePlan = localStorage.getItem(LocalStorageKey.IS_EXPIRE_PLAN);

  if (isActivePlan === 'true') {
    router.navigate(['plan/upgrade-plan']);
    return false;
  } else {
    return true;
  }
};

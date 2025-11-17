import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AdminCommonService } from '../services/admin-common.service';

export const adminAuthGuard: CanActivateFn = (route, state) => {
  const commonService = inject(AdminCommonService);
  const isSuperAdmin = commonService.isSuperAdmin();
  if (isSuperAdmin) {
    return true;
  } else {
    return false;
  }
};

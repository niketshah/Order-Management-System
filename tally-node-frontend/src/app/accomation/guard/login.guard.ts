import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { JwtHelperService } from '@auth0/angular-jwt';
import { userTypes } from '../../shared/models/common.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { CommonConstant } from '../../shared/constant/common.constant';

export const loginGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const _authService = inject(AuthService);
  const _localStorageService = inject(LocalStorageService);
  const _jwtHelper = inject(JwtHelperService);
  const token = _authService.getToken();

  if (token) {
    const appName = _localStorageService.getAppName();
    if (CommonConstant.APP_NAME.PUBLIC_ORDER_APPROVAL === appName) {
      return router.navigate(['public']);
    } else {
      const decodedToken = _jwtHelper.decodeToken(token as string);
      if (decodedToken.token?.userType === userTypes.SUPER_ADMIN || decodedToken.token?.userType === userTypes.AGENT) {
        return router.navigate(['super-admin']);
      } else {
        return router.navigate(['dashboard']);
      }
    }
  } else {
    return true;
  }
};

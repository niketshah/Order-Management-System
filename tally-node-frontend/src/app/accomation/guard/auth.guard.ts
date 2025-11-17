import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const _authService = inject(AuthService);

  if (_authService.getToken()) {
    return true;
  } else {
    _authService.navigateToLoginPage();
    return false;
  }
};

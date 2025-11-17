import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  if (req.url.includes('amazonaws.com')) {
    return next(req);
  }

  const token = authService.getToken();

  const modifiedReq = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
          'Cache-Control': 'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
          Pragma: 'no-cache',
          Expires: '0'
        }
      })
    : req;

  return next(modifiedReq).pipe(
    catchError((error) => {
      /** Handle Unauthorize */
      if (error.status === 401) {
        authService.navigateToLoginPage();
        authService.clearStorageData();
      }
      return throwError(() => error);
    })
  );
};

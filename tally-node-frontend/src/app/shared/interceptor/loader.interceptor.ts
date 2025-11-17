import { HttpInterceptorFn } from '@angular/common/http';
import { LoaderService } from '../services/loader.service';
import { inject } from '@angular/core';
import { finalize } from 'rxjs/operators';

let requestCount = 0;
export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
  const loaderService = inject(LoaderService);
  requestCount++;
  loaderService.show();
  return next(req).pipe(
    finalize(() => {
      requestCount = Math.max(0, requestCount - 1);
      if (requestCount === 0) {
        loaderService.hide();
      }
    })
  );
};

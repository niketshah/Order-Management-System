import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, ErrorHandler, importProvidersFrom, isDevMode } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter, withEnabledBlockingInitialNavigation, withInMemoryScrolling } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { appRoutes } from './app.routes';
import Preset from './preset';
import { JwtModule } from '@auth0/angular-jwt';
import { HashLocationStrategy, LocationStrategy, PathLocationStrategy } from '@angular/common';
import { authInterceptor } from './app/shared/interceptor/auth.interceptor';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { LocalStorageKey } from './app/shared/constant/localStorageKey.constant';
import { stateConfig } from './app/state/state.config';
import { loaderInterceptor } from './app/shared/interceptor/loader.interceptor';
import { GlobalErrorHandler } from './app/shared/error-handler/globle-error-handler';

export const appConfig: ApplicationConfig = {
  providers: [
    importProvidersFrom(
      JwtModule.forRoot({
        config: {
          tokenGetter: () => {
            return localStorage.getItem(LocalStorageKey.ACCESS_TOKEN);
          }
        }
      })
    ),
    { provide: LocationStrategy, useClass: isDevMode() ? HashLocationStrategy : PathLocationStrategy },
    provideHttpClient(withInterceptors([loaderInterceptor, authInterceptor])),
    provideRouter(appRoutes, withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }), withEnabledBlockingInitialNavigation()),
    provideAnimationsAsync(),
    providePrimeNG({ theme: { preset: Preset, options: { darkModeSelector: 'none' } } }),
    ...stateConfig,
    provideStoreDevtools({ maxAge: 25, logOnly: isDevMode() }),
    { provide: ErrorHandler, useClass: GlobalErrorHandler }
  ]
};

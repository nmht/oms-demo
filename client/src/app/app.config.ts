import {
  ApplicationConfig,
  provideZoneChangeDetection,
  importProvidersFrom,
  isDevMode,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { routes } from './app.routes';
import { icons } from './icons-provider';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { en_US, provideNzI18n } from 'ng-zorro-antd/i18n';
import { registerLocaleData } from '@angular/common';
import en from '@angular/common/locales/en';
import { FormsModule } from '@angular/forms';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/auth/auth.interceptor';

import { storeReducer } from './core/state/store/store.reducer';
import { platformReducer } from './core/state/platform/platform.reducer';
import { masterStatusReducer } from './core/state/master-status/master-status.reducer';
import { StoreEffects } from './core/state/store/store.effects';
import { PlatformEffects } from './core/state/platform/platform.effects';
import { MasterStatusEffects } from './core/state/master-status/master-status.effects';

registerLocaleData(en);

export const BACKEND_URI =
  (window as any).env?.BACKEND_URI || 'http://localhost:3000';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideNzIcons(icons),
    provideNzI18n(en_US),
    importProvidersFrom(FormsModule),
    provideAnimations(),
    provideHttpClient(withInterceptors([authInterceptor])),

    // NgRx
    provideStore({
      store: storeReducer,
      platform: platformReducer,
      masterStatus: masterStatusReducer,
    }),
    provideEffects(StoreEffects, PlatformEffects, MasterStatusEffects),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
  ],
};

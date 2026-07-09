import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpEvent,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.getAccessToken();

  let authReq = req;
  // Do not add the Authorization header to the login request
  if (token && !req.url.includes('/auth/login')) {
    authReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  return next(authReq).pipe(
    tap({
      error: (err) => {
        // 401 Unauthorized: clear tokens and redirect to login
        if (err.status === 401) {
          auth.clearTokens();
          const redirectUrl = router.url || '/';
          router.navigate(['/login'], {
            queryParams: { redirect: redirectUrl },
          });
        }
        // 403 Forbidden: let the component handle (show empty table + error toast)
        // Do not clear tokens or redirect here so UI can present a proper message
      },
    })
  );
};

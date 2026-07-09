import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';

// Guard rules:
// - If route is login and user is authenticated => redirect to dashboard
// - If route is protected (all except login) and user not authenticated => redirect to login with redirect param
export const authGuard: CanActivateFn = (route, state): boolean | UrlTree => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const isAuth = auth.isAuthenticated();
  const isLoginRoute = state.url === '/login' || state.url.startsWith('/login');

  if (isLoginRoute) {
    if (isAuth) {
      return router.parseUrl('/dashboard');
    }
    return true;
  }

  // All other routes require auth
  if (!isAuth) {
    return router.createUrlTree(['/login'], {
      queryParams: { redirect: state.url },
    });
  }

  return true;
};

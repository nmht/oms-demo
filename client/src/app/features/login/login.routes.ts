import { Routes } from '@angular/router';
import { LoginComponent } from './login.component';
import { authGuard } from '../../core/auth/auth.guard';

export const LOGIN_ROUTES: Routes = [
  { path: '', component: LoginComponent, canActivate: [authGuard] },
];

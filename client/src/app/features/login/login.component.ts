import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzMessageService, NzMessageModule } from 'ng-zorro-antd/message';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { HttpClient } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/auth/auth.service';
import { StoreActions } from '../../core/state/store/store.actions';
import { MasterStatusActions } from '../../core/state/master-status/master-status.actions';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.less'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzCardModule,
    NzMessageModule,
    NzIconModule,
    NzDividerModule,
  ],
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  private redirectUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private message: NzMessageService,
    private http: HttpClient,
    private authService: AuthService,
    private ngrxStore: Store,
  ) {
    this.loginForm = this.fb.group({
      email: ['admin@example.com', [Validators.required, Validators.email]],
      password: ['password123', [Validators.required, Validators.minLength(6)]],
    });

    this.route.queryParamMap.subscribe((params) => {
      this.redirectUrl = params.get('redirect');
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const { email, password } = this.loginForm.value;
      this.http
        .post<any>(`${environment.authApiUrl}/auth/login`, {
          email,
          pwd: password,
          from: environment.hubName,
        })
        .subscribe({
          next: (res) => {
            // Expecting { success, result: { token, user, refreshToken }, message }
            if (res && res.success && res.result && res.result.token) {
              this.authService.setTokens(
                res.result.token,
                res.result.refreshToken
              );
              const user = res.result.user;
              const storeRole =
                user.roles && user.roles['Store'] ? user.roles['Store'] : null;

              const userData = {
                ...user,
                id: user._id, // Map _id to id for consistency
                // Prefer API-provided role object; fallback to computed storeRole
                role: user.role ?? storeRole,
              };

              this.authService.setUserData(userData);

              // Dispatch NgRx actions to load global state
              this.ngrxStore.dispatch(StoreActions.loadInitStore());
              this.ngrxStore.dispatch(MasterStatusActions.loadMasterStatuses());

              this.message.success(res.message || 'Login successful!');
              const target = this.redirectUrl || '/dashboard';
              this.router.navigateByUrl(target);
            } else {
              this.message.error(
                res?.message || 'Invalid response from server'
              );
            }
            this.isLoading = false;
          },
          error: (err) => {
            this.isLoading = false;
            this.message.error(
              err?.error?.message ||
                'Login failed. Please check your credentials.'
            );
          },
        });
    } else {
      Object.values(this.loginForm.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsTouched();
        }
      });
    }
  }
}

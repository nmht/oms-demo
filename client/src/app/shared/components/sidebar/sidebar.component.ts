import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMessageModule } from 'ng-zorro-antd/message';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { AuthService } from '../../../core/auth/auth.service';
import { StoreService, Store } from '../../../core/services/store.service';
import { StoreSwitcherComponent } from '../store-switcher/store-switcher.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NzIconModule,
    NzMenuModule,
    NzLayoutModule,
    NzMessageModule,
    StoreSwitcherComponent,
    NzAvatarModule,
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.less',
})
export class SidebarComponent implements OnInit, OnDestroy {
  currentUser: any | null = null;
  currentStore: Store | null = null;
  isUserMenuOpen = false;
  private hideMenuTimer: any = null;
  isCmsOpen = false;

  private destroy$ = new Subject<void>();

  onUserEnter() {
    if (this.hideMenuTimer) {
      clearTimeout(this.hideMenuTimer);
      this.hideMenuTimer = null;
    }
    this.isUserMenuOpen = true;
  }

  onUserLeave() {
    if (this.hideMenuTimer) {
      clearTimeout(this.hideMenuTimer);
    }
    this.hideMenuTimer = setTimeout(() => (this.isUserMenuOpen = false), 150);
  }

  onMenuEnter() {
    if (this.hideMenuTimer) {
      clearTimeout(this.hideMenuTimer);
      this.hideMenuTimer = null;
    }
    this.isUserMenuOpen = true;
  }

  onMenuLeave() {
    if (this.hideMenuTimer) {
      clearTimeout(this.hideMenuTimer);
    }
    this.hideMenuTimer = setTimeout(() => (this.isUserMenuOpen = false), 150);
  }

  constructor(
    private authService: AuthService,
    private storeService: StoreService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Check if user is logged in and get user data
    this.currentUser = this.authService.getUserData();

    // Subscribe to current store changes
    this.storeService.currentStore$
      .pipe(takeUntil(this.destroy$))
      .subscribe((store) => {
        this.currentStore = store;
      });

    // Auto-open CMS if current route belongs to it
    const path = this.router.url.split('?')[0];
    if (path === '/blogs' || path === '/store-identities') {
      this.isCmsOpen = true;
    }
  }

  get formattedEmail(): string {
    if (this.currentUser && this.currentUser.email) {
      return `@${this.currentUser.email.split('@')[0]}`;
    }
    return '';
  }

  ngOnDestroy(): void {
    if (this.hideMenuTimer) {
      clearTimeout(this.hideMenuTimer);
      this.hideMenuTimer = null;
    }
    this.destroy$.next();
    this.destroy$.complete();
  }

  navigate(path: string): void {
    this.router.navigate([path]);
  }

  logout(): void {
    this.authService.clearTokens();
    this.router.navigate(['/login']);
  }
}

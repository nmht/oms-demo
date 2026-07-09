import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzMessageService, NzMessageModule } from 'ng-zorro-antd/message';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { StoreService, Store } from '../../../core/services/store.service';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-store-switcher',
  standalone: true,
  imports: [
    CommonModule,
    NzDrawerModule,
    NzIconModule,
    NzAvatarModule,
    NzButtonModule,
    NzTagModule,
    NzDividerModule,
    NzMessageModule,
    NzSpinModule,
    ScrollingModule,
  ],
  templateUrl: './store-switcher.component.html',
  styleUrls: ['./store-switcher.component.less'],
})
export class StoreSwitcherComponent implements OnInit, OnDestroy {
  isDrawerVisible = false;
  currentStore: Store | null = null;
  paginatedStores: Store[] = [];
  currentPage = 1;
  totalPages = 1;
  totalStores = 0;
  loadingStores = false;
  private readonly limit = 10;
  private destroy$ = new Subject<void>();

  constructor(
    public storeService: StoreService,
    private authService: AuthService,
    private message: NzMessageService
  ) {}

  ngOnInit(): void {
    // Subscribe to current store changes
    this.storeService.currentStore$
      .pipe(takeUntil(this.destroy$))
      .subscribe((store: any) => {
        this.currentStore = store;
      });

    // The userStores$ subscription is no longer needed for the drawer list
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  openStoreSwitcher(): void {
    this.isDrawerVisible = true;
    this.paginatedStores = [];
    this.currentPage = 1;
    this.loadStores();
  }

  loadStores(): void {
    if (
      !this.isDrawerVisible ||
      this.loadingStores ||
      this.currentPage > this.totalPages
    ) {
      return;
    }

    this.loadingStores = true;
    this.storeService
      .fetchUserStores(this.currentPage, this.limit)
      .subscribe((response: any) => {
        this.paginatedStores = [...this.paginatedStores, ...response.data];
        this.totalPages = response.totalPages;
        this.totalStores = response.total;
        this.currentPage++;
        this.loadingStores = false;
      });
  }

  closeStoreSwitcher(): void {
    this.isDrawerVisible = false;
  }

  selectStore(store: Store): void {
    if (store.id === this.currentStore?.id) {
      this.closeStoreSwitcher();
      return;
    }

    this.storeService.selectStore(store);
    this.message.success(`Switched to ${store.name}`);
    this.closeStoreSwitcher();
  }

  isCurrentStore(store: Store): boolean {
    return store.id === this.currentStore?.id;
  }

  getStoreStatusColor(status: Store['status']): string {
    return this.storeService.getStoreStatusColor(status);
  }

  getStoreStatusText(status: Store['status']): string {
    return this.storeService.getStoreStatusText(status);
  }

  formatCurrency(amount: number): string {
    return this.storeService.formatCurrency(amount);
  }

  getRelativeTime(dateString: string): string {
    return this.storeService.getRelativeTime(dateString);
  }

  getStoreTags(tags: string): string[] {
    if (!tags) {
      return [];
    }
    return tags
      .split(',')
      .map((t) => t.replace(/#/g, '').trim())
      .filter((t) => t);
  }

  onScroll(): void {
    this.loadStores();
  }

  toggleFavorite(store: Store): void {
    const newPreferredStatus = !store.is_preferred;

    // Optimistically update the UI
    store.is_preferred = newPreferredStatus;

    this.storeService
      .updateStoreFlags(store.id, { is_preferred: newPreferredStatus })
      .subscribe({
        next: () => {
          this.message.success(
            `Store ${
              newPreferredStatus ? 'added to' : 'removed from'
            } favorites.`
          );
          // If the currently active store is the one being toggled, update it as well
          if (this.currentStore && this.currentStore.id === store.id) {
            this.currentStore.is_preferred = newPreferredStatus;
          }
        },
        error: (err: any) => {
          // Revert the optimistic update on error
          store.is_preferred = !newPreferredStatus;
          this.message.error('Failed to update favorite status.');
          console.error('Error updating favorite status:', err);
        },
      });
  }
}

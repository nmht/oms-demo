import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzSkeletonModule } from 'ng-zorro-antd/skeleton';
import { NzAlertModule } from 'ng-zorro-antd/alert';

import { StoreService, Store, Shop } from '../../core/services/store.service';
import { RefreshButtonComponent } from '../../shared/components/refresh-button/refresh-button.component';
import { Platform } from '../../types';

@Component({
  selector: 'app-shops',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzTableModule,
    NzButtonModule,
    NzIconModule,
    NzTagModule,
    NzInputModule,
    NzToolTipModule,
    NzEmptyModule,
    NzSkeletonModule,
    NzAlertModule,
    RefreshButtonComponent,
  ],
  templateUrl: './shops.component.html',
  styleUrls: ['./shops.component.less'],
})
export class ShopsComponent implements OnInit, OnDestroy {
  currentStore: Store | null = null;
  shops: Shop[] = [];
  filteredShops: Shop[] = [];
  loading = false;
  searchValue = '';
  platformEntities: Record<string, Platform> = {};

  pageIndex = 1;
  pageSize = 10;

  private destroy$ = new Subject<void>();

  constructor(private storeService: StoreService) {}

  /** Delegates to the platform entities populated by the NgRx store. */
  getPlatformName(platformId: string): string {
    if (!platformId) return '—';
    return this.platformEntities[platformId]?.name || platformId;
  }

  ngOnInit(): void {
    // Reactively subscribe to the NgRx platform entities so the view
    // re-renders automatically whenever new platforms are upserted into the store.
    this.storeService.platformEntities$
      .pipe(takeUntil(this.destroy$))
      .subscribe((entities) => {
        console.log('Platform entities in state:', entities);
        this.platformEntities = entities;
      });

    // React to current store changes (including initial value from BehaviorSubject)
    this.storeService.currentStore$
      .pipe(takeUntil(this.destroy$))
      .subscribe((store) => {
        this.currentStore = store;
        this.searchValue = '';
        this.pageIndex = 1;

        if (!store) {
          this.shops = [];
          this.filteredShops = [];
          return;
        }

        // If the store already carries shops (e.g. loaded via fetchStoreDetails),
        // use them immediately to avoid an extra HTTP call.
        if (store.shops && store.shops.length > 0) {
          this.shops = store.shops;
          this.filteredShops = [...store.shops];
          this.fetchMissingPlatforms(store.shops);
        } else {
          // Store was loaded from /users/me/assigned-stores which does not embed shops.
          // Fetch shops via the safe method that has NO global side-effects.
          this.fetchShops(store._id);
        }
      });
  }

  /**
   * Determines which platform IDs referenced by the shop list are NOT yet in
   * the NgRx store, then dispatches a targeted fetch for only those missing ones.
   * This keeps the global state lean — we never over-fetch.
   */
  private fetchMissingPlatforms(shops: Shop[]): void {
    const neededIds = [...new Set(shops.map((s) => s.platform_id).filter(Boolean))];
    const missingIds = neededIds.filter((id) => !this.platformEntities[id]);
    if (missingIds.length > 0) {
      this.storeService.fetchPlatforms(missingIds).pipe(takeUntil(this.destroy$)).subscribe();
    }
  }

  /** Refresh shops explicitly (bound to the Refresh button). */
  loadShops(): void {
    if (!this.currentStore) return;
    this.fetchShops(this.currentStore._id);
  }

  private fetchShops(storeId: string): void {
    this.loading = true;
    // fetchStoreShops() is a safe read-only call â€” it does NOT touch
    // currentStoreSubject so it cannot cause a "No Active Store" loop.
    this.storeService
      .fetchStoreShops(storeId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (shopList) => {
          console.log('Shops loaded:', shopList);
          this.shops = shopList;
          this.filteredShops = [...shopList];
          this.loading = false;
          // Fetch only the platforms that are actually referenced by this shop list
          this.fetchMissingPlatforms(shopList);
        },
        error: () => {
          this.loading = false;
        },
      });
  }

  private applySearch(): void {
    const q = this.searchValue.trim().toLowerCase();
    if (!q) {
      this.filteredShops = [...this.shops];
      return;
    }
    this.filteredShops = this.shops.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        this.getPlatformName(s.platform_id).toLowerCase().includes(q)
    );
  }

  search(): void {
    this.applySearch();
    this.pageIndex = 1;
  }

  clearSearch(): void {
    this.searchValue = '';
    this.filteredShops = [...this.shops];
    this.pageIndex = 1;
  }

  onPageIndexChange(index: number): void {
    this.pageIndex = index;
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 1;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, take } from 'rxjs/operators';
import { Store as NgrxStore } from '@ngrx/store';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { MasterStatus, Platform } from '../../types';

// ── Domain interfaces (kept public so existing imports still work) ──────────

export interface Shop {
  _id: string;
  code: string;
  name: string;
  platform_id: string;
}

export interface Store {
  _id: string;
  id: string;
  code: string;
  desc: string;
  name: string;
  tags: string;
  shops: Shop[];
  logo?: string;
  status?: 'active' | 'inactive' | 'pending';
  createdDate?: string;
  lastActivity?: string;
  totalProducts?: number;
  totalOrders?: number;
  monthlyRevenue?: number;
  is_preferred?: boolean;
  is_latest_operated?: boolean;
}

export interface PaginatedStoresResponse {
  data: Store[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserStoreAssignment {
  userId: string;
  storeIds: string[];
  defaultStoreId: string;
}

// ── NgRx action / selector imports ─────────────────────────────────────────

import { StoreActions } from '../state/store/store.actions';
import { selectCurrentStore, selectUserStores, selectInitStore } from '../state/store/store.selectors';
import { PlatformActions } from '../state/platform/platform.actions';
import { selectAllPlatforms, selectPlatformEntities } from '../state/platform/platform.selectors';
import { MasterStatusActions } from '../state/master-status/master-status.actions';
import { selectAllMasterStatuses } from '../state/master-status/master-status.selectors';

// ───────────────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class StoreService {

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private ngrxStore: NgrxStore,
  ) {}

  // ── Store state observables (facade over NgRx selectors) ─────────────────

  get currentStore$(): Observable<Store | null> {
    return this.ngrxStore.select(selectCurrentStore);
  }

  get userStores$(): Observable<Store[]> {
    return this.ngrxStore.select(selectUserStores);
  }

  get initStore$(): Observable<any | null> {
    return this.ngrxStore.select(selectInitStore);
  }

  getCurrentStore(): Store | null {
    let value: Store | null = null;
    this.ngrxStore.select(selectCurrentStore).pipe(take(1)).subscribe((s) => (value = s));
    return value;
  }

  getInitStore(): any | null {
    let value: any = null;
    this.ngrxStore.select(selectInitStore).pipe(take(1)).subscribe((s) => (value = s));
    return value;
  }

  // ── Store mutations ──────────────────────────────────────────────────────

  selectStore(store: Store): void {
    this.ngrxStore.dispatch(StoreActions.selectStore({ store }));
  }

  setUserStores(stores: Store[]): void {
    this.ngrxStore.dispatch(StoreActions.setUserStores({ stores }));
  }

  clearCurrentStore(): void {
    this.ngrxStore.dispatch(StoreActions.clearCurrentStore());
  }

  switchToStore(storeId: string): boolean {
    let stores: Store[] = [];
    this.ngrxStore.select(selectUserStores).pipe(take(1)).subscribe((s) => (stores = s));
    const store = stores.find((s) => s.id === storeId);
    if (store) { this.selectStore(store); return true; }
    return false;
  }

  // ── Init store ───────────────────────────────────────────────────────────

  fetchInitStore(): Observable<any | null> {
    this.ngrxStore.dispatch(StoreActions.loadInitStore());
    return this.ngrxStore.select(selectInitStore);
  }

  // ── Platform cache (facade over NgRx) ───────────────────────────────────

  get platforms$(): Observable<Platform[]> {
    return this.ngrxStore.select(selectAllPlatforms);
  }

  get platformEntities$(): Observable<Record<string, Platform>> {
    return this.ngrxStore.select(selectPlatformEntities) as Observable<Record<string, Platform>>;
  }

  getPlatforms(): Platform[] {
    let value: Platform[] = [];
    this.ngrxStore.select(selectAllPlatforms).pipe(take(1)).subscribe((p) => (value = p));
    return value;
  }

  getPlatformName(platformId: string): string {
    if (!platformId) return '—';
    let entities: Record<string, Platform> = {};
    this.ngrxStore.select(selectPlatformEntities).pipe(take(1)).subscribe((e) => (entities = e as any));
    return entities[platformId]?.name ?? platformId;
  }

  fetchPlatforms(ids?: string[], limit?: number): Observable<Platform[]> {
    this.ngrxStore.dispatch(PlatformActions.loadPlatforms({ ids, limit }));
    return this.ngrxStore.select(selectAllPlatforms);
  }

  // ── Master status cache (facade over NgRx) ───────────────────────────────

  get masterStatuses$(): Observable<MasterStatus[]> {
    return this.ngrxStore.select(selectAllMasterStatuses);
  }

  getMasterStatuses(): MasterStatus[] {
    let value: MasterStatus[] = [];
    this.ngrxStore.select(selectAllMasterStatuses).pipe(take(1)).subscribe((s) => (value = s));
    return value;
  }

  getMasterStatusesByCategory(category: string): MasterStatus[] {
    return this.getMasterStatuses().filter((s) => s.category === category && s.isActive);
  }

  fetchMasterStatuses(): Observable<MasterStatus[]> {
    this.ngrxStore.dispatch(MasterStatusActions.loadMasterStatuses());
    return this.ngrxStore.select(selectAllMasterStatuses);
  }

  // ── HTTP methods (kept for components that call them directly) ────────────

  fetchStoreDetails(storeId: string): Observable<Store | null> {
    return this.http.get<any>(`${environment.apiUrl}/stores/${storeId}`).pipe(
      map((response) => {
        if (response && response.success && response.result) {
          const store = { ...response.result, id: response.result._id };
          this.ngrxStore.dispatch(StoreActions.selectStore({ store }));
          return store as Store;
        }
        return null;
      }),
      catchError((error) => {
        console.error('API error fetching store details:', error);
        this.clearCurrentStore();
        return of(null);
      })
    );
  }

  fetchStoreShops(storeId: string): Observable<Shop[]> {
    return this.http.get<any>(`${environment.apiUrl}/stores/${storeId}/shops`).pipe(
      map((response) => {
        if (response && response.success && response.result) {
          const resultData = Array.isArray(response.result)
            ? response.result
            : response.result.data;
          return (resultData || []) as Shop[];
        }
        return [] as Shop[];
      }),
      catchError((error) => {
        console.error('API error fetching store shops:', error);
        return of([] as Shop[]);
      })
    );
  }

  getUserStores(): Store[] {
    let value: Store[] = [];
    this.ngrxStore.select(selectUserStores).pipe(take(1)).subscribe((s) => (value = s));
    return value;
  }

  fetchUserStores(
    page = 1,
    limit = 10,
    sort = '-@is_preferred,-@is_latest_operated,name'
  ): Observable<PaginatedStoresResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('sort', sort);

    return this.http
      .get<any>(`${environment.apiUrl}/users/me/assigned-stores`, { params })
      .pipe(
        map((response) => {
          const resultData =
            response &&
            response.result &&
            (Array.isArray(response.result) ? response.result : response.result.data);

          if (response && response.success && Array.isArray(resultData)) {
            const stores = resultData.map((s: any) => ({ ...s, id: s._id }));
            return { data: stores, total: stores.length, page, limit, totalPages: 1 };
          }
          throw new Error(response?.message || 'Failed to fetch user stores');
        }),
        catchError((error) => {
          console.error('API error fetching user stores:', error);
          return of({ data: [], total: 0, page: 1, limit: 10, totalPages: 0 });
        })
      );
  }

  updateStoreFlags(
    storeId: string,
    flags: { is_preferred?: boolean; is_latest_operated?: boolean }
  ): Observable<any> {
    return this.http.patch(
      `${environment.apiUrl}/users/me/assigned-stores/${storeId}/flags`,
      flags
    );
  }

  // ── Utility helpers ──────────────────────────────────────────────────────

  getStoreStatusColor(status: Store['status']): string {
    switch (status) {
      case 'active': return '#52c41a';
      case 'inactive': return '#ff4d4f';
      case 'pending': return '#faad14';
      default: return '#d9d9d9';
    }
  }

  getStoreStatusText(status: Store['status']): string {
    switch (status) {
      case 'active': return 'Active';
      case 'inactive': return 'Inactive';
      case 'pending': return 'Pending';
      default: return 'Unknown';
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  }

  getRelativeTime(dateString: string): string {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  }
}

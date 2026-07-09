import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StoreService } from '../../core/services/store.service';
import { ApiResponse, MasterStatus, PaginatedResponse, FailResponse } from '../../types';

export interface OrderItem {
  product_id: string;
  product_name: string;
  product_image?: string;
  quantity: number;
  price: number;
  total?: number;
}

export interface Order {
  _id?: string;
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;         // driven by ORDER_STATUS master data
  paymentStatus: string;  // driven by PAYMENT_STATUS master data
  shippingAddress: string;
  orderDate: Date;
  estimatedDelivery?: Date;
  trackingNumber?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderStat {
  count: number;
  percentage: number;
  isIncrease: boolean;
}

export interface OrderStatistics {
  total: OrderStat;
  shipped: OrderStat;
  processing: OrderStat;
  failed: OrderStat;
}

@Injectable({
  providedIn: 'root'
})
export class OrdersService {
  constructor(
    private http: HttpClient,
    private storeService: StoreService
  ) {}

  private getStoreId(): string | null {
    const store = this.storeService.getCurrentStore();
    return store?._id || null;
  }

  /** Returns the ORDER_STATUS list from the global master-status cache. */
  getOrderStatuses(): MasterStatus[] {
    return this.storeService.getMasterStatusesByCategory('ORDER_STATUS');
  }

  /** Returns the PAYMENT_STATUS list from the global master-status cache. */
  getPaymentStatuses(): MasterStatus[] {
    return this.storeService.getMasterStatusesByCategory('PAYMENT_STATUS');
  }

  getOrders(page: number = 1, limit: number = 10): Observable<
    PaginatedResponse<Order> | FailResponse
  > {
    const storeId = this.getStoreId();
    if (!storeId) {
      return of({
        success: false,
        message: 'Please select a store first',
      });
    }
    return this.http.get<PaginatedResponse<Order> | FailResponse>(
      `${environment.apiUrl}/store/${storeId}/orders`,
      { params: { page, limit } as any }
    );
  }

  getOrderStatistics(): Observable<ApiResponse<OrderStatistics>> {
    const storeId = this.getStoreId();
    if (!storeId) {
      return of({
        success: false,
        message: 'No store selected',
        result: {
          total: { count: 0, percentage: 0, isIncrease: true },
          shipped: { count: 0, percentage: 0, isIncrease: true },
          processing: { count: 0, percentage: 0, isIncrease: true },
          failed: { count: 0, percentage: 0, isIncrease: true }
        }
      });
    }
    return this.http.get<ApiResponse<OrderStatistics>>(`${environment.apiUrl}/store/${storeId}/orders/statistics`);
  }

  addOrder(payload: any): Observable<ApiResponse<any>> {
    const storeId = this.getStoreId();
    if (!storeId) {
      return of({ success: false, message: 'Please select a store first', result: null });
    }
    return this.http.post<ApiResponse<any>>(`${environment.apiUrl}/store/${storeId}/orders`, payload);
  }
}

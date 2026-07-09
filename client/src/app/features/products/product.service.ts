import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../types';
import { StoreService } from '../../core/services/store.service';

export interface ProductCategory {
  _id?: string;
  name: string;
}

export interface Product {
  _id?: string;
  name: string;
  description?: string;
  price: number;
  category?: ProductCategory[];
  stock?: number;
  image?: string;
  status?: 'active' | 'inactive';
  createdAt?: Date;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private http: HttpClient, private storeService: StoreService) { }

  private getStoreId(): string | null {
    const store = this.storeService.getCurrentStore();
    return store?._id || store?.id || null;
  }

  private storeUrl(): string | null {
    const storeId = this.getStoreId();
    if (!storeId) return null;
    return `${environment.apiUrl}/store/${storeId}/products`;
  }

  getProducts(
    page: number = 1,
    limit: number = 10
  ): Observable<
    ApiResponse<{
      items: Product[];
      total: number;
      page: number;
      pages: number;
    }>
  > {
    const url = this.storeUrl();
    if (!url) {
      return of({
        success: false,
        message: 'Please select a store first',
        result: { items: [], total: 0, page: 1, pages: 1 },
      });
    }
    return this.http
      .get<
        ApiResponse<{
          items: Product[];
          total: number;
          page: number;
          pages: number;
        }>
      >(url, { params: { page, limit } as any })
      .pipe(
        catchError((error) =>
          of({
            success: false,
            message: error?.message || 'Failed to load products',
            result: { items: [], total: 0, page: 1, pages: 1 },
          })
        )
      );
  }

  getProductCategories(
    page = 1,
    limit = 10
  ): Observable<
    ApiResponse<{
      items: ProductCategory[];
      total: number;
      page: number;
      pages: number;
    }>
  > {
    return this.http
      .get<
        ApiResponse<{
          items: ProductCategory[];
          total: number;
          page: number;
          pages: number;
        }>
      >(`${environment.apiUrl}/product-categories`, {
        params: { page, limit } as any,
      })
      .pipe(
        catchError((error) =>
          of({
            success: false,
            message: error?.message || 'Failed to load product categories',
            result: { items: [], total: 0, page: 1, pages: 1 },
          })
        )
      );
  }

  getProduct(id: string): Observable<ApiResponse<Product>> {
    const url = this.storeUrl();
    if (!url) {
      return of({ success: false, message: 'Please select a store first' });
    }
    return this.http
      .get<ApiResponse<Product>>(`${url}/${id}`)
      .pipe(
        catchError((error) =>
          of({
            success: false,
            message: error?.message || 'Failed to load product',
          })
        )
      );
  }

  createProduct(product: Product): Observable<ApiResponse<Product>> {
    const url = this.storeUrl();
    if (!url) {
      return of({ success: false, message: 'Please select a store first' });
    }
    return this.http
      .post<ApiResponse<Product>>(url, product)
      .pipe(
        catchError((error) =>
          of({
            success: false,
            message: error?.message || 'Failed to create product',
          })
        )
      );
  }

  updateProduct(
    id: string,
    product: Product
  ): Observable<ApiResponse<Product>> {
    const url = this.storeUrl();
    if (!url) {
      return of({ success: false, message: 'Please select a store first' });
    }
    return this.http
      .put<ApiResponse<Product>>(`${url}/${id}`, product)
      .pipe(
        catchError((error) =>
          of({
            success: false,
            message: error?.message || 'Failed to update product',
          })
        )
      );
  }

  deleteProduct(id: string): Observable<ApiResponse<any>> {
    const url = this.storeUrl();
    if (!url) {
      return of({ success: false, message: 'Please select a store first' });
    }
    return this.http
      .delete<ApiResponse<any>>(`${url}/${id}`)
      .pipe(
        catchError((error) =>
          of({
            success: false,
            message: error?.message || 'Failed to delete product',
          })
        )
      );
  }
}

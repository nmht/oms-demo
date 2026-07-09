import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Coupon {
  _id?: string;
  code: string;
  description?: string;
  discountType: 'percentage' | 'fixed' | 'free_shipping';
  discountValue: number;
  minimumOrderAmount?: number;
  expirationDate?: Date;
  usageLimit?: number;
  timesUsed?: number;
  status: 'active' | 'inactive' | 'expired';
  createdAt?: Date;
  updatedAt?: Date;
}

@Injectable({ providedIn: 'root' })
export class CouponService {
  private apiUrl = `${environment.apiUrl}/coupons`;

  // Mock data for development - replace with actual API calls
  private mockCoupons: Coupon[] = [
    {
      _id: '1',
      code: 'WELCOME10',
      description: 'Welcome discount for new customers',
      discountType: 'percentage',
      discountValue: 10,
      minimumOrderAmount: 50,
      expirationDate: new Date('2024-12-31'),
      usageLimit: 100,
      timesUsed: 23,
      status: 'active',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
    },
    {
      _id: '2',
      code: 'SAVE20',
      description: 'Save $20 on orders over $100',
      discountType: 'fixed',
      discountValue: 20,
      minimumOrderAmount: 100,
      expirationDate: new Date('2024-06-30'),
      usageLimit: 50,
      timesUsed: 45,
      status: 'active',
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-02-01'),
    },
    {
      _id: '3',
      code: 'FREESHIP',
      description: 'Free shipping on all orders',
      discountType: 'free_shipping',
      discountValue: 0,
      minimumOrderAmount: 25,
      expirationDate: new Date('2024-08-15'),
      usageLimit: 200,
      timesUsed: 156,
      status: 'active',
      createdAt: new Date('2024-03-10'),
      updatedAt: new Date('2024-03-10'),
    },
    {
      _id: '4',
      code: 'EXPIRED15',
      description: 'Expired 15% discount',
      discountType: 'percentage',
      discountValue: 15,
      minimumOrderAmount: 30,
      expirationDate: new Date('2024-01-31'),
      usageLimit: 75,
      timesUsed: 75,
      status: 'expired',
      createdAt: new Date('2023-12-01'),
      updatedAt: new Date('2024-01-31'),
    },
    {
      _id: '5',
      code: 'INACTIVE25',
      description: 'Inactive 25% discount',
      discountType: 'percentage',
      discountValue: 25,
      minimumOrderAmount: 75,
      expirationDate: new Date('2024-09-30'),
      usageLimit: 30,
      timesUsed: 12,
      status: 'inactive',
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date('2024-02-15'),
    },
  ];

  constructor(private http: HttpClient) {}

  getCoupons(): Observable<Coupon[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map((res) => {
        // Support both plain array and wrapped response { success, result: { data } }
        if (Array.isArray(res)) {
          return res as Coupon[];
        }
        if (
          res &&
          res.success &&
          res.result &&
          Array.isArray(res.result.data)
        ) {
          return res.result.data as Coupon[];
        }
        return [] as Coupon[];
      }),
      catchError((err) => {
        console.error('Failed to load coupons', err);
        return of([] as Coupon[]);
      })
    );
  }

  getCoupon(id: string): Observable<Coupon> {
    // TODO: Replace with actual API call
    // return this.http.get<Coupon>(`${this.apiUrl}/${id}`);
    const coupon = this.mockCoupons.find((c) => c._id === id);
    return of(coupon!);
  }

  createCoupon(coupon: Coupon): Observable<Coupon> {
    // TODO: Replace with actual API call
    // return this.http.post<Coupon>(this.apiUrl, coupon);
    const newCoupon = {
      ...coupon,
      _id: Date.now().toString(),
      timesUsed: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.mockCoupons.push(newCoupon);
    return of(newCoupon);
  }

  updateCoupon(id: string, coupon: Coupon): Observable<Coupon> {
    // TODO: Replace with actual API call
    // return this.http.put<Coupon>(`${this.apiUrl}/${id}`, coupon);
    const index = this.mockCoupons.findIndex((c) => c._id === id);
    if (index !== -1) {
      this.mockCoupons[index] = { ...coupon, _id: id, updatedAt: new Date() };
      return of(this.mockCoupons[index]);
    }
    return of(coupon);
  }

  deleteCoupon(id: string): Observable<any> {
    // TODO: Replace with actual API call
    // return this.http.delete(`${this.apiUrl}/${id}`);
    const index = this.mockCoupons.findIndex((c) => c._id === id);
    if (index !== -1) {
      this.mockCoupons.splice(index, 1);
    }
    return of({ success: true });
  }

  validateCouponCode(code: string): Observable<Coupon | null> {
    // TODO: Replace with actual API call
    // return this.http.get<Coupon | null>(`${this.apiUrl}/validate/${code}`);
    const coupon = this.mockCoupons.find(
      (c) =>
        c.code.toLowerCase() === code.toLowerCase() &&
        c.status === 'active' &&
        (!c.expirationDate || new Date(c.expirationDate) > new Date()) &&
        (!c.usageLimit || (c.timesUsed || 0) < c.usageLimit)
    );
    return of(coupon || null);
  }

  applyCoupon(couponId: string): Observable<Coupon> {
    // TODO: Replace with actual API call to increment usage
    // return this.http.post<Coupon>(`${this.apiUrl}/${couponId}/apply`, {});
    const coupon = this.mockCoupons.find((c) => c._id === couponId);
    if (coupon) {
      coupon.timesUsed = (coupon.timesUsed || 0) + 1;
      coupon.updatedAt = new Date();
    }
    return of(coupon!);
  }
}

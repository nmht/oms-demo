import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzMessageService, NzMessageModule } from 'ng-zorro-antd/message';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzSelectModule } from 'ng-zorro-antd/select';
import {
  HttpClient,
  HttpHeaders,
} from '@angular/common/http';
import { AuthService } from '../../core/auth/auth.service';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RefreshButtonComponent } from '../../shared/components/refresh-button/refresh-button.component';

interface CartItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  total: number;
}

interface Cart {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: CartItem[];
  totalAmount: number;
  itemCount: number;
  lastUpdated: Date;
  status: 'active' | 'abandoned' | 'converted';
}

@Component({
  selector: 'app-carts',
  templateUrl: './carts.component.html',
  styleUrls: ['./carts.component.less'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzTableModule,
    NzButtonModule,
    NzModalModule,
    NzTagModule,
    NzMessageModule,
    NzIconModule,
    NzInputModule,
    NzDescriptionsModule,
    NzListModule,
    NzAvatarModule,
    NzInputNumberModule,
    NzPopconfirmModule,
    NzSelectModule,
    RefreshButtonComponent,
  ],
})
export class CartsComponent implements OnInit {
  carts: Cart[] = [];
  filteredCarts: Cart[] = [];
  selectedCart: Cart | null = null;
  isModalVisible = false;
  searchValue = '';
  selectedStatus = '';
  loading = false;

  statusOptions = [
    { value: 'active', label: 'Active', color: 'green' },
    { value: 'abandoned', label: 'Abandoned', color: 'red' },
    { value: 'converted', label: 'Converted', color: 'blue' },
  ];

  constructor(
    private modal: NzModalService,
    private message: NzMessageService,
    private http: HttpClient,
    private auth: AuthService
  ) {}

  private getCarts(): Observable<Cart[]> {
    const token = this.auth.getAccessToken();
    console.log('[Carts] access token present:', !!token);
    const headers = token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : undefined;
    return this.http.get<Cart[]>(`${environment.apiUrl}/carts`, { headers });
  }

  ngOnInit(): void {
    this.loadCarts();
  }

  loadCarts(): void {
    this.loading = true;
    this.getCarts().subscribe({
      next: (carts) => {
        this.carts = carts;
        this.filteredCarts = [...carts];
        this.loading = false;
      },
      error: () => {
        this.message.error('Failed to load carts');
        this.carts = [];
        this.filteredCarts = [];
        this.loading = false;
      },
    });
  }

  showCartDetails(cart: Cart): void {
    this.selectedCart = cart;
    this.isModalVisible = true;
  }

  updateItemQuantity(cart: Cart, item: CartItem, newQuantity: number): void {
    if (newQuantity <= 0) {
      this.removeItemFromCart(cart, item);
    } else {
      item.quantity = newQuantity;
      item.total = item.price * newQuantity;
      this.updateCartTotals(cart);
      this.message.success('Cart updated successfully!');
    }
  }

  removeItemFromCart(cart: Cart, item: CartItem): void {
    cart.items = cart.items.filter((i) => i.productId !== item.productId);
    this.updateCartTotals(cart);
    this.message.success('Item removed from cart!');
  }

  private updateCartTotals(cart: Cart): void {
    cart.totalAmount = cart.items.reduce((sum, item) => sum + item.total, 0);
    cart.itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.lastUpdated = new Date();
  }

  updateCartStatus(cart: Cart, newStatus: string): void {
    cart.status = newStatus as Cart['status'];
    this.message.success(`Cart ${cart.id} status updated to ${newStatus}`);
  }

  search(): void {
    this.filteredCarts = this.carts.filter(
      (cart) =>
        cart.id.toLowerCase().includes(this.searchValue.toLowerCase()) ||
        cart.customerName
          .toLowerCase()
          .includes(this.searchValue.toLowerCase()) ||
        cart.customerEmail
          .toLowerCase()
          .includes(this.searchValue.toLowerCase())
    );
  }

  filterByStatus(): void {
    if (this.selectedStatus) {
      this.filteredCarts = this.carts.filter(
        (cart) => cart.status === this.selectedStatus
      );
    } else {
      this.filteredCarts = [...this.carts];
    }
  }

  clearFilters(): void {
    this.searchValue = '';
    this.selectedStatus = '';
    this.filteredCarts = [...this.carts];
  }

  getStatusColor(status: string): string {
    const statusOption = this.statusOptions.find((s) => s.value === status);
    return statusOption?.color || 'default';
  }

  getAbandonedCarts(): Cart[] {
    return this.carts.filter((cart) => cart.status === 'abandoned');
  }

  getActiveCarts(): Cart[] {
    return this.carts.filter((cart) => cart.status === 'active');
  }

  getConvertedCarts(): Cart[] {
    return this.carts.filter((cart) => cart.status === 'converted');
  }

  getTotalRevenue(): number {
    return this.getConvertedCarts().reduce(
      (sum, cart) => sum + cart.totalAmount,
      0
    );
  }
}

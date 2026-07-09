import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzMessageService, NzMessageModule } from 'ng-zorro-antd/message';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RefreshButtonComponent } from '../../shared/components/refresh-button/refresh-button.component';
import { OrdersService, Order, OrderStatistics } from './orders.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.less'],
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
    NzSelectModule,
    NzInputModule,
    NzDescriptionsModule,
    NzListModule,
    NzAvatarModule,
    RefreshButtonComponent,
  ],
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  selectedOrder: Order | null = null;
  isModalVisible = false;
  searchValue = '';
  selectedStatus = '';
  selectedPaymentStatus = '';
  isAddOrderModalVisible = false;
  isAddingOrder = false;
  loading = false;
  newOrder: any = { customerName: '', customerEmail: '', itemsText: '' };
  
  private searchSubject = new Subject<string>();
  private destroyRef = inject(DestroyRef);
  
  statistics: OrderStatistics = {
    total: { count: 0, percentage: 0, isIncrease: true },
    shipped: { count: 0, percentage: 0, isIncrease: true },
    processing: { count: 0, percentage: 0, isIncrease: true },
    failed: { count: 0, percentage: 0, isIncrease: true }
  };

  statCards: { key: keyof OrderStatistics; label: string; filterType: string }[] = [
    { key: 'total',      label: 'Total Orders (This Month)', filterType: 'total'      },
    { key: 'shipped',    label: 'Shipped Orders',            filterType: 'shipped'    },
    { key: 'processing', label: 'Processing Orders',         filterType: 'processing' },
    { key: 'failed',     label: 'Failed Orders',             filterType: 'failed'     },
  ];

  statusOptions = [
    { value: 'pending', label: 'Pending', color: 'orange' },
    { value: 'processing', label: 'Processing', color: 'blue' },
    { value: 'shipped', label: 'Shipped', color: 'purple' },
    { value: 'delivered', label: 'Delivered', color: 'green' },
    { value: 'cancelled', label: 'Cancelled', color: 'red' },
  ];

  paymentStatusOptions = [
    { value: 'pending', label: 'Pending', color: 'orange' },
    { value: 'paid', label: 'Paid', color: 'green' },
    { value: 'failed', label: 'Failed', color: 'red' },
  ];

  constructor(
    private message: NzMessageService,
    private ordersService: OrdersService
  ) {}

  pageIndex = 1;
  pageSize = 10;
  total = 0;

  onPageIndexChange(index: number): void {
    this.pageIndex = index;
    this.loadOrders();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.loadOrders(true);
  }

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => this.applyFilters());

    this.loadStatistics();
    this.loadOrders();
  }

  loadStatistics(): void {
    this.ordersService.getOrderStatistics().subscribe({
      next: (response) => {
        if (response.success && response.result) {
          this.statistics = response.result;
        }
      }
    });
  }

  loadOrders(reset: boolean = false): void {
    if (reset) {
      this.pageIndex = 1;
      this.loadStatistics();
    }
    this.loading = true;
    this.ordersService.getOrders(this.pageIndex, this.pageSize).subscribe({
      next: (response) => {
        if (response.success && response.result) {
          const orders = response.result.items || [];
          this.orders = orders.map((o) => ({
            ...o,
            id: o.id || o._id || '',
            items: (o.items || []).map((item: any) => ({
              ...item,
              product_id: item.product_id || item.productId || '',
              product_name: item.product_name || item.productName || 'Unknown Product',
              product_image: item.product_image || item.productImage || '',
              quantity: item.quantity || 0,
              price: item.price || 0,
              total: item.total || (item.price * item.quantity) || 0
            })),
            customerName: o.customerName || 'N/A',
            customerEmail: o.customerEmail || 'N/A',
            totalAmount: o.totalAmount || 0,
            status: o.status || 'pending',
            paymentStatus: o.paymentStatus || 'pending',
            orderDate: o.orderDate || o.createdAt || new Date(),
          }));
          this.filteredOrders = [...this.orders];
          this.total = response.result.total || 0;
        } else {
          this.message.error(response.message || 'Failed to load orders');
          this.orders = [];
          this.filteredOrders = [];
        }
        this.loading = false;
      },
      error: () => {
        this.message.error('Failed to load orders');
        this.orders = [];
        this.filteredOrders = [];
        this.loading = false;
      },
    });
  }

  showOrderDetails(order: Order): void {
    this.selectedOrder = order;
    this.isModalVisible = true;
  }

  updateOrderStatus(order: Order, newStatus: string): void {
    order.status = newStatus as Order['status'];
    this.message.success(`Order ${order.id} status updated to ${newStatus}`);
  }

  updatePaymentStatus(order: Order, newStatus: string): void {
    order.paymentStatus = newStatus as Order['paymentStatus'];
    this.message.success(
      `Order ${order.id} payment status updated to ${newStatus}`
    );
  }

  onSearch(value: string): void {
    this.searchSubject.next(value);
  }

  applyFilters(): void {
    this.filteredOrders = this.orders.filter((order) => {
      const searchStr = this.searchValue.toLowerCase();
      const searchMatch = !searchStr || 
        order.id.toLowerCase().includes(searchStr) ||
        order.customerName.toLowerCase().includes(searchStr) ||
        order.customerEmail.toLowerCase().includes(searchStr);

      const statusMatch =
        !this.selectedStatus || order.status === this.selectedStatus;
      const paymentMatch =
        !this.selectedPaymentStatus ||
        order.paymentStatus === this.selectedPaymentStatus;
        
      return searchMatch && statusMatch && paymentMatch;
    });
  }

  clearFilters(): void {
    this.searchValue = '';
    this.selectedStatus = '';
    this.selectedPaymentStatus = '';
    this.applyFilters();
  }

  filterFromCard(type: string): void {
    this.searchValue = '';
    this.selectedStatus = '';
    this.selectedPaymentStatus = '';
    
    if (type === 'shipped') {
      this.selectedStatus = 'shipped';
    } else if (type === 'processing') {
      this.selectedStatus = 'processing';
    } else if (type === 'failed') {
      this.selectedPaymentStatus = 'failed';
    }
    
    this.applyFilters();
  }

  getStatusColor(status: string): string {
    const statusOption = this.statusOptions.find((s) => s.value === status);
    return statusOption?.color || 'default';
  }

  getPaymentStatusColor(status: string): string {
    const statusOption = this.paymentStatusOptions.find(
      (s) => s.value === status
    );
    return statusOption?.color || 'default';
  }

  showAddOrderModal(): void {
    this.isAddOrderModalVisible = true;
    this.newOrder = { customerName: '', customerEmail: '', itemsText: '' };
  }

  addOrder(): void {
    this.isAddingOrder = true;
    let items: any[] = [];
    try {
      items = JSON.parse(this.newOrder.itemsText || '[]');
      if (!Array.isArray(items)) throw new Error('Items must be an array');
    } catch (e) {
      this.message.error('Order items must be a valid JSON array.');
      this.isAddingOrder = false;
      return;
    }
    const payload = {
      customerName: this.newOrder.customerName,
      customerEmail: this.newOrder.customerEmail,
      items,
      // Add more fields as needed
    };
    this.ordersService.addOrder(payload).subscribe({
      next: (res) => {
        this.isAddingOrder = false;
        if (res.success) {
          this.isAddOrderModalVisible = false;
          this.message.success('Order added successfully!');
          this.loadOrders();
        } else {
          this.message.warning(res.message || 'Failed to add order.');
        }
      },
      error: () => {
        this.isAddingOrder = false;
        this.message.error('Failed to add order.');
      },
    });
  }
}

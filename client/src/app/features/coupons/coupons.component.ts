import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzMessageService, NzMessageModule } from 'ng-zorro-antd/message';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { CouponService, Coupon } from './coupon.service';
import { RefreshButtonComponent } from '../../shared/components/refresh-button/refresh-button.component';

@Component({
  selector: 'app-coupons',
  templateUrl: './coupons.component.html',
  styleUrls: ['./coupons.component.less'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NzTableModule,
    NzButtonModule,
    NzModalModule,
    NzFormModule,
    NzInputModule,
    NzInputNumberModule,
    NzSelectModule,
    NzDatePickerModule,
    NzMessageModule,
    NzIconModule,
    NzTagModule,
    NzPopconfirmModule,
    NzSwitchModule,
    NzProgressModule,
    RefreshButtonComponent,
  ],
})
export class CouponsComponent implements OnInit {
  coupons: Coupon[] = [];
  filteredCoupons: Coupon[] = [];
  isModalVisible = false;
  isEditMode = false;
  currentCoupon: Coupon | null = null;
  searchValue = '';
  selectedStatus = '';
  selectedDiscountType = '';
  loading = false;

  couponForm: FormGroup;

  discountTypes = [
    { value: 'percentage', label: 'Percentage (%)' },
    { value: 'fixed', label: 'Fixed Amount ($)' },
    { value: 'free_shipping', label: 'Free Shipping' },
  ];

  statusOptions = [
    { value: 'active', label: 'Active', color: 'green' },
    { value: 'inactive', label: 'Inactive', color: 'orange' },
    { value: 'expired', label: 'Expired', color: 'red' },
  ];

  constructor(
    private fb: FormBuilder,
    private modal: NzModalService,
    private message: NzMessageService,
    private couponService: CouponService
  ) {
    this.couponForm = this.fb.group({
      code: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]+$/)]],
      description: [''],
      discountType: ['percentage', [Validators.required]],
      discountValue: [0, [Validators.required, Validators.min(0)]],
      minimumOrderAmount: [0, [Validators.min(0)]],
      expirationDate: [null],
      usageLimit: [null, [Validators.min(1)]],
      status: ['active', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.loadCoupons();
    this.setupFormValidation();
  }

  setupFormValidation(): void {
    // Add custom validation based on discount type
    this.couponForm.get('discountType')?.valueChanges.subscribe((type) => {
      const discountValueControl = this.couponForm.get('discountValue');
      if (type === 'percentage') {
        discountValueControl?.setValidators([
          Validators.required,
          Validators.min(0),
          Validators.max(100),
        ]);
      } else if (type === 'fixed') {
        discountValueControl?.setValidators([
          Validators.required,
          Validators.min(0),
        ]);
      } else if (type === 'free_shipping') {
        discountValueControl?.setValidators([]);
        discountValueControl?.setValue(0);
      }
      discountValueControl?.updateValueAndValidity();
    });
  }

  loadCoupons(): void {
    this.loading = true;
    this.couponService.getCoupons().subscribe({
      next: (coupons) => {
        this.coupons = coupons;
        this.filteredCoupons = [...coupons];
        this.loading = false;
      },
      error: () => {
        this.message.error('Failed to load coupons');
        this.loading = false;
      },
    });
  }

  handleOk(): void {
    if (this.couponForm.valid) {
      const formValue = this.couponForm.value;

      // Convert form data
      const couponData: Coupon = {
        ...formValue,
        code: formValue.code.toUpperCase(),
        discountValue:
          formValue.discountType === 'free_shipping'
            ? 0
            : formValue.discountValue,
      };

      if (this.isEditMode && this.currentCoupon && this.currentCoupon._id) {
        // Update existing coupon
        this.couponService
          .updateCoupon(this.currentCoupon._id, couponData)
          .subscribe({
            next: () => {
              this.message.success('Coupon updated successfully!');
              this.loadCoupons();
              this.isModalVisible = false;
              this.couponForm.reset({
                status: 'active',
                discountType: 'percentage',
              });
            },
            error: () => this.message.error('Failed to update coupon'),
          });
      } else {
        // Add new coupon
        this.couponService.createCoupon(couponData).subscribe({
          next: () => {
            this.message.success('Coupon created successfully!');
            this.loadCoupons();
            this.isModalVisible = false;
            this.couponForm.reset({
              status: 'active',
              discountType: 'percentage',
            });
          },
          error: () => this.message.error('Failed to create coupon'),
        });
      }
    } else {
      Object.values(this.couponForm.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsTouched();
        }
      });
    }
  }

  deleteCoupon(coupon: Coupon): void {
    if (!coupon._id) return;
    this.couponService.deleteCoupon(coupon._id).subscribe({
      next: () => {
        this.message.success('Coupon deleted successfully!');
        this.loadCoupons();
      },
      error: () => this.message.error('Failed to delete coupon'),
    });
  }

  showModal(coupon?: Coupon): void {
    this.isModalVisible = true;
    if (coupon) {
      this.isEditMode = true;
      this.currentCoupon = { ...coupon };
      this.couponForm.patchValue({
        ...coupon,
        expirationDate: coupon.expirationDate
          ? new Date(coupon.expirationDate)
          : null,
      });
    } else {
      this.isEditMode = false;
      this.currentCoupon = null;
      this.couponForm.reset({ status: 'active', discountType: 'percentage' });
    }
  }

  handleCancel(): void {
    this.isModalVisible = false;
    this.couponForm.reset({ status: 'active', discountType: 'percentage' });
  }

  search(): void {
    this.applyFilters();
  }

  filterByStatus(): void {
    this.applyFilters();
  }

  filterByDiscountType(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.coupons];

    // Search filter
    if (this.searchValue.trim()) {
      const searchTerm = this.searchValue.trim().toLowerCase();
      filtered = filtered.filter(
        (coupon) =>
          coupon.code.toLowerCase().includes(searchTerm) ||
          (coupon.description || '').toLowerCase().includes(searchTerm)
      );
    }

    // Status filter
    if (this.selectedStatus) {
      filtered = filtered.filter(
        (coupon) => coupon.status === this.selectedStatus
      );
    }

    // Discount type filter
    if (this.selectedDiscountType) {
      filtered = filtered.filter(
        (coupon) => coupon.discountType === this.selectedDiscountType
      );
    }

    this.filteredCoupons = filtered;
  }

  clearFilters(): void {
    this.searchValue = '';
    this.selectedStatus = '';
    this.selectedDiscountType = '';
    this.filteredCoupons = [...this.coupons];
  }

  getUsagePercentage(coupon: Coupon): number {
    if (!coupon.usageLimit) return 0;
    return Math.round(((coupon.timesUsed || 0) / coupon.usageLimit) * 100);
  }

  isExpired(coupon: Coupon): boolean {
    if (!coupon.expirationDate) return false;
    return new Date(coupon.expirationDate) < new Date();
  }

  getDiscountDisplay(coupon: Coupon): string {
    switch (coupon.discountType) {
      case 'percentage':
        return `${coupon.discountValue}%`;
      case 'fixed':
        return `$${coupon.discountValue}`;
      case 'free_shipping':
        return 'Free Shipping';
      default:
        return '';
    }
  }

  getStatusOption(status: string) {
    return this.statusOptions.find((s) => s.value === status);
  }

  onCodeInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target) {
      target.value = target.value.toUpperCase();
    }
  }

  percentageFormatter = (value: number): string => `${value}%`;
  dollarFormatter = (value: number): string => `$${value}`;
  numberParser = (value: string): number =>
    parseFloat(value.replace(/[^\\d.]/g, '')) || 0;
}

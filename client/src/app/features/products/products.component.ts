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
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { NzMessageService, NzMessageModule } from 'ng-zorro-antd/message';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzImageModule } from 'ng-zorro-antd/image';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { ProductService, Product, ProductCategory } from './product.service';
import { RefreshButtonComponent } from '../../shared/components/refresh-button/refresh-button.component';

@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.less'],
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
    NzUploadModule,
    NzMessageModule,
    NzIconModule,
    NzTagModule,
    NzImageModule,
    NzPopconfirmModule,
    RefreshButtonComponent,
  ],
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  isModalVisible = false;
  isEditMode = false;
  currentProduct: Product | null = null;
  searchValue = '';
  selectedCategory = '';
  loading = false;
  
  pageIndex = 1;
  pageSize = 10;
  total = 0;

  productForm: FormGroup;

  categories: string[] = [];
  categoryItems: ProductCategory[] = [];
  categoriesLoading = false;
  categoriesPage = 1;
  categoriesHasMore = true;

  constructor(
    private fb: FormBuilder,
    private modal: NzModalService,
    private message: NzMessageService,
    private productService: ProductService
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required]],
      description: ['', [Validators.required]],
      price: [0, [Validators.required, Validators.min(0)]],
      category: ['', [Validators.required]],
      stock: [0, [Validators.required, Validators.min(0)]],
      image: [''],
      status: ['active', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  onPageIndexChange(index: number): void {
    this.pageIndex = index;
    this.loadProducts();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.loadProducts(true);
  }

  loadProducts(reset: boolean = false): void {
    if (reset) {
      this.pageIndex = 1;
    }
    this.loading = true;
    this.productService.getProducts(this.pageIndex, this.pageSize).subscribe({
      next: (response) => {
        if (response.success && response.result) {
          this.products = response.result.items;
          this.filteredProducts = [...response.result.items];
          this.total = response.result.total || 0;
        } else {
          this.message.error(response.message || 'Failed to load products');
        }
        this.loading = false;
      },
      error: (err) => {
        this.message.error(
          err.message || 'An error occurred while loading products'
        );
        this.loading = false;
      },
    });
  }

  getProductCategoryName(product: Product): string {
    const first =
      product.category && product.category.length > 0
        ? product.category[0]
        : undefined;
    return first?.name || '';
  }

  loadCategories(open?: boolean): void {
    if (open === false) return;
    if (this.categoriesLoading) return;

    // First open: reset pagination and load page 1
    if (this.categoryItems.length === 0 && this.categories.length === 0) {
      this.categoriesPage = 1;
      this.categoriesHasMore = true;
    }

    this.loadMoreCategories();
  }

  loadMoreCategories(): void {
    if (this.categoriesLoading || !this.categoriesHasMore) return;

    this.categoriesLoading = true;
    this.productService
      .getProductCategories(this.categoriesPage, 10)
      .subscribe({
        next: (response) => {
          if (response.success && response.result) {
            const items = response.result.items || [];
            this.categoryItems = [...this.categoryItems, ...items];
            this.categories = this.categoryItems.map((c) => c.name);

            this.categoriesHasMore =
              response.result.page < response.result.pages;
            this.categoriesPage = response.result.page + 1;
          } else {
            this.message.error(response.message || 'Failed to load categories');
            this.categoriesHasMore = false;
          }
          this.categoriesLoading = false;
        },
        error: (err) => {
          this.message.error(
            err.message || 'An error occurred while loading categories'
          );
          this.categoriesLoading = false;
          this.categoriesHasMore = false;
        },
      });
  }

  handleOk(): void {
    if (this.productForm.valid) {
      const formValue = this.productForm.value;
      if (this.isEditMode && this.currentProduct && this.currentProduct._id) {
        // Update existing product
        this.productService
          .updateProduct(this.currentProduct._id, formValue)
          .subscribe({
            next: (response) => {
              if (response.success) {
                this.message.success(
                  response.message || 'Product updated successfully!'
                );
                this.loadProducts();
                this.isModalVisible = false;
                this.productForm.reset({ status: 'active' });
              } else {
                this.message.error(
                  response.message || 'Failed to update product'
                );
              }
            },
            error: (err) =>
              this.message.error(err.message || 'Failed to update product'),
          });
      } else {
        // Add new product
        this.productService.createProduct(formValue).subscribe({
          next: (response) => {
            if (response.success) {
              this.message.success(
                response.message || 'Product added successfully!'
              );
              this.loadProducts();
              this.isModalVisible = false;
              this.productForm.reset({ status: 'active' });
            } else {
              this.message.error(response.message || 'Failed to add product');
            }
          },
          error: (err) =>
            this.message.error(err.message || 'Failed to add product'),
        });
      }
    } else {
      Object.values(this.productForm.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsTouched();
        }
      });
    }
  }

  deleteProduct(product: Product): void {
    if (!product._id) return;
    this.productService.deleteProduct(product._id).subscribe({
      next: (response) => {
        if (response.success) {
          this.message.success(
            response.message || 'Product deleted successfully!'
          );
          this.loadProducts();
        } else {
          this.message.error(response.message || 'Failed to delete product');
        }
      },
      error: (err) =>
        this.message.error(err.message || 'Failed to delete product'),
    });
  }

  showModal(product?: Product): void {
    this.isModalVisible = true;
    if (product) {
      this.isEditMode = true;
      this.currentProduct = { ...product };
      this.productForm.patchValue(product);
    } else {
      this.isEditMode = false;
      this.currentProduct = null;
      this.productForm.reset({ status: 'active' });
    }
  }

  handleCancel(): void {
    this.isModalVisible = false;
    this.productForm.reset({ status: 'active' });
  }

  search(): void {
    const value = this.searchValue.trim().toLowerCase();
    this.filteredProducts = this.products.filter(
      (product) =>
        product.name.toLowerCase().includes(value) ||
        (product.description || '').toLowerCase().includes(value)
    );
    if (this.selectedCategory) {
      this.filteredProducts = this.filteredProducts.filter(
        (p) => this.getProductCategoryName(p) === this.selectedCategory
      );
    }
  }

  filterByCategory(): void {
    if (this.selectedCategory) {
      this.filteredProducts = this.products.filter(
        (p) => this.getProductCategoryName(p) === this.selectedCategory
      );
    } else {
      this.filteredProducts = [...this.products];
    }
    if (this.searchValue) {
      this.search();
    }
  }

  clearFilters(): void {
    this.searchValue = '';
    this.selectedCategory = '';
    this.filteredProducts = [...this.products];
  }
}

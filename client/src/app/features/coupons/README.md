# Coupons Management Module

This module provides comprehensive coupon management functionality for the web-store application.

## Features

### ✅ Implemented Features

- **Coupon List/Table View**: Display all coupons with filtering and search capabilities
- **Create/Edit Coupons**: Modal form for adding new coupons and editing existing ones
- **Delete Coupons**: Remove coupons with confirmation dialog
- **Search & Filter**: Search by code/description, filter by status and discount type
- **Responsive Design**: Mobile-friendly interface with adaptive layouts
- **Accessibility**: ARIA labels, semantic HTML, keyboard navigation support
- **Form Validation**: Comprehensive validation for all coupon fields
- **Usage Tracking**: Visual progress bars showing coupon usage statistics

### 🎯 Coupon Types Supported

1. **Percentage Discount**: e.g., 10% off
2. **Fixed Amount Discount**: e.g., $20 off
3. **Free Shipping**: No shipping charges

### 📊 Coupon Data Model

```typescript
interface Coupon {
  _id?: string;
  code: string;                    // Unique coupon code (uppercase)
  description?: string;            // Optional description
  discountType: 'percentage' | 'fixed' | 'free_shipping';
  discountValue: number;           // Percentage (0-100) or dollar amount
  minimumOrderAmount?: number;     // Minimum order value required
  expirationDate?: Date;           // Optional expiration date
  usageLimit?: number;             // Maximum number of uses
  timesUsed?: number;              // Current usage count
  status: 'active' | 'inactive' | 'expired';
  createdAt?: Date;
  updatedAt?: Date;
}
```

## File Structure

```
src/app/coupons/
├── coupon.service.ts          # Service with CRUD operations and mock data
├── coupons.component.ts       # Main component logic
├── coupons.component.html     # Template with table, forms, and modals
├── coupons.component.less     # Styling with responsive design
├── coupons.routes.ts          # Routing configuration
└── README.md                  # This documentation
```

## API Integration Points

### 🔄 Current State: Mock Data

The application currently uses mock data defined in `coupon.service.ts`. All CRUD operations work with in-memory data.

### 🚀 Backend Integration Required

To connect to a real backend API, update the following methods in `CouponService`:

#### 1. Get All Coupons
```typescript
getCoupons(): Observable<Coupon[]> {
  // TODO: Replace with actual API call
  return this.http.get<Coupon[]>(this.apiUrl);
  // Currently returns: of(this.mockCoupons)
}
```

#### 2. Get Single Coupon
```typescript
getCoupon(id: string): Observable<Coupon> {
  // TODO: Replace with actual API call
  return this.http.get<Coupon>(`${this.apiUrl}/${id}`);
}
```

#### 3. Create Coupon
```typescript
createCoupon(coupon: Coupon): Observable<Coupon> {
  // TODO: Replace with actual API call
  return this.http.post<Coupon>(this.apiUrl, coupon);
}
```

#### 4. Update Coupon
```typescript
updateCoupon(id: string, coupon: Coupon): Observable<Coupon> {
  // TODO: Replace with actual API call
  return this.http.put<Coupon>(`${this.apiUrl}/${id}`, coupon);
}
```

#### 5. Delete Coupon
```typescript
deleteCoupon(id: string): Observable<any> {
  // TODO: Replace with actual API call
  return this.http.delete(`${this.apiUrl}/${id}`);
}
```

#### 6. Validate Coupon Code
```typescript
validateCouponCode(code: string): Observable<Coupon | null> {
  // TODO: Replace with actual API call
  return this.http.get<Coupon | null>(`${this.apiUrl}/validate/${code}`);
}
```

#### 7. Apply Coupon (Increment Usage)
```typescript
applyCoupon(couponId: string): Observable<Coupon> {
  // TODO: Replace with actual API call to increment usage
  return this.http.post<Coupon>(`${this.apiUrl}/${couponId}/apply`, {});
}
```

### 🌐 Expected Backend Endpoints

The service expects the following REST API endpoints:

- `GET /coupons` - Get all coupons
- `GET /coupons/:id` - Get coupon by ID
- `POST /coupons` - Create new coupon
- `PUT /coupons/:id` - Update coupon
- `DELETE /coupons/:id` - Delete coupon
- `GET /coupons/validate/:code` - Validate coupon code
- `POST /coupons/:id/apply` - Apply coupon (increment usage)

### 📝 Backend Requirements

The backend should handle:

1. **Validation**: Ensure coupon codes are unique
2. **Expiration**: Automatically mark expired coupons
3. **Usage Limits**: Prevent over-usage of limited coupons
4. **Case Sensitivity**: Handle coupon codes case-insensitively
5. **Audit Trail**: Track coupon creation, updates, and usage

## Usage

### Navigation
The coupons page is accessible via the sidebar navigation at `/coupons`.

### Creating Coupons
1. Click "Add Coupon" button
2. Fill in the required fields:
   - Coupon Code (uppercase, alphanumeric)
   - Discount Type and Value
   - Optional: Description, minimum order, expiration, usage limit
3. Click "Create" to save

### Managing Coupons
- **Edit**: Click the edit icon in the Actions column
- **Delete**: Click the delete icon and confirm
- **Search**: Use the search box to find coupons by code or description
- **Filter**: Use dropdown filters for status and discount type

## Responsive Design

The interface adapts to different screen sizes:
- **Desktop**: Full table layout with all columns
- **Tablet**: Condensed layout with wrapped filters
- **Mobile**: Stacked card layout for better readability

## Accessibility Features

- Semantic HTML structure
- ARIA labels for screen readers
- Keyboard navigation support
- High contrast colors
- Focus indicators
- Descriptive button labels

## Dependencies

- Angular 19+
- ng-zorro-antd (Ant Design components)
- RxJS for reactive programming
- Angular Forms (Reactive Forms)

## Testing Recommendations

When implementing tests, consider:

1. **Unit Tests**: Test component methods and service operations
2. **Integration Tests**: Test form validation and API interactions
3. **E2E Tests**: Test complete user workflows
4. **Accessibility Tests**: Verify ARIA compliance and keyboard navigation

## Future Enhancements

Potential improvements:
- Bulk operations (activate/deactivate multiple coupons)
- Coupon usage analytics and reporting
- Advanced coupon types (buy-one-get-one, category-specific)
- Coupon templates for quick creation
- Export/import functionality
- Coupon scheduling (auto-activate/deactivate)

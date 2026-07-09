import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { SupportTicketsComponent } from './features/support-tickets/support-tickets.component';
import { AskAiComponent } from './features/ask-ai/ask-ai.component';
import { BlogsComponent } from './features/blogs/blogs.component';
import { StoreIdentitiesComponent } from './features/store-identities/store-identities.component';
import { ShopsComponent } from './features/shops/shops.component';

export const routes: Routes = [
  {
    path: 'login',
    loadChildren: () =>
      import('./features/login/login.routes').then((m) => m.LOGIN_ROUTES),
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then(
            (m) => m.DASHBOARD_ROUTES
          ),
      },
      {
        path: 'live-view',
        loadChildren: () =>
          import('./features/live-view/live-view.routes').then(
            (m) => m.LIVE_VIEW_ROUTES
          ),
      },
      {
        path: 'products',
        loadChildren: () =>
          import('./features/products/products.routes').then((m) => m.PRODUCTS_ROUTES),
      },
      {
        path: 'orders',
        loadChildren: () =>
          import('./features/orders/orders.routes').then((m) => m.ORDERS_ROUTES),
      },
      {
        path: 'carts',
        loadChildren: () =>
          import('./features/carts/carts.routes').then((m) => m.CARTS_ROUTES),
      },
      {
        path: 'coupons',
        loadChildren: () =>
          import('./features/coupons/coupons.routes').then((m) => m.COUPONS_ROUTES),
      },
      {
        path: 'shops',
        component: ShopsComponent,
      },
      {
        path: 'revenue',
        loadComponent: () =>
          import('./features/revenue/revenue.component').then((m) => m.RevenueComponent),
      },
      {
        path: 'analytics',
        loadChildren: () =>
          import('./features/analytics/analytics.routes').then(
            (m) => m.ANALYTICS_ROUTES
          ),
      },
      {
        path: 'profile',
        loadChildren: () =>
          import('./features/profile/profile.routes').then((m) => m.PROFILE_ROUTES),
      },
      {
        path: 'support-tickets',
        component: SupportTicketsComponent,
      },
      {
        path: 'ask-ai',
        component: AskAiComponent,
      },
      {
        path: 'blogs',
        component: BlogsComponent,
      },
      {
        path: 'shop-views',
        loadComponent: () =>
          import('./features/shop-views/shop-views.component').then(
            (m) => m.ShopViewsComponent
          ),
      },
      {
        path: 'store-identities',
        component: StoreIdentitiesComponent,
      },
    ],
  },
  { path: '**', redirectTo: '' },
];

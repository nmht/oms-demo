import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzStatisticModule } from 'ng-zorro-antd/statistic';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';

interface TopProduct {
  sku: string;
  name: string;
  units: number;
  revenue: number;
  growth: number; // percentage vs yesterday
}

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [
    CommonModule,
    NzGridModule,
    NzCardModule,
    NzStatisticModule,
    NzProgressModule,
    NzTableModule,
    NzTagModule,
  ],
  templateUrl: './analytics.component.html',
  styleUrls: ['./analytics.component.less'],
})
export class AnalyticsComponent {
  // KPIs (mock)
  revenueToday = 15234.75;
  ordersToday = 104;
  sessionsToday = 3291;
  conversionRate = 3.16; // %
  aov = this.ordersToday ? this.revenueToday / this.ordersToday : 0;

  // Sales over time (mock) – last 12 hours
  salesOverTime: number[] = [12, 18, 22, 16, 25, 31, 28, 34, 29, 26, 19, 21];

  // Sales by category (mock)
  categorySales = [
    { name: 'Electronics', percent: 38, color: '#4f8cff' },
    { name: 'Home & Garden', percent: 24, color: '#a084e8' },
    { name: 'Fashion', percent: 18, color: '#ffb26b' },
    { name: 'Beauty', percent: 12, color: '#6bcf8e' },
    { name: 'Other', percent: 8, color: '#6be0cf' },
  ];

  // Traffic sources (mock)
  trafficSources = [
    { name: 'Direct', percent: 34, color: '#4f8cff' },
    { name: 'Organic Search', percent: 41, color: '#6bcf8e' },
    { name: 'Paid Ads', percent: 15, color: '#ffb26b' },
    { name: 'Social', percent: 10, color: '#a084e8' },
  ];

  // Top products (mock)
  topProducts: TopProduct[] = [
    { sku: 'P-1001', name: 'Wireless Headphones', units: 64, revenue: 5120, growth: 8.4 },
    { sku: 'P-2034', name: 'Smart Kettle', units: 41, revenue: 2870, growth: 3.1 },
    { sku: 'P-3321', name: 'Yoga Mat Pro', units: 58, revenue: 1740, growth: -1.2 },
    { sku: 'P-4412', name: 'LED Desk Lamp', units: 29, revenue: 1160, growth: 5.9 },
  ];
}


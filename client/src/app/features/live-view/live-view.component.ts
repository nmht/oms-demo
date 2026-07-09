import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzStatisticModule } from 'ng-zorro-antd/statistic';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzListModule } from 'ng-zorro-antd/list';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-live-view',
  standalone: true,
  imports: [
    CommonModule,
    NzGridModule,
    NzCardModule,
    NzStatisticModule,
    NzProgressModule,
    NzIconModule,
    NzListModule,
  ],
  templateUrl: './live-view.component.html',
  styleUrls: ['./live-view.component.less'],
})
export class LiveViewComponent implements OnInit, OnDestroy {
  // Live Stats
  todaySessions = 1245;
  todayOrders = 82;
  todayRevenue = 12540.5;
  aov = 0;

  // Recent Activity
  recentActivity: { icon: string; text: string; time: string }[] = [];

  // Conversion Funnel
  funnelStats = {
    addedToCart: 210,
    reachedCheckout: 150,
    completedPurchase: 82,
  };

  private updateSubscription: Subscription | null = null;

  formatFunnel(value: number): () => string {
    return () => `${value}`;
  }

  ngOnInit(): void {
    this.calculateAOV();
    this.generateInitialActivity();

    // Simulate live updates every few seconds
    this.updateSubscription = interval(3000).subscribe(() => {
      this.simulateLiveUpdate();
    });
  }

  ngOnDestroy(): void {
    if (this.updateSubscription) {
      this.updateSubscription.unsubscribe();
    }
  }

  calculateAOV(): void {
    this.aov = this.todayOrders > 0 ? this.todayRevenue / this.todayOrders : 0;
  }

  generateInitialActivity(): void {
    this.recentActivity = [
      {
        icon: 'shopping-cart',
        text: 'New order #1123 for $89.90',
        time: '1m ago',
      },
      {
        icon: 'user-add',
        text: 'New user registered: user@example.com',
        time: '3m ago',
      },
      {
        icon: 'shopping-cart',
        text: 'New order #1122 for $150.00',
        time: '5m ago',
      },
    ];
  }

  simulateLiveUpdate(): void {
    // Update sessions
    this.todaySessions += Math.floor(Math.random() * 5) + 1;

    // Occasionally add a new order
    if (Math.random() > 0.8) {
      const newOrderValue = Math.random() * 200 + 20;
      this.todayOrders++;
      this.todayRevenue += newOrderValue;
      this.calculateAOV();
      this.funnelStats.completedPurchase++;

      this.addActivity(
        'shopping-cart',
        `New order for $${newOrderValue.toFixed(2)}`
      );
    }

    // Occasionally add to cart
    if (Math.random() > 0.5) {
      this.funnelStats.addedToCart++;
    }

    // Occasionally reach checkout
    if (Math.random() > 0.6) {
      this.funnelStats.reachedCheckout++;
    }
  }

  addActivity(icon: string, text: string): void {
    this.recentActivity.unshift({ icon, text, time: 'Just now' });
    if (this.recentActivity.length > 5) {
      this.recentActivity.pop();
    }
  }
}

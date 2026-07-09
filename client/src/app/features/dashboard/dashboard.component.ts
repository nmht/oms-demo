import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzProgressModule } from 'ng-zorro-antd/progress';

import { NzTableModule } from 'ng-zorro-antd/table';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { AuthService } from '../../core/auth/auth.service';
import { StoreService, Store } from '../../core/services/store.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.less'],
  standalone: true,
  imports: [
    CommonModule,
    NzIconModule,
    NzButtonModule,
    NzGridModule,
    NzProgressModule,

    NzTableModule,
    NzAvatarModule,
    NzTagModule,
  ],
})
export class DashboardComponent implements OnInit {
  currentUser: any | null = null;
  currentStore: Store | null = null;

  constructor(
    private authService: AuthService,
    private storeService: StoreService
  ) {}

  deals = [
    {
      salesRep: 'John Doe',
      dealName: 'Corp. Website Redesign',
      amount: 7500,
      stage: 'Prospecting',
      avatarColor: '#5856d6',
    },
    {
      salesRep: 'Jane Smith',
      dealName: 'Mobile App Development',
      amount: 12000,
      stage: 'Proposal',
      avatarColor: '#3b82f6',
    },
    {
      salesRep: 'Mike Johnson',
      dealName: 'E-commerce Platform',
      amount: 25000,
      stage: 'Negotiation',
      avatarColor: '#f97316',
    },
    {
      salesRep: 'Sarah Wilson',
      dealName: 'Cloud Migration',
      amount: 18000,
      stage: 'Won',
      avatarColor: '#22c55e',
    },
    {
      salesRep: 'David Brown',
      dealName: 'Marketing Campaign',
      amount: 5000,
      stage: 'Lost',
      avatarColor: '#a055e8',
    },
  ];

  recentActivities = [
    {
      icon: 'check-circle',
      iconBgColor: 'rgba(34, 197, 94, 0.1)',
      text: 'Task <b>#123</b> has been completed.',
      time: '10 mins ago',
    },
    {
      icon: 'shopping',
      iconBgColor: 'rgba(59, 130, 246, 0.1)',
      text: 'New deal <b>"Marketing Campaign"</b> has been added.',
      time: '1 hour ago',
    },
    {
      icon: 'user-add',
      iconBgColor: 'rgba(160, 85, 232, 0.1)',
      text: 'New customer <b>"John Doe"</b> has been registered.',
      time: '3 hours ago',
    },
    {
      icon: 'close-circle',
      iconBgColor: 'rgba(239, 68, 68, 0.1)',
      text: 'Deal <b>"Website Redesign"</b> has been lost.',
      time: '1 day ago',
    },
    {
      icon: 'dollar',
      iconBgColor: 'rgba(249, 115, 22, 0.1)',
      text: 'Payment of <b>$5,000</b> has been received.',
      time: '2 days ago',
    },
  ];

  dealStatuses = [
    { name: 'Won Deals', value: '1,204', percent: 65, color: '#22c55e' },
    { name: 'Lost Deals', value: '372', percent: 20, color: '#ef4444' },
    { name: 'In-progress Deals', value: '154', percent: 10, color: '#f97316' },
    { name: 'Follow-up Deals', value: '100', percent: 5, color: '#3b82f6' },
  ];

  ngOnInit(): void {
    this.currentUser = this.authService.getUserData();

    this.storeService.currentStore$.subscribe((store) => {
      this.currentStore = store;
    });
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('');
  }

  getStageColor(stage: string): string {
    switch (stage) {
      case 'Prospecting':
        return 'blue';
      case 'Proposal':
        return 'gold';
      case 'Negotiation':
        return 'orange';
      case 'Won':
        return 'green';
      case 'Lost':
        return 'red';
      default:
        return 'default';
    }
  }
}

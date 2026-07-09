import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { FormsModule } from '@angular/forms';

export type Platform = 'Webshop' | 'TikTok Shop' | 'Facebook Shop' | 'Instagram Shop' | 'Shopee' | 'Lazada' | 'Amazon';

interface Storefront {
  id: string;
  name: string;
  platform: Platform;
  status: 'connected' | 'disconnected' | 'syncing';
  lastSync?: string; // ISO string
}

@Component({
  selector: 'app-shop-views',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzTableModule,
    NzButtonModule,
    NzTagModule,
    NzCardModule,
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    NzModalModule,
  ],
  templateUrl: './shop-views.component.html',
  styleUrls: ['./shop-views.component.less'],
})
export class ShopViewsComponent {
  // Mock data
  private seed = 20251219;
  storefronts = signal<Storefront[]>([
    { id: 'sf-1', name: 'Main Webshop', platform: 'Webshop', status: 'connected', lastSync: new Date(Date.now() - 3600e3).toISOString() },
    { id: 'sf-2', name: 'TikTok VN', platform: 'TikTok Shop', status: 'connected', lastSync: new Date(Date.now() - 2*3600e3).toISOString() },
    { id: 'sf-3', name: 'Facebook Shop', platform: 'Facebook Shop', status: 'disconnected' },
  ]);

  total = computed(() => this.storefronts().length);
  connected = computed(() => this.storefronts().filter(s => s.status === 'connected').length);
  disconnected = computed(() => this.storefronts().filter(s => s.status === 'disconnected').length);

  // Add modal state
  isAddOpen = signal(false);
  newName = signal('');
  newPlatform = signal<Platform>('Webshop');

  openAdd() { this.isAddOpen.set(true); }
  cancelAdd() { this.isAddOpen.set(false); this.newName.set(''); this.newPlatform.set('Webshop'); }
  confirmAdd() {
    const name = this.newName().trim();
    if (!name) return;
    const id = `sf-${Math.floor(Math.random()*1e6)}`;
    const sf: Storefront = { id, name, platform: this.newPlatform(), status: 'disconnected' };
    this.storefronts.update(list => [sf, ...list]);
    this.cancelAdd();
  }

  sync(id: string) {
    this.storefronts.update(list => list.map(s => s.id === id ? { ...s, status: 'syncing' } : s));
    setTimeout(() => {
      this.storefronts.update(list => list.map(s => s.id === id ? { ...s, status: 'connected', lastSync: new Date().toISOString() } : s));
    }, 1200);
  }

  remove(id: string) {
    this.storefronts.update(list => list.filter(s => s.id !== id));
  }
}


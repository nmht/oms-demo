import { CommonModule } from '@angular/common';

import { Component, computed, signal } from '@angular/core';

// Simple deterministic RNG for mock data
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

@Component({
  selector: 'app-revenue',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './revenue.component.html',
  styleUrls: ['./revenue.component.less'],
})
export class RevenueComponent {
  // Range: daily / weekly / monthly
  range = signal<'daily' | 'weekly' | 'monthly'>('daily');
  private rng = mulberry32(20251219);

  // chart viewport
  width = 320;
  height = 110;

  chartPoints(): string {
    const items = this.data();
    const max = Math.max(1, ...items.map((d) => d.value));
    const step =
      items.length > 1 ? this.width / (items.length - 1) : this.width;
    return items
      .map((d, i) => {
        const x = i * step;
        const y = this.height - (d.value / max) * this.height;
        return `${x},${y}`;
      })
      .join(' ');
  }

  barRects(): { x: number; y: number; w: number; h: number }[] {
    const items = this.data();
    const max = Math.max(1, ...items.map((d) => d.value));
    const gap = 6;
    const w =
      (this.width - gap * (items.length - 1)) / Math.max(1, items.length);
    return items.map((d, i) => {
      const h = (d.value / max) * (this.height - 2);
      return { x: i * (w + gap), y: this.height - h, w, h };
    });
  }

  // Generate mock revenue data based on selected range
  data = computed(() => {
    const r = this.range();
    if (r === 'daily') {
      // 30 days
      return Array.from({ length: 30 }, (_, i) => ({
        label: `${i + 1}`,
        value: Math.round(400 + this.rng() * 900),
      }));
    }
    if (r === 'weekly') {
      // 12 weeks
      return Array.from({ length: 12 }, (_, i) => ({
        label: `W${i + 1}`,
        value: Math.round(3500 + this.rng() * 5000),
      }));
    }
    // monthly - 12 months
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    return Array.from({ length: 12 }, (_, i) => ({
      label: months[i],
      value: Math.round(15000 + this.rng() * 22000),
    }));
  });

  total = computed(() => this.data().reduce((s, d) => s + d.value, 0));
  avg = computed(() => Math.round(this.total() / this.data().length));
}

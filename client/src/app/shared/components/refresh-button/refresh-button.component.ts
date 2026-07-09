import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';

@Component({
  selector: 'app-refresh-button',
  standalone: true,
  imports: [CommonModule, NzButtonModule, NzIconModule, NzToolTipModule],
  templateUrl: './refresh-button.component.html',
  styleUrls: ['./refresh-button.component.less'],
})
export class RefreshButtonComponent {
  @Input() loading = false;
  @Input() size: 'small' | 'default' | 'large' = 'default';
  @Input() label: string | null = 'Refresh';
  @Input() tooltip: string = 'Refresh';

  @Output() refresh = new EventEmitter<void>();

  onClick() {
    if (!this.loading) {
      this.refresh.emit();
    }
  }
}


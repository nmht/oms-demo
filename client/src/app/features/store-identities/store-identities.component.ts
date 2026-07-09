import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageModule, NzMessageService } from 'ng-zorro-antd/message';
import { NzSelectModule } from 'ng-zorro-antd/select';

@Component({
  selector: 'app-store-identities',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzCardModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzSelectModule,
    NzIconModule,
    NzMessageModule,
  ],
  templateUrl: './store-identities.component.html',
  styleUrls: ['./store-identities.component.less'],
})
export class StoreIdentitiesComponent {
  form: FormGroup;

  constructor(private fb: FormBuilder, private message: NzMessageService) {
    this.form = this.fb.group({
      name: ['Tegasus Store', [Validators.required, Validators.minLength(2)]],
      slogan: ['Quality you can trust'],
      logoUrl: ['https://dummyimage.com/160x48/1677ff/ffffff&text=Tegasus'],
      primaryColor: ['#1677ff'],
      contactEmail: ['support@tegasus.test', [Validators.required, Validators.email]],
      twitter: ['https://twitter.com/tegasus'],
      facebook: ['https://facebook.com/tegasus'],
      instagram: ['https://instagram.com/tegasus'],
    });
  }

  save(): void {
    if (this.form.invalid) {
      Object.values(this.form.controls).forEach((c) => c.markAsTouched());
      return;
    }
    // mock save
    this.message.success('Store identities saved');
  }
}


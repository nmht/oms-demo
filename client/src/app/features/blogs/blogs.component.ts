import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageModule, NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzSelectModule } from 'ng-zorro-antd/select';

interface BlogItem {
  id: string;
  title: string;
  author: string;
  status: 'Draft' | 'Published';
  publishedAt?: string;
}

@Component({
  selector: 'app-blogs',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzGridModule,
    NzCardModule,
    NzButtonModule,
    NzIconModule,
    NzTagModule,
    NzModalModule,
    NzFormModule,
    NzInputModule,
    NzPopconfirmModule,
    NzMessageModule,
    NzPaginationModule,
    NzSelectModule,
    NzRadioModule,
  ],
  templateUrl: './blogs.component.html',
  styleUrls: ['./blogs.component.less'],
})
export class BlogsComponent {
  blogs: BlogItem[] = [
    {
      id: 'b1',
      title: 'Welcome to our store',
      author: 'Admin',
      status: 'Published',
      publishedAt: '2025-01-01 09:30',
    },
    {
      id: 'b2',
      title: 'Holiday Sales Are Here',
      author: 'Marketing',
      status: 'Draft',
    },
    {
      id: 'b3',
      title: 'How we ensure quality',
      author: 'QA Team',
      status: 'Published',
      publishedAt: '2025-02-12 14:05',
    },
  ];

  isModalOpen = false;
  isEditing = false;
  editingId: string | null = null;
  form: FormGroup;

  constructor(private fb: FormBuilder, private message: NzMessageService) {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      author: ['', [Validators.required]],
      status: ['Draft', [Validators.required]],
      publishedAt: [''],
    });
  }

  openCreate(): void {
    this.isEditing = false;
    this.editingId = null;
    this.form.reset({
      title: '',
      author: '',
      status: 'Draft',
      publishedAt: '',
    });
    this.isModalOpen = true;
  }

  openEdit(item: BlogItem): void {
    this.isEditing = true;
    this.editingId = item.id;
    this.form.reset({
      title: item.title,
      author: item.author,
      status: item.status,
      publishedAt: item.publishedAt || '',
    });
    this.isModalOpen = true;
  }

  save(): void {
    if (this.form.invalid) {
      Object.values(this.form.controls).forEach((c) => c.markAsTouched());
      return;
    }
    const value = this.form.value as Omit<BlogItem, 'id'>;
    if (this.isEditing && this.editingId) {
      this.blogs = this.blogs.map((b) =>
        b.id === this.editingId ? { id: b.id, ...value } : b
      );
      this.message.success('Blog updated');
    } else {
      const newItem: BlogItem = { id: crypto.randomUUID(), ...value };
      this.blogs = [newItem, ...this.blogs];
      this.message.success('Blog created');
    }
    this.isModalOpen = false;
  }

  pageIndex = 1;
  pageSize = 6;

  get pagedBlogs(): BlogItem[] {
    const start = (this.pageIndex - 1) * this.pageSize;
    return this.blogs.slice(start, start + this.pageSize);
  }

  delete(id: string): void {
    this.blogs = this.blogs.filter((b) => b.id !== id);
    // adjust page if now out of range
    const maxPage = Math.max(1, Math.ceil(this.blogs.length / this.pageSize));
    if (this.pageIndex > maxPage) this.pageIndex = maxPage;
    this.message.success('Blog deleted');
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { NzMessageService, NzMessageModule } from 'ng-zorro-antd/message';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { AuthService } from '../../core/auth/auth.service';
import { StoreService, Store } from '../../core/services/store.service';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  phone: string;
  department: string;
  joinDate: Date;
  lastLogin: Date;
  preferences: {
    theme: 'light' | 'dark';
    language: string;
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
    timezone: string;
  };
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.less'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzCardModule,
    NzAvatarModule,
    NzUploadModule,
    NzMessageModule,
    NzIconModule,
    NzTabsModule,
    NzSwitchModule,
    NzSelectModule,
    NzDividerModule,
    NzTagModule,
  ],
})
export class ProfileComponent implements OnInit {
  userProfile!: UserProfile;
  profileForm!: FormGroup;
  preferencesForm!: FormGroup;
  isLoading = false;
  isEditing = false;
  currentUser: any | null = null;
  userStores: Store[] = [];

  languages = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Spanish' },
    { value: 'fr', label: 'French' },
    { value: 'de', label: 'German' },
    { value: 'zh', label: 'Chinese' },
  ];

  timezones = [
    { value: 'UTC', label: 'UTC' },
    { value: 'America/New_York', label: 'Eastern Time' },
    { value: 'America/Chicago', label: 'Central Time' },
    { value: 'America/Denver', label: 'Mountain Time' },
    { value: 'America/Los_Angeles', label: 'Pacific Time' },
    { value: 'Europe/London', label: 'London' },
    { value: 'Europe/Paris', label: 'Paris' },
    { value: 'Asia/Tokyo', label: 'Tokyo' },
  ];

  constructor(
    private fb: FormBuilder,
    private message: NzMessageService,
    private authService: AuthService,
    private storeService: StoreService
  ) {
    this.initializeForms();
  }

  ngOnInit(): void {
    // Get current user data
    this.currentUser = this.authService.getUserData();
    this.userStores = this.storeService.getUserStores();

    this.loadUserProfile();
  }

  private initializeForms(): void {
    this.profileForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      department: ['', [Validators.required]],
    });

    this.preferencesForm = this.fb.group({
      theme: ['light'],
      language: ['en'],
      timezone: ['UTC'],
      notifications: this.fb.group({
        email: [true],
        push: [true],
        sms: [false],
      }),
    });
  }

  loadUserProfile(): void {
    // Use demo user data if available, otherwise use mock data
    if (this.currentUser) {
      this.userProfile = {
        id: this.currentUser.id,
        name: `${this.currentUser.firstName} ${this.currentUser.lastName}`,
        email: this.currentUser.email,
        role: this.currentUser.role,
        avatar: this.currentUser.avatar,
        phone: '+84 901 234 567',
        department: this.currentUser.department,
        joinDate: new Date(this.currentUser.joinDate),
        lastLogin: new Date(),
        preferences: {
          theme: 'light',
          language: 'en',
          notifications: {
            email: true,
            push: true,
            sms: false,
          },
          timezone: 'UTC',
        },
      };
    } else {
      // Fallback to mock data if no current user
      this.userProfile = {
        id: 'ADMIN-001',
        name: 'Admin User',
        email: 'admin@estore.com',
        role: 'Administrator',
        avatar:
          'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
        phone: '+1-555-0123',
        department: 'IT Department',
        joinDate: new Date('2023-01-15'),
        lastLogin: new Date('2024-01-20T10:30:00'),
        preferences: {
          theme: 'light',
          language: 'en',
          notifications: {
            email: true,
            push: true,
            sms: false,
          },
          timezone: 'UTC',
        },
      };
    }

    // Populate forms
    this.profileForm.patchValue({
      name: this.userProfile.name,
      email: this.userProfile.email,
      phone: this.userProfile.phone,
      department: this.userProfile.department,
    });

    this.preferencesForm.patchValue({
      theme: this.userProfile.preferences.theme,
      language: this.userProfile.preferences.language,
      timezone: this.userProfile.preferences.timezone,
      notifications: this.userProfile.preferences.notifications,
    });
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      // Reset form to original values
      this.profileForm.patchValue({
        name: this.userProfile.name,
        email: this.userProfile.email,
        phone: this.userProfile.phone,
        department: this.userProfile.department,
      });
    }
  }

  saveProfile(): void {
    if (this.profileForm.valid) {
      this.isLoading = true;

      // Simulate API call
      setTimeout(() => {
        const formValue = this.profileForm.value;
        this.userProfile = { ...this.userProfile, ...formValue };

        this.message.success('Profile updated successfully!');
        this.isEditing = false;
        this.isLoading = false;
      }, 1000);
    } else {
      Object.values(this.profileForm.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsTouched();
        }
      });
    }
  }

  savePreferences(): void {
    this.isLoading = true;

    // Simulate API call
    setTimeout(() => {
      const formValue = this.preferencesForm.value;
      this.userProfile.preferences = {
        ...this.userProfile.preferences,
        ...formValue,
      };

      this.message.success('Preferences updated successfully!');
      this.isLoading = false;
    }, 1000);
  }

  handleAvatarChange(info: any): void {
    if (info.file.status === 'done') {
      this.userProfile.avatar = info.file.response.url;
      this.message.success('Avatar updated successfully!');
    } else if (info.file.status === 'error') {
      this.message.error('Failed to upload avatar');
    }
  }

  getRoleColor(role: string): string {
    switch (role.toLowerCase()) {
      case 'administrator':
        return 'red';
      case 'manager':
        return 'blue';
      case 'user':
        return 'green';
      default:
        return 'default';
    }
  }

  getStatusColor(): string {
    const now = new Date();
    const lastLogin = new Date(this.userProfile.lastLogin);
    const diffHours = (now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60);

    if (diffHours < 1) {
      return 'green';
    } else if (diffHours < 24) {
      return 'orange';
    } else {
      return 'red';
    }
  }

  getStatusText(): string {
    const now = new Date();
    const lastLogin = new Date(this.userProfile.lastLogin);
    const diffHours = (now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60);

    if (diffHours < 1) {
      return 'Online';
    } else if (diffHours < 24) {
      return 'Recently Active';
    } else {
      return 'Offline';
    }
  }

  beforeUpload = (file: any): boolean => {
    return false;
  };
}

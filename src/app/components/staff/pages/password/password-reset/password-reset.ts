import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { StaffService } from '../../../../../services/staff.service';

@Component({
  selector: 'app-password-reset',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './password-reset.html',
})
export class StaffPasswordReset implements OnInit {
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  loading = false;
  profileLoading = true;

  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  errors: any = {};
  toast = { show: false, message: '', type: 'success' as 'success' | 'error' };

  strengthColors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-500'];
  strengthTextColors = ['text-red-500', 'text-orange-500', 'text-yellow-600', 'text-green-600'];

  // staff ki required profile fields — password endpoint ke sath bhejni zaroori hain
  private profileData: any = {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    designation: '',
    employee_id: '',
    branch_name: '',
  };

  constructor(private staffService: StaffService, private router: Router) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.profileLoading = true;
    this.staffService.getMyProfile().subscribe({
      next: (res) => {
        const staff = res?.data || res;
        this.profileData = {
          first_name: staff.first_name,
          last_name: staff.last_name,
          email: staff.email,
          phone: staff.phone,
          designation: staff.designation,
          employee_id: staff.employee_id,
          branch_name: staff.branch_name,
        };
        this.profileLoading = false;
      },
      error: () => {
        this.profileLoading = false;
        this.showToast('Failed to load profile', 'error');
      }
    });
  }

  get passwordStrength(): number {
    const p = this.newPassword;
    if (!p) return 0;
    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return Math.min(score, 4);
  }

  get strengthLabel(): string {
    const labels = ['Weak', 'Fair', 'Good', 'Strong'];
    return labels[this.passwordStrength - 1] || '';
  }

  // live match check — template me indicator ke liye
  get passwordsMatch(): boolean {
    return !!this.newPassword && this.newPassword === this.confirmPassword;
  }

  goBack(): void {
    this.router.navigate(['/staff/dashboard']);
  }

  onResetPassword(): void {
    this.errors = {};

    if (!this.currentPassword) {
      this.errors.currentPassword = 'Current password is required.';
      return;
    }

    if (!this.newPassword || this.newPassword.length < 6) {
      this.errors.newPassword = 'Password must be at least 6 characters.';
      return;
    }

    if (!this.confirmPassword) {
      this.errors.confirmPassword = 'Please confirm your new password.';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.errors.confirmPassword = 'Passwords do not match.';
      return;
    }

    if (this.currentPassword === this.newPassword) {
      this.errors.newPassword = 'New password must be different from current password.';
      return;
    }

    this.loading = true;

    const payload = {
      ...this.profileData,
      current_password: this.currentPassword,
      new_password: this.newPassword,
      new_password_confirmation: this.confirmPassword, // Laravel "confirmed" rule ke liye zaroori naam
    };

    this.staffService.updateMyProfile(payload).subscribe({
      next: () => {
        this.loading = false;
        this.showToast('Password updated successfully!', 'success');
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        setTimeout(() => this.router.navigate(['/staff/dashboard']), 2000);
      },
      error: (err) => {
        this.loading = false;

        if (err?.error?.message === 'Current password is incorrect') {
          this.errors.currentPassword = 'Current password is incorrect.';
        }

        const serverErrors = err?.error?.errors;
        if (serverErrors) {
          if (serverErrors.current_password) this.errors.currentPassword = serverErrors.current_password[0];
          if (serverErrors.new_password) this.errors.newPassword = serverErrors.new_password[0];
        }

        this.showToast(err?.error?.message || 'Failed to update password', 'error');
      }
    });
  }

  showToast(message: string, type: 'success' | 'error'): void {
    this.toast = { show: true, message, type };
    setTimeout(() => (this.toast.show = false), 3000);
  }
}
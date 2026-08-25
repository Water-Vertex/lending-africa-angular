import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { StaffService } from '../../../../../services/staff.service';
import { AuthService } from '../../../../../services/auth.service';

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

  // Password validation properties
  hasUppercase = false;
  hasLowercase = false;
  hasNumber = false;
  hasSpecialChar = false;

  strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];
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

  constructor(
    private staffService: StaffService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.profileLoading = true;
    this.staffService.getMyProfile().subscribe({
      next: (res) => {
        const staff = res?.data || res;
        this.profileData = {
          first_name: staff.first_name || '',
          last_name: staff.last_name || '',
          email: staff.email || '',
          phone: staff.phone || '',
          designation: staff.designation || '',
          employee_id: staff.employee_id || '',
          branch_name: staff.branch_name || '',
        };
        this.profileLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.profileLoading = false;
        this.showToast('Failed to load profile', 'error');
        this.cdr.detectChanges();
      }
    });
  }

  get passwordStrength(): number {
    const p = this.newPassword;
    if (!p) {
      this.hasUppercase = false;
      this.hasLowercase = false;
      this.hasNumber = false;
      this.hasSpecialChar = false;
      return 0;
    }

    let score = 0;
    
    // Length check
    if (p.length >= 8) score++;
    
    // Uppercase check
    this.hasUppercase = /[A-Z]/.test(p);
    if (this.hasUppercase) score++;
    
    // Lowercase check
    this.hasLowercase = /[a-z]/.test(p);
    if (this.hasLowercase) score++;
    
    // Number check
    this.hasNumber = /[0-9]/.test(p);
    if (this.hasNumber) score++;
    
    // Special character check
    this.hasSpecialChar = /[^A-Za-z0-9]/.test(p);
    if (this.hasSpecialChar) score++;

    return Math.min(score, 4);
  }

  get strengthLabel(): string {
    const labels = ['Weak', 'Fair', 'Good', 'Strong'];
    const strength = this.passwordStrength;
    return strength > 0 ? labels[strength - 1] : '';
  }

  // live match check — template me indicator ke liye
  get passwordsMatch(): boolean {
    return !!this.newPassword && !!this.confirmPassword && this.newPassword === this.confirmPassword;
  }

  goBack(): void {
    this.router.navigate(['/admin/dashboard']);
  }

  onResetPassword(): void {
    this.errors = {};

    // Reset all validation properties
    this.hasUppercase = false;
    this.hasLowercase = false;
    this.hasNumber = false;
    this.hasSpecialChar = false;

    if (!this.currentPassword) {
      this.errors.currentPassword = 'Current password is required.';
      this.cdr.detectChanges();
      return;
    }

    if (!this.newPassword || this.newPassword.length < 8) {
      this.errors.newPassword = 'Password must be at least 8 characters.';
      this.cdr.detectChanges();
      return;
    }

    if (!this.confirmPassword) {
      this.errors.confirmPassword = 'Please confirm your new password.';
      this.cdr.detectChanges();
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.errors.confirmPassword = 'Passwords do not match.';
      this.cdr.detectChanges();
      return;
    }

    if (this.currentPassword === this.newPassword) {
      this.errors.newPassword = 'New password must be different from current password.';
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    const payload = {
      ...this.profileData,
      current_password: this.currentPassword,
      new_password: this.newPassword,
      new_password_confirmation: this.confirmPassword,
    };

    this.staffService.updateMyProfile(payload).subscribe({
      next: () => {
        this.loading = false;
        this.showToast('Password updated successfully!', 'success');
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.hasUppercase = false;
        this.hasLowercase = false;
        this.hasNumber = false;
        this.hasSpecialChar = false;
        this.cdr.detectChanges();
        
        setTimeout(() => this.router.navigate(['/admin/dashboard']), 2000);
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
        this.cdr.detectChanges();
      }
    });
  }

  showToast(message: string, type: 'success' | 'error'): void {
    this.toast = { show: true, message, type };
    this.cdr.detectChanges();
    
    setTimeout(() => {
      this.toast.show = false;
      this.cdr.detectChanges();
    }, 5000);
  }

  // Helper method to dismiss toast manually
  dismissToast(): void {
    this.toast.show = false;
    this.cdr.detectChanges();
  }
}
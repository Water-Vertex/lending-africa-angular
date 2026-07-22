import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StaffService } from '../../../../../services/staff.service';
import { ToastService } from '../../../../../services/toast.service'; // ⚠️ apna actual path check kar lena
import { Staff } from '../../../../../models/staff.model';

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile-edit.html'
})
export class ProfileEdit implements OnInit {

  profile: Staff | null = null;

  form: any = {
    branch_name: '', first_name: '', last_name: '',
    email: '', phone: '', designation: '', employee_id: ''
  };

  changePassword = false;
  current_password = '';
  new_password = '';
  new_password_confirmation = '';
  showCurrentPassword = false;
  showNewPassword = false;

  isLoading = true;
  isSubmitting = false;
  errors: any = {};
  successMessage = '';

  constructor(
    private staffService: StaffService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.staffService.getMyProfile().subscribe({
      next: (res) => {
        if (res.success) {
          this.profile = res.data;
          this.form = {
            branch_name: this.profile?.branch_name || '',
            first_name: this.profile?.first_name || '',
            last_name: this.profile?.last_name || '',
            email: this.profile?.email || '',
            phone: this.profile?.phone || '',
            designation: this.profile?.designation || '',
            employee_id: this.profile?.employee_id || ''
          };
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  toggleCurrentPassword(): void { this.showCurrentPassword = !this.showCurrentPassword; }
  toggleNewPassword(): void { this.showNewPassword = !this.showNewPassword; }

onSubmit(): void {
  this.errors = {};
  this.successMessage = '';

  const payload: any = { ...this.form };

  const isChangingPassword = this.changePassword; // 👈 submit se pehle capture kar lo

  if (isChangingPassword) {
    if (!this.current_password || !this.new_password) {
      this.errors['new_password'] = ['Current aur new password dono required hain.'];
      this.toastService.error('Validation Error', 'Current aur new password dono required hain.');
      this.cdr.detectChanges();
      return;
    }
    if (this.new_password !== this.new_password_confirmation) {
      this.errors['new_password'] = ['New password aur confirm password match nahi ho rahe.'];
      this.toastService.error('Validation Error', 'New password aur confirm password match nahi ho rahe.');
      this.cdr.detectChanges();
      return;
    }
    payload.current_password = this.current_password;
    payload.new_password = this.new_password;
    payload.new_password_confirmation = this.new_password_confirmation;
  }

  this.isSubmitting = true;
  this.staffService.updateMyProfile(payload).subscribe({
    next: (res) => {
      this.isSubmitting = false;

      if (res.success) {
        // 👇 password change tha to alag toast, warna normal profile update wala
        if (isChangingPassword) {
          this.toastService.success('Password Updated', 'Password updated successfully');
        } else {
          this.toastService.success('Profile Updated', res.message || 'Profile updated successfully');
        }

        this.changePassword = false;
        this.current_password = '';
        this.new_password = '';
        this.new_password_confirmation = '';

        // isi page pe fresh data reload karo
        this.loadProfile();
      } else {
        this.toastService.error('Error', res.message || 'Update failed');
      }

      this.cdr.detectChanges();
    },
    error: (err) => {
      this.isSubmitting = false;
      this.errors = err.error?.errors || { general: [err.error?.message || 'Update failed'] };
      this.toastService.error('Error', err.error?.message || 'Failed to update profile');
      this.cdr.detectChanges();
    }
  });
}
}
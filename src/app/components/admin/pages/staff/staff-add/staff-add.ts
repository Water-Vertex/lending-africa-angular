import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { StaffService } from '../../../../../services/staff.service';
import { ToastService } from '../../../../../services/toast.service';
import { AuthService } from '../../../../../services/auth.service';
import { StaffPayload, StaffCredentials } from '../../../../../models/staff.model';

@Component({
  selector: 'app-staff-add',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './staff-add.html'
})
export class StaffAdd implements OnInit {

  form: StaffPayload = {
    branch_name: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    designation: '',
    status: 'active'
  };

  isSubmitting = false;
  errors: { [key: string]: string[] } = {};

  createdCredentials: StaffCredentials | null = null;
  showPassword = true;
  generatedStaffCode = '';
  generatedPassword = '';

  // Role-based state
  isBranchManager = false;
  lockedBranchName = '';

  constructor(
    private staffService: StaffService,
    private toast: ToastService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.generatePassword();
    this.generatedStaffCode = 'Generating...';
    this.checkRoleAndLoadData();
    this.fetchNextStaffCode(); // ✅ Fetch staff code from backend
  }

  checkRoleAndLoadData(): void {
    let currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      const userStr = localStorage.getItem('user');
      try {
        currentUser = userStr ? JSON.parse(userStr) : null;
      } catch (e) {
        console.error('Error parsing user:', e);
      }
    }

    console.log('🔍 Current User:', currentUser);

    if (!currentUser) {
      this.toast.error('Error', 'Please login again');
      this.router.navigate(['/login']);
      return;
    }

    const roleName = typeof currentUser?.role === 'object' 
      ? currentUser?.role?.name 
      : currentUser?.role;
    
    console.log('🎭 Role Name:', roleName);

    this.isBranchManager = roleName === 'Branch Manager' || roleName === 'branch_manager';
    
    console.log('👤 Is Branch Manager?', this.isBranchManager);

    const branchName = currentUser?.branch || 'Main Branch';
    this.form.branch_name = branchName;
    this.lockedBranchName = branchName;
    
    console.log('🏢 Branch:', branchName);
    
    this.cdr.detectChanges();
  }

  // ✅ Fetch staff code from backend
  fetchNextStaffCode(): void {
    this.staffService.getNextStaffCode().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.generatedStaffCode = res.data;
          this.cdr.detectChanges();
        } else {
          // Fallback
          this.generatedStaffCode = 'AIP0001';
          this.cdr.detectChanges();
        }
      },
      error: () => {
        // Fallback - generate a unique code locally
        const random = Math.floor(Math.random() * 9000 + 1000);
        this.generatedStaffCode = `AIP${random}`;
        this.cdr.detectChanges();
        console.warn('Using fallback staff code generation');
      }
    });
  }

  generatePassword(): void {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.generatedPassword = password;
    this.cdr.detectChanges();
  }

  regeneratePassword(): void {
    this.generatePassword();
    this.toast.success('Success', 'Password regenerated successfully');
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
    this.cdr.detectChanges();
  }

  // Copy password to clipboard
  copyPassword(): void {
    if (this.generatedPassword) {
      navigator.clipboard.writeText(this.generatedPassword).then(() => {
        this.toast.success('Success', 'Password copied to clipboard');
      }).catch(() => {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = this.generatedPassword;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        this.toast.success('Success', 'Password copied to clipboard');
      });
    }
  }

  onSubmit(): void {
    if (!this.form.first_name || !this.form.last_name) {
      this.toast.error('Error', 'Please fill in first name and last name');
      return;
    }

    if (!this.form.email) {
      this.toast.error('Error', 'Please enter email address');
      return;
    }

    if (!this.form.phone) {
      this.toast.error('Error', 'Please enter phone number');
      return;
    }

    if (!this.form.designation) {
      this.toast.error('Error', 'Please enter designation');
      return;
    }

    // ✅ Send the staff code to backend
    this.form.staff_code = this.generatedStaffCode;
    this.form.password = this.generatedPassword;

    this.isSubmitting = true;
    this.errors = {};

    this.staffService.createStaff(this.form).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.toast.success('Success', res.message || 'Staff created successfully');
        this.router.navigate(['/admin/staff']);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.status === 422) {
          this.errors = err.error.errors || {};
          this.toast.error('Validation Error', err.error.message || 'Please check the form');
        } else {
          this.toast.error('Error', err.error?.message || 'Failed to create staff');
        }
        this.cdr.detectChanges();
      }
    });
  }

  goToList(): void {
    this.router.navigate(['/admin/staff']);
  }
}
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { StaffService } from '../../../../../services/staff.service';
import { ToastService } from '../../../../../services/toast.service';
import { StaffPayload } from '../../../../../models/staff.model';
import { Bank } from '../../../../../models/bank.model';

@Component({
  selector: 'app-staff-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './staff-edit.html'
})
export class StaffEdit implements OnInit {

  form: any = {
    bank_id: null,
    branch_name: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    designation: '',
    status: 'active',
    old_password: '',
    new_password: '',
    confirm_password: ''
  };

  banks: Bank[] = [];
  isLoading = false;
  isLoadingBanks = false;
  isSubmitting = false;
  staffId: number | null = null;
  staffCode: string = '';
  errors: { [key: string]: string[] } = {};

  showNewPassword = false;
  showConfirmPassword = false;

  constructor(
    private staffService: StaffService,
    private toast: ToastService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.staffId = +params['id'];
      if (this.staffId) {
        this.loadStaff();
      }
    });
    this.loadBanks();
  }

  loadStaff(): void {
    this.isLoading = true;
    
    // 🔥 Force change detection immediately
    this.cdr.detectChanges();

    this.staffService.getStaff(this.staffId!).subscribe({
      next: (res) => {
        console.log('Staff Data:', res);
        if (res.success && res.data) {
          const staff = res.data;
          this.staffCode = staff.staff_code;
          this.form.bank_id = staff.bank_id;
          this.form.branch_name = staff.branch_name;
          this.form.first_name = staff.first_name;
          this.form.last_name = staff.last_name;
          this.form.email = staff.email;
          this.form.phone = staff.phone;
          this.form.designation = staff.designation;
          this.form.status = staff.status;
          
          console.log('Form Updated:', this.form);
        }
        this.isLoading = false;
        
        // 🔥 Force change detection after data update
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error:', err);
        this.isLoading = false;
        this.toast.error('Error', 'Failed to load staff');
        this.cdr.detectChanges();
      }
    });
  }

  loadBanks(): void {
    this.isLoadingBanks = true;
    this.cdr.detectChanges();

    this.staffService.getBanks().subscribe({
      next: (res) => {
        console.log('Banks Data:', res);
        if (res.success && res.data) {
          this.banks = res.data;
        }
        this.isLoadingBanks = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoadingBanks = false;
        this.toast.error('Error', 'Failed to load banks');
        this.cdr.detectChanges();
      }
    });
  }

  toggleNewPasswordVisibility(): void {
    this.showNewPassword = !this.showNewPassword;
    this.cdr.detectChanges();
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
    this.cdr.detectChanges();
  }

  onSubmit(): void {
    if (!this.staffId) return;

    if (this.form.new_password || this.form.confirm_password) {
      if (this.form.new_password !== this.form.confirm_password) {
        this.toast.error('Error', 'New password and confirm password do not match');
        return;
      }
      if (this.form.new_password.length < 6) {
        this.toast.error('Error', 'New password must be at least 6 characters');
        return;
      }
      if (!this.form.old_password) {
        this.toast.error('Error', 'Please enter current password to change password');
        return;
      }
    }

    this.isSubmitting = true;
    this.errors = {};
    this.cdr.detectChanges();

    const updateData: any = {
      bank_id: this.form.bank_id,
      branch_name: this.form.branch_name,
      first_name: this.form.first_name,
      last_name: this.form.last_name,
      email: this.form.email,
      phone: this.form.phone,
      designation: this.form.designation,
      status: this.form.status
    };

    if (this.form.old_password) {
      updateData.old_password = this.form.old_password;
    }
    if (this.form.new_password) {
      updateData.new_password = this.form.new_password;
    }
    if (this.form.confirm_password) {
      updateData.confirm_password = this.form.confirm_password;
    }

    this.staffService.updateStaff(this.staffId, updateData).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.toast.success('Success', res.message || 'Staff updated successfully');
        
        if (res.credentials) {
          this.toast.success('Password Changed', 'New password generated successfully');
        }
        
        this.router.navigate(['/admin/staff']);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.status === 422) {
          this.errors = err.error.errors || {};
          this.toast.error('Validation Error', err.error.message || 'Please check the form');
        } else {
          this.toast.error('Error', err.error?.message || 'Failed to update staff');
        }
        this.cdr.detectChanges();
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/staff']);
  }
}
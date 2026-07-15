import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { StaffService } from '../../../../../services/staff.service';
import { ToastService } from '../../../../../services/toast.service';
import { StaffPayload, StaffCredentials } from '../../../../../models/staff.model';
import { Bank } from '../../../../../models/bank.model';

@Component({
  selector: 'app-staff-add',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './staff-add.html'
})
export class StaffAdd implements OnInit {

  form: StaffPayload = {
    bank_id: null,
    branch_name: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    designation: '',
    status: 'active'
  };

  banks: Bank[] = [];
  isSubmitting = false;
  isLoadingBanks = false;
  errors: { [key: string]: string[] } = {};

  createdCredentials: StaffCredentials | null = null;
  showPassword = true;
  generatedStaffCode = '';
  generatedPassword = '';

  constructor(
    private staffService: StaffService,
    private toast: ToastService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBanks();
    // this.generateStaffCode();
    this.generatePassword();
     this.generatedStaffCode = 'Select bank first';
  }

  loadBanks(): void {
    this.isLoadingBanks = true;
    this.staffService.getBanks().subscribe({
      next: (res) => {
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

  onBankSelect(): void {
    const bankId = this.form.bank_id;
    console.log('Bank Selected:', bankId);
    
    if (bankId) {
      this.generateStaffCode();
    } else {
      this.generatedStaffCode = '';
    }
  }

  // generateStaffCode(): void {
  //   this.generatedStaffCode = 'Loading...';
  //   this.cdr.detectChanges();

  //   this.staffService.getLastStaffCode().subscribe({
  //     next: (res) => {
  //       console.log('Last Staff Code Response:', res);
  //       if (res && res.success && res.data) {
  //         const lastCode = res.data;
  //         const num = parseInt(lastCode.replace('STF', ''));
  //         const nextNum = num + 1;
  //         this.generatedStaffCode = `STF${nextNum.toString().padStart(4, '0')}`;
  //       } else {
  //         this.generatedStaffCode = 'STF0001';
  //       }
  //       this.cdr.detectChanges();
  //     },
  //     error: (err) => {
  //       console.error('API Error:', err);
  //       let counter = parseInt(localStorage.getItem('staff_counter') || '0');
  //       counter++;
  //       this.generatedStaffCode = `STF${counter.toString().padStart(4, '0')}`;
  //       localStorage.setItem('staff_counter', counter.toString());
  //       this.cdr.detectChanges();
  //     }
  //   });
  // }


  generateStaffCode(): void {
  if (!this.form.bank_id) {
    this.generatedStaffCode = 'Select bank first';
    return;
  }

  this.generatedStaffCode = 'Loading...';
  this.cdr.detectChanges();

  this.staffService.getLastStaffCode(this.form.bank_id).subscribe({
    next: (res) => {
      if (res && res.success && res.data) {
        this.generatedStaffCode = res.data;
      } else {
        this.generatedStaffCode = 'STF0001';
      }
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('API Error:', err);
      this.generatedStaffCode = 'Error generating code';
      this.cdr.detectChanges();
    }
  });
}

  generatePassword(): void {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 8; i++) {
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

  getBankName(): string {
    if (!this.form.bank_id) return 'None';
    const bank = this.banks.find(b => b.id === this.form.bank_id);
    return bank ? bank.name : 'Unknown';
  }

  onSubmit(): void {
    console.log('🔍 Form Data:', this.form);

    if (!this.form.bank_id) {
      this.toast.error('Error', 'Please select a bank');
      return;
    }

    this.form.staff_code = this.generatedStaffCode;
    this.form.password = this.generatedPassword;

    this.isSubmitting = true;
    this.errors = {};

    this.staffService.createStaff(this.form).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        console.log('✅ Staff Created:', res);
        this.toast.success('Success', 'Staff created successfully');
        
        // 🔥 Immediately redirect to staff list
        this.router.navigate(['/admin/staff']);
        
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isSubmitting = false;
        console.error('❌ Error:', err);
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
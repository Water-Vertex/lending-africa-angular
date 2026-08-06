// src/app/components/admin/pages/staff/staff-add/staff-add.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { StaffService } from '../../../../../services/staff.service';
import { ToastService } from '../../../../../services/toast.service';
import { AuthService } from '../../../../../services/auth.service';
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

  // Role-based state
  isBranchManager = false;
  lockedBankName = '';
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
    this.generatedStaffCode = 'Select bank first';
    this.checkRoleAndLoadBanks();
  }

  checkRoleAndLoadBanks(): void {
    // 1️⃣ Get user from AuthService
    let currentUser = this.authService.getCurrentUser();
    
    // 2️⃣ Fallback: Agar AuthService se nahi mila to localStorage se lo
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

    // 3️⃣ 👈 IMPORTANT: Role check - String OR Object dono handle
    // Agar role object hai to .name lo, agar string hai to direct lo
    const roleName = typeof currentUser?.role === 'object' 
      ? currentUser?.role?.name 
      : currentUser?.role;
    
    console.log('🎭 Role Name:', roleName);

    // 4️⃣ Branch Manager check
    this.isBranchManager = roleName === 'Branch Manager' || roleName === 'branch_manager';
    
    console.log('👤 Is Branch Manager?', this.isBranchManager);

    if (this.isBranchManager) {
      // ✅ Branch Manager Logic
      console.log('✅ Branch Manager Detected!');
      
      // Bank ID - multiple sources
      const bankId = currentUser?.bank_id || currentUser?.bank?.id || null;
      const branchName = currentUser?.branch || currentUser?.branch || 'Main Branch';
      const bankName = currentUser?.bank?.name || currentUser?.branch || 'My Bank';

      console.log('🏦 Bank ID:', bankId);
      console.log('🏢 Branch:', branchName);

      if (!bankId) {
        this.toast.error('Error', 'No bank assigned to your account. Contact admin.');
        this.loadBanks();
        return;
      }

      // ✅ Apna bank load karo
      this.staffService.getBanks().subscribe({
        next: (res) => {
          if (res.success && res.data) {
            const myBank = res.data.find((b: any) => b.id === bankId);
            if (myBank) {
              this.banks = [myBank];
              this.lockedBankName = myBank.name;
            } else {
              // Fallback
              this.banks = [{
                id: bankId,
                name: bankName,
                code: bankName.substring(0, 3).toUpperCase(),
                status: 'active'
              }];
              this.lockedBankName = bankName;
            }
            
            this.form.bank_id = bankId;
            this.form.branch_name = branchName;
            this.lockedBranchName = branchName;
            
            console.log('🏦 Locked Bank:', this.lockedBankName);
            console.log('🏢 Locked Branch:', this.lockedBranchName);

            if (this.form.bank_id) {
              this.generateStaffCode();
            }
            this.cdr.detectChanges();
          }
        },
        error: () => {
          // Fallback
          this.banks = [{
            id: bankId,
            name: bankName,
            code: bankName.substring(0, 3).toUpperCase(),
            status: 'active'
          }];
          this.lockedBankName = bankName;
          this.form.bank_id = bankId;
          this.form.branch_name = branchName;
          this.lockedBranchName = branchName;
          this.cdr.detectChanges();
        }
      });
    } else {
      // ✅ Admin Logic
      console.log('👑 Admin Detected! Loading all banks...');
      this.loadBanks();
    }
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
    if (this.form.bank_id) {
      this.generateStaffCode();
    } else {
      this.generatedStaffCode = 'Select bank first';
    }
  }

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
      error: () => {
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
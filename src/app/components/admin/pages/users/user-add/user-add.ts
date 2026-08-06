// src/app/components/admin/pages/users/user-add/user-add.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../../../../../services/user.service';
import { RoleService } from '../../../../../services/role.service';
import { BankService } from '../../../../../services/bank.service';
import { ToastService } from '../../../../../services/toast.service';
import { UserPayload } from '../../../../../models/user.model';
import { Role } from '../../../../../models/role.model';
import { Bank } from '../../../../../models/bank.model';

@Component({
  selector: 'app-user-add',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './user-add.html'
})
export class UserAdd implements OnInit {

  form: UserPayload = {
    role_id: null,
    bank_id: null,
    branch: null,
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',  // Auto-generated
    status: 'active'
  };

  roles: Role[] = [];
  banks: Bank[] = [];
  isSubmitting = false;
  isLoadingRoles = false;
  isLoadingBanks = false;
  errors: { [key: string]: string[] } = {};

  // 👈 NEW: Auto-generated password variables
  generatedPassword = '';
  showPassword = false;

  constructor(
    private userService: UserService,
    private roleService: RoleService,
    private bankService: BankService,
    private toast: ToastService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.resetForm();
    this.loadRoles();
    this.loadBanks();
    this.generatePassword();  // 👈 Generate password on load
  }

  resetForm(): void {
    this.form = {
      role_id: null,
      bank_id: null,
      branch: null,
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      password: '',
      status: 'active'
    };
    this.errors = {};
    this.generatePassword();  // 👈 Generate new password on reset
  }

  // 👈 NEW: Generate random password
  generatePassword(): void {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.generatedPassword = password;
    this.form.password = password;  // 👈 Set form password
    this.cdr.detectChanges();
  }

  // 👈 NEW: Regenerate password
  regeneratePassword(): void {
    this.generatePassword();
    this.toast.success('Success', 'Password regenerated successfully');
  }

  // 👈 NEW: Toggle password visibility
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
    this.cdr.detectChanges();
  }

  loadRoles(): void {
    this.isLoadingRoles = true;
    this.roleService.getRoles().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.roles = res.data;
        }
        this.isLoadingRoles = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoadingRoles = false;
        this.toast.error('Error', 'Failed to load roles');
        this.cdr.detectChanges();
      }
    });
  }

  loadBanks(): void {
    this.isLoadingBanks = true;
    this.bankService.getBanks().subscribe({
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

  onSubmit(): void {
    if (!this.form.role_id) {
      this.toast.error('Error', 'Please select a role');
      return;
    }

    // 👈 Ensure password is set
    if (!this.form.password) {
      this.generatePassword();
    }

    this.isSubmitting = true;
    this.errors = {};

    this.userService.createUser(this.form).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.toast.success('Success', res.message || 'User created successfully');
        this.router.navigate(['/admin/users']);
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.status === 422) {
          this.errors = err.error.errors || {};
          this.toast.error('Validation Error', err.error.message || 'Please check the form');
        } else {
          this.toast.error('Error', err.error?.message || 'Failed to create user');
        }
        this.cdr.detectChanges();
      }
    });
  }
}
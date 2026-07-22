// src/app/components/admin/pages/users/user-add/user-add.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../../../../../services/user.service';
import { RoleService } from '../../../../../services/role.service';
import { BankService } from '../../../../../services/bank.service'; // Add this
import { ToastService } from '../../../../../services/toast.service';
import { UserPayload } from '../../../../../models/user.model';
import { Role } from '../../../../../models/role.model';
import { Bank } from '../../../../../models/bank.model'; // Add this

@Component({
  selector: 'app-user-add',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './user-add.html'
})
export class UserAdd implements OnInit {

  form: UserPayload = {
    role_id: null,
    bank_id: null,  // Add this
    branch: null,
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    status: 'active'
  };

  roles: Role[] = [];
  banks: Bank[] = [];  // Add this
  isSubmitting = false;
  isLoadingRoles = false;
  isLoadingBanks = false;  // Add this
  errors: { [key: string]: string[] } = {};

  constructor(
    private userService: UserService,
    private roleService: RoleService,
    private bankService: BankService,  // Add this
    private toast: ToastService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
      this.resetForm();
    this.loadRoles();
    this.loadBanks();  // Add this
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

  // Add this method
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
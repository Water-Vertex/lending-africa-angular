// src/app/components/admin/pages/users/user-list/user-list.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../../../services/user.service';
import { ToastService } from '../../../../../services/toast.service';
import { User } from '../../../../../models/user.model';
import { Role } from '../../../../../models/role.model';
// import { Bank } from '../../../../../models/bank.model';
import { RoleService } from '../../../../../services/role.service';
// import { BankService } from '../../../../../services/bank.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './user-list.html'
})
export class UserList implements OnInit {

  users: User[] = [];
  filteredUsers: User[] = [];
  isLoading = false;
  searchTerm = '';
  error = '';

  // ✅ Delete confirmation
  confirmDeleteId: number | null = null;
  deleting: number | null = null;

  // 👈 Filter variables
  selectedRole: string = '';      // '' = All Roles
  // selectedBank: string = '';      // '' = All Banks
  roles: Role[] = [];
  // banks: Bank[] = [];

  constructor(
    private userService: UserService,
    private roleService: RoleService,
    // private bankService: BankService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRoles();
    // this.loadBanks();
    this.loadUsers();
  }

  loadRoles(): void {
    this.roleService.getRoles().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.roles = res.data;
          this.cdr.detectChanges();
        }
      },
      error: () => {
        console.error('Failed to load roles for filter');
      }
    });
  }

  // loadBanks(): void {
  //   this.bankService.getBanks().subscribe({
  //     next: (res) => {
  //       if (res.success && res.data) {
  //         this.banks = res.data;
  //         this.cdr.detectChanges();
  //       }
  //     },
  //     error: () => {
  //       console.error('Failed to load banks for filter');
  //     }
  //   });
  // }

  loadUsers(): void {
    this.isLoading = true;
    this.error = '';
    this.cdr.detectChanges();

    this.userService.getUsers().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.users = res.data;
          this.applyFilters();
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this.error = 'Failed to load users';
        this.cdr.detectChanges();
        this.toast.error('Error', 'Failed to load users');
        console.error('Error loading users:', err);
      }
    });
  }

  refreshData(): void {
    this.searchTerm = '';
    this.selectedRole = '';
    // this.selectedBank = '';
    this.loadUsers();
  }

  // 👈 Real-time search
  onSearchChange(): void {
    this.applyFilters();
  }

  // 👈 Apply all filters
  applyFilters(): void {
    let result = [...this.users];

    // 1️⃣ Search filter
    const term = this.searchTerm.trim().toLowerCase();
    if (term) {
      result = result.filter(u =>
        u.first_name.toLowerCase().includes(term) ||
        u.last_name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        (u.role?.name || '').toLowerCase().includes(term)
        // || (u.bank?.name || '').toLowerCase().includes(term)
      );
    }

    // 2️⃣ Role filter
    if (this.selectedRole) {
      result = result.filter(u => u.role_id === Number(this.selectedRole));
    }

    // 3️⃣ Bank filter (disabled for now)
    // if (this.selectedBank) {
    //   result = result.filter(u => u.bank_id === Number(this.selectedBank));
    // }

    this.filteredUsers = result;
    this.cdr.detectChanges();
  }

  // 👈 Reset filters
  resetFilters(): void {
    this.searchTerm = '';
    this.selectedRole = '';
    // this.selectedBank = '';
    this.applyFilters();
    this.toast.success('Success', 'Filters reset successfully');
  }

  // 👈 OLD onSearch - now calls applyFilters
  onSearch(): void {
    this.applyFilters();
  }

  confirmDelete(id: number): void {
    this.confirmDeleteId = id;
    this.cdr.detectChanges();
  }

  cancelDelete(): void {
    this.confirmDeleteId = null;
    this.deleting = null;
    this.cdr.detectChanges();
  }

  doDelete(): void {
    if (!this.confirmDeleteId) return;

    this.deleting = this.confirmDeleteId;
    this.cdr.detectChanges();

    this.userService.deleteUser(this.confirmDeleteId).subscribe({
      next: (res) => {
        const deletedId = this.confirmDeleteId;
        
        this.users = this.users.filter(u => u.id !== deletedId);
        this.applyFilters();
        
        this.confirmDeleteId = null;
        this.deleting = null;
        
        this.toast.success('Success', res.message || 'User deleted successfully');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.deleting = null;
        this.cdr.detectChanges();
        
        let errorMessage = 'Failed to delete user';
        if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.status === 422) {
          errorMessage = 'Cannot delete user with associated records';
        } else if (err.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        }
        
        this.toast.error('Error', errorMessage);
        console.error('Error deleting user:', err);
      }
    });
  }

  trackById(index: number, user: User): number {
    return user.id;
  }
}
// src/app/components/admin/pages/staff/staff-list/staff-list.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StaffService } from '../../../../../services/staff.service';
import { ToastService } from '../../../../../services/toast.service';
import { AuthService } from '../../../../../services/auth.service';
import { Staff } from '../../../../../models/staff.model';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './staff-list.html'
})
export class StaffList implements OnInit {

  staffList: Staff[] = [];
  filteredStaff: Staff[] = [];
  isLoading = false;
  searchTerm = '';
  error = '';

  // ✅ Delete confirmation
  confirmDeleteId: number | null = null;
  deleting: number | null = null;

  // 👈 Filter variables
  selectedStatus: string = '';
  isAdmin = false;

  constructor(
    private staffService: StaffService,
    private toast: ToastService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    this.isAdmin = !(currentUser && currentUser.role && currentUser.role.name === 'Branch Manager');
    this.loadStaff();
  }

  loadStaff(): void {
    this.isLoading = true;
    this.error = '';
    this.cdr.detectChanges();

    this.staffService.getStaffList().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.staffList = res.data.slice();
          this.applyFilters();
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this.error = 'Failed to load staff';
        this.cdr.detectChanges();
        this.toast.error('Error', 'Failed to load staff');
        console.error('Error loading staff:', err);
      }
    });
  }

  refreshData(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.loadStaff();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let result = [...this.staffList];

    const term = this.searchTerm.trim().toLowerCase();
    if (term) {
      result = result.filter(s =>
        s.first_name.toLowerCase().includes(term) ||
        s.last_name.toLowerCase().includes(term) ||
        s.email.toLowerCase().includes(term) ||
        s.staff_code.toLowerCase().includes(term) ||
        (s.branch_name || '').toLowerCase().includes(term)
      );
    }

    if (this.selectedStatus) {
      result = result.filter(s => s.status === this.selectedStatus);
    }

    this.filteredStaff = result;
    this.cdr.detectChanges();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.applyFilters();
    this.toast.success('Success', 'Filters reset successfully');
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

    const id = this.confirmDeleteId;
    this.deleting = id;
    this.cdr.detectChanges();

    this.staffService.deleteStaff(id).subscribe({
      next: (res) => {
        // ✅ Remove from staffList
        this.staffList = this.staffList.filter(s => s.id !== id);
        
        // ✅ Remove from filteredStaff directly
        this.filteredStaff = this.filteredStaff.filter(s => s.id !== id);
        
        // ✅ Clear delete state
        this.confirmDeleteId = null;
        this.deleting = null;
        
        this.toast.success('Success', res.message || 'Staff deleted successfully');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.deleting = null;
        this.cdr.detectChanges();
        
        let errorMessage = 'Failed to delete staff';
        if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.status === 422) {
          errorMessage = 'Cannot delete staff with associated records';
        } else if (err.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        }
        
        this.toast.error('Error', errorMessage);
        console.error('Error deleting staff:', err);
      }
    });
  }

  trackById(index: number, staff: Staff): number {
    return staff.id;
  }
}
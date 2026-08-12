// src/app/components/admin/pages/staff/staff-list/staff-list.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StaffService } from '../../../../../services/staff.service';
import { ToastService } from '../../../../../services/toast.service';
import { AuthService } from '../../../../../services/auth.service';
import { Staff } from '../../../../../models/staff.model';
// import { Bank } from '../../../../../models/bank.model'; // Commented out - not needed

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
  selectedStatus: string = '';  // '' = All, 'active', 'inactive'
  // selectedBank: string = '';    // Removed - bank filter not needed
  // banks: Bank[] = []; // Removed - not needed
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
    // this.loadBanks(); // Removed - not needed
    this.loadStaff();
  }

  // loadBanks(): void { // Removed - not needed
  //   this.staffService.getBanks().subscribe({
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
    // this.selectedBank = ''; // Removed
    this.loadStaff();
  }

  // 👈 Real-time search - called on every input change
  onSearchChange(): void {
    this.applyFilters();
  }

  // 👈 Apply all filters
  applyFilters(): void {
    let result = [...this.staffList];

    // 1️⃣ Real-time Search filter (name, email, staff_code, branch)
    const term = this.searchTerm.trim().toLowerCase();
    if (term) {
      result = result.filter(s =>
        s.first_name.toLowerCase().includes(term) ||
        s.last_name.toLowerCase().includes(term) ||
        s.email.toLowerCase().includes(term) ||
        s.staff_code.toLowerCase().includes(term) ||
        (s.branch_name || '').toLowerCase().includes(term) // Changed from bank to branch_name
      );
    }

    // 2️⃣ Status filter
    if (this.selectedStatus) {
      result = result.filter(s => s.status === this.selectedStatus);
    }

    // 3️⃣ Bank filter - REMOVED
    // if (this.selectedBank) {
    //   result = result.filter(s => s.bank_id === Number(this.selectedBank));
    // }

    this.filteredStaff = result;
    this.cdr.detectChanges();
  }

  // 👈 Reset filters
  resetFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    // this.selectedBank = ''; // Removed
    this.applyFilters();
    this.toast.success('Success', 'Filters reset successfully');
  }

  // 👈 Get unique banks for filter dropdown - REMOVED
  // getUniqueBanks(): Bank[] {
  //   const bankMap = new Map<number, Bank>();
  //   this.staffList.forEach(s => {
  //     if (s.bank && !bankMap.has(s.bank.id)) {
  //       bankMap.set(s.bank.id, s.bank);
  //     }
  //   });
  //   return Array.from(bankMap.values());
  // }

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

    this.staffService.deleteStaff(this.confirmDeleteId).subscribe({
      next: (res) => {
        const deletedId = this.confirmDeleteId;
        
        this.staffList = this.staffList.filter(s => s.id !== deletedId);
        this.applyFilters();
        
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
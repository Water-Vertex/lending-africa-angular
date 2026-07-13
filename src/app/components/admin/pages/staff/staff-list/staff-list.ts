import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StaffService } from '../../../../../services/staff.service';
import { ToastService } from '../../../../../services/toast.service';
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

  constructor(
    private staffService: StaffService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadStaff();
  }

  loadStaff(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.staffService.getStaffList().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          // 🔥 Create new array references to trigger change detection
          this.staffList = res.data.slice();
          this.filteredStaff = res.data.slice();
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toast.error('Error', 'Failed to load staff');
        console.error('Error loading staff:', err);
      }
    });
  }

  refreshData(): void {
    this.searchTerm = '';
    this.loadStaff();
  }

  onSearch(): void {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) {
      this.filteredStaff = this.staffList.slice();
    } else {
      this.filteredStaff = this.staffList.filter(s =>
        s.first_name.toLowerCase().includes(term) ||
        s.last_name.toLowerCase().includes(term) ||
        s.email.toLowerCase().includes(term) ||
        s.staff_code.toLowerCase().includes(term) ||
        (s.bank?.name || '').toLowerCase().includes(term)
      );
    }
    this.cdr.detectChanges();
  }

  deleteStaff(id: number): void {
    if (!confirm('Are you sure you want to delete this staff member?')) return;

    this.isLoading = true;
    this.cdr.detectChanges();

    this.staffService.deleteStaff(id).subscribe({
      next: (res) => {
        this.toast.success('Success', res.message || 'Staff deleted successfully');
        
        // 🔥 Remove from local arrays directly
        this.staffList = this.staffList.filter(s => s.id !== id);
        this.filteredStaff = this.filteredStaff.filter(s => s.id !== id);
        
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toast.error('Error', err.error?.message || 'Failed to delete staff');
        console.error('Error deleting staff:', err);
      }
    });
  }

  trackById(index: number, staff: Staff): number {
    return staff.id;
  }
}
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CustomerByStaffService } from '../../../../../services/CustomerByStaff.service';
import { Customer, CustomerByStaff } from '../../../../../models/Customerbystaff.model';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './customer-list.html',
  styleUrl: './customer-list.css',
})
export class CustomerListStaff implements OnInit {
  isLoading = false;
  errorMessage = '';

  allRows: CustomerByStaff[] = [];
  filteredRows: CustomerByStaff[] = [];

  searchTerm = '';
  selectedStatus = '';
  selectedType = '';

  currentPage = 1;
  totalPages = 1;
  totalItems = 0;
  perPage = 15;

  private searchDebounce: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private customerByStaffService: CustomerByStaffService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCustomers(1);
  }

  loadCustomers(page: number = 1): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.customerByStaffService.getCustomers(page).subscribe({
      next: (response: any) => {
        console.log('Full API Response:', response);
        
        let rows: CustomerByStaff[] = [];
        let paginationData: any = {};

        if (response?.data?.data) {
          rows = response.data.data;
          paginationData = response.data;
          
          console.log('First customer:', rows[0]);
          console.log('First customer loan apps:', rows[0]?.customer?.loan_applications);
        } else if (response?.data && Array.isArray(response.data)) {
          rows = response.data;
        } else if (Array.isArray(response)) {
          rows = response;
        } else {
          rows = [];
        }

        this.allRows = rows;
        this.currentPage = paginationData?.current_page || page;
        this.totalPages = paginationData?.last_page || 1;
        this.totalItems = paginationData?.total || rows.length;
        this.perPage = paginationData?.per_page || this.perPage;

        this.applyFilters();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load staff customers:', err);
        this.errorMessage = 'Could not load customers. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  refreshData(): void {
    this.loadCustomers(this.currentPage);
  }

  onSearch(): void {
    if (this.searchDebounce) {
      clearTimeout(this.searchDebounce);
    }
    this.searchDebounce = setTimeout(() => {
      this.applyFilters();
      this.cdr.detectChanges();
    }, 300);
  }

  applyFilters(): void {
    const term = this.searchTerm.trim().toLowerCase();

    this.filteredRows = this.allRows.filter((row) => {
      const c = row.customer;
      if (!c) return false;

      const matchesSearch =
        !term ||
        c.first_name?.toLowerCase().includes(term) ||
        c.last_name?.toLowerCase().includes(term) ||
        c.customer_code?.toLowerCase().includes(term) ||
        c.email?.toLowerCase().includes(term) ||
        c.phone_primary?.toLowerCase().includes(term);

      const matchesStatus = !this.selectedStatus || c.status === this.selectedStatus;
      const matchesType = !this.selectedType || c.customer_type === this.selectedType;

      return matchesSearch && matchesStatus && matchesType;
    });

    this.cdr.detectChanges();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.selectedType = '';
    this.applyFilters();
    this.cdr.detectChanges();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.loadCustomers(this.currentPage - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.loadCustomers(this.currentPage + 1);
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.loadCustomers(page);
    }
  }

  getStartItem(): number {
    if (this.totalItems === 0) return 0;
    return (this.currentPage - 1) * this.perPage + 1;
  }

  getEndItem(): number {
    return Math.min(this.currentPage * this.perPage, this.totalItems);
  }

  getPages(): number[] {
    const pages: number[] = [];
    const total = this.totalPages;
    const current = this.currentPage;
    
    if (total <= 7) {
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (current > 3) {
        pages.push(-1);
      }
      for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
        pages.push(i);
      }
      if (current < total - 2) {
        pages.push(-1);
      }
      pages.push(total);
    }
    return pages;
  }

  trackById(_index: number, row: CustomerByStaff): number {
    return row.id;
  }

  // ========== STATUS METHODS ==========
  getStatusBadge(status: string): string {
    const map: Record<string, string> = {
      active: 'Active',
      inactive: 'Inactive',
      blacklisted: 'Blacklisted',
    };
    return map[status] || status;
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      active: 'bg-green-100 text-green-700',
      inactive: 'bg-gray-200 text-gray-700',
      blacklisted: 'bg-red-100 text-red-700',
    };
    return map[status] || 'bg-gray-200 text-gray-700';
  }

  // ========== TYPE METHODS ==========
  getTypeLabel(type: string): string {
    return type === 'sme' ? 'SME' : 'Personal';
  }

  getTypeClass(type: string): string {
    return 'bg-gray-200 text-gray-700';
  }

  // ========== CUSTOMER INFO METHODS ==========
  getInitials(customer: Customer | undefined): string {
    if (!customer) return '??';
    const first = customer.first_name?.charAt(0) || '';
    const last = customer.last_name?.charAt(0) || '';
    return `${first}${last}`.toUpperCase() || '??';
  }

  getFullName(customer: Customer | undefined): string {
    if (!customer) return 'N/A';
    const fullName = `${customer.first_name || ''} ${customer.last_name || ''}`.trim();
    return fullName || 'N/A';
  }

  getBusinessName(customer: Customer | undefined): string {
    if (!customer?.business) return '';
    return customer.business.business_name || '';
  }

  getPhone(customer: Customer | undefined): string {
    return customer?.phone_primary || 'N/A';
  }

  getEmail(customer: Customer | undefined): string {
    return customer?.email || 'N/A';
  }

  getCustomerCode(row: CustomerByStaff): string {
    return row.customer_code || 'N/A';
  }

  // ========== ✅ LOAN APPLICATION NUMBER (FIXED) ==========
  getLoanApplicationNo(customer: Customer | undefined): string {
    if (!customer) return 'N/A';
    
    // ✅ Check both camelCase and snake_case (Laravel returns snake_case)
    const loanApps = (customer as any).loanApplications || 
                     (customer as any).loan_applications;
    
    if (!loanApps || !Array.isArray(loanApps) || loanApps.length === 0) {
      return 'N/A';
    }
    
    return loanApps[0]?.application_no || 'N/A';
  }

  // ========== DOCUMENT COUNT ==========
  getDocumentCount(customer: Customer | undefined): number {
    return customer?.documents?.length || 0;
  }
}
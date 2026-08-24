import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import {
  LoanApplicationService,
} from '../../../../../services/loan-application.service';
import {
  LoanApplication,
  LoanApplicationStats,
} from '../../../../../models/loan-application.model';

@Component({
  selector: 'app-loan-applications-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './loan-applications-list.html',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class LoanApplicationsListComponent implements OnInit {
  applications: LoanApplication[] = [];
  stats: LoanApplicationStats | null = null;

  loading = false;
  errorMessage = '';

  search = '';
  statusFilter = '';
  loanTypeFilter = '';

  currentPage = 1;
  lastPage = 1;
  total = 0;
  perPage = 10;

  // Expose Math to template
  Math = Math;

  // Row currently having its status updated (disables the select + shows spinner)
  updatingId: number | null = null;

  statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'draft', label: 'Draft' },
    { value: 'submitted', label: 'Submitted' },
    { value: 'under_review', label: 'Under Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'disbursed', label: 'Disbursed' },
    { value: 'closed', label: 'Closed' },
  ];

  // Options used inside the per-row status changer (same list, no "All Status")
  statusChangeOptions = this.statusOptions.filter(o => o.value !== '');

  loanTypeOptions = [
    { value: '', label: 'All Types' },
    { value: 'personal', label: 'Personal Loan' },
    { value: 'sme', label: 'SME Loan' },
  ];

  private searchTimeout: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private loanApplicationService: LoanApplicationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fetchStats();
    this.fetchApplications();
  }

  fetchStats(): void {
    this.loanApplicationService.getStats().subscribe({
      next: (res) => {
        if (res.success) {
          this.stats = res.data;
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.cdr.detectChanges();
      },
    });
  }

  fetchApplications(page: number = 1): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.loanApplicationService
      .getApplications({
        search: this.search,
        status: this.statusFilter,
        loan_type: this.loanTypeFilter,
        page,
        per_page: this.perPage,
      })
      .subscribe({
        next: (res) => {
          if (res.success) {
            this.applications = res.data;
            this.currentPage = res.meta.current_page;
            this.lastPage = res.meta.last_page;
            this.total = res.meta.total;
          }
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error fetching applications:', error);
          this.errorMessage = 'Failed to load loan applications. Please try again.';
          this.loading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.fetchApplications(1);
    }, 400);
  }

  onFilterChange(): void {
    this.fetchApplications(1);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.lastPage || page === this.currentPage) return;
    this.fetchApplications(page);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.lastPage }, (_, i) => i + 1);
  }

  onStatusChange(application: LoanApplication, newStatus: string): void {
    if (newStatus === application.status) return;

    const previousStatus = application.status;
    this.updatingId = application.id;
    this.cdr.detectChanges();

    this.loanApplicationService.updateStatus(application.id, newStatus).subscribe({
      next: (res) => {
        if (res.success) {
          application.status = res.data.status;
          this.fetchStats();
        }
        this.updatingId = null;
        this.cdr.detectChanges();
      },
      error: () => {
        application.status = previousStatus;
        this.errorMessage = 'Failed to update status. Please try again.';
        this.updatingId = null;
        this.cdr.detectChanges();
      },
    });
  }

  statusBadgeClass(status: string): string {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-600';
      case 'submitted':
        return 'bg-yellow-100 text-yellow-700';
      case 'under_review':
        return 'bg-purple-100 text-purple-700';
      case 'approved':
        return 'bg-green-100 text-green-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      case 'disbursed':
        return 'bg-blue-100 text-blue-700';
      case 'closed':
        return 'bg-gray-200 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  }

  loanTypeLabel(type?: string): string {
    return type === 'sme' ? 'SME Loan' : 'Personal Loan';
  }

  customerName(app: LoanApplication): string {
    if (!app.customer) return '—';
    return `${app.customer.first_name} ${app.customer.last_name}`;
  }

  formatAmount(amount: string | number): string {
    return '₦' + Number(amount).toLocaleString();
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-NG', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // Add this method to get agreement status badge class
  getAgreementStatusClass(status: string): string {
    switch (status) {
      case 'submitted': return 'bg-emerald-100 text-emerald-700';
      case 'pending': return 'bg-amber-100 text-amber-700';
      case 'expired': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  }

  // Add this method to get agreement status label
  getAgreementStatusLabel(status: string): string {
    switch (status) {
      case 'submitted': return 'Signed';
      case 'pending': return 'Awaiting Signature';
      case 'expired': return 'Expired';
      default: return '—';
    }
  }
}
import {Component,OnInit,ChangeDetectorRef,ChangeDetectionStrategy} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoanInquiryService } from '../../../../../services/loan-inquiry.service';
import { LoanInquiry, LoanInquiryStats } from '../../../../../models/loan-inquiry.model';

@Component({
  selector: 'app-loan-inquires-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './loan-inquires-list.html',
  changeDetection: ChangeDetectionStrategy.Default
})
export class LoanInquiresListComponent implements OnInit {
  inquiries: LoanInquiry[] = [];
  stats: LoanInquiryStats | null = null;

  loading = false;
  errorMessage = '';

  search = '';
  statusFilter = '';
  loanTypeFilter = '';

  currentPage = 1;
  lastPage = 1;
  total = 0;
  perPage = 15;
    Math = Math;

  statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'email_sent', label: 'Email Sent' },
    { value: 'verified', label: 'Verified' },
    { value: 'completed', label: 'Completed' },
    { value: 'expired', label: 'Expired' },
  ];

  loanTypeOptions = [
    { value: '', label: 'All Types' },
    { value: 'personal', label: 'Personal Loan' },
    { value: 'sme', label: 'SME Loan' },
  ];

  private searchTimeout: ReturnType<typeof setTimeout> | undefined;

constructor(
  private loanInquiryService: LoanInquiryService,
  private cdr: ChangeDetectorRef
) {}
  ngOnInit(): void {
    this.fetchStats();
    this.fetchInquiries();
  }

 fetchStats(): void {
  this.loanInquiryService.getStats().subscribe({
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

 fetchInquiries(page: number = 1): void {
  this.loading = true;
  this.errorMessage = '';

  this.cdr.detectChanges();

  this.loanInquiryService
    .getInquiries({
      search: this.search,
      status: this.statusFilter,
      loan_type: this.loanTypeFilter,
      page,
      per_page: this.perPage,
    })
    .subscribe({
      next: (res) => {
        if (res.success) {
          this.inquiries = res.data;
          this.currentPage = res.meta.current_page;
          this.lastPage = res.meta.last_page;
          this.total = res.meta.total;
        }

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load loan inquiries. Please try again.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
}

  onSearchChange(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.fetchInquiries(1);
    }, 400);
  }

  onFilterChange(): void {
    this.fetchInquiries(1);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.lastPage || page === this.currentPage) return;
    this.fetchInquiries(page);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.lastPage }, (_, i) => i + 1);
  }

  statusBadgeClass(status: string): string {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'email_sent':
        return 'bg-blue-100 text-blue-700';
      case 'verified':
        return 'bg-purple-100 text-purple-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'expired':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  }

  loanTypeLabel(type: string): string {
    return type === 'sme' ? 'SME Loan' : 'Personal Loan';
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
}
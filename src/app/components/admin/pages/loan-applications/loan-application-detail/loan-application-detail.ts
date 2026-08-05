import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LoanApplicationService } from '../../../../../services/loan-application.service';
import { LoanApplication } from '../../../../../models/loan-application.model';

@Component({
  selector: 'app-loan-application-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, TitleCasePipe],
  templateUrl: './loan-application-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanApplicationDetailComponent implements OnInit {
  application: LoanApplication | null = null;
  isLoading = false;
  error: string | null = null;
  updatingStatus = false;

  applicationId!: number;

  statusOptions = [
    { value: 'draft',        label: 'Draft' },
    { value: 'submitted',    label: 'Submitted' },
    { value: 'under_review', label: 'Under Review' },
    { value: 'approved',     label: 'Approved' },
    { value: 'rejected',     label: 'Rejected' },
    { value: 'disbursed',    label: 'Disbursed' },
    { value: 'closed',       label: 'Closed' },
  ];

  constructor(
    private route: ActivatedRoute,
    private loanApplicationService: LoanApplicationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.applicationId = +params['id'];
        this.loadApplication();
      }
    });
  }

  loadApplication(): void {
    this.isLoading = true;
    this.error = null;
    this.cdr.detectChanges();

    this.loanApplicationService.getApplication(this.applicationId).subscribe({
      next: (res) => {
        if (res.success) {
          this.application = res.data;
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load application details. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onStatusChange(newStatus: string): void {
    if (!this.application || newStatus === this.application.status) return;

    const previousStatus = this.application.status;
    this.updatingStatus = true;
    this.cdr.detectChanges();

    this.loanApplicationService.updateStatus(this.application.id, newStatus).subscribe({
      next: (res) => {
        if (res.success) {
          this.application!.status = res.data.status;
        }
        this.updatingStatus = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.application!.status = previousStatus;
        this.updatingStatus = false;
        this.cdr.detectChanges();
      },
    });
  }

  statusBadgeClass(status: string): string {
    switch (status) {
      case 'draft':        return 'bg-gray-100 text-gray-600';
      case 'submitted':    return 'bg-yellow-100 text-yellow-700';
      case 'under_review': return 'bg-purple-100 text-purple-700';
      case 'approved':     return 'bg-green-100 text-green-700';
      case 'rejected':     return 'bg-red-100 text-red-700';
      case 'disbursed':    return 'bg-blue-100 text-blue-700';
      case 'closed':       return 'bg-gray-200 text-gray-700';
      default:             return 'bg-gray-100 text-gray-700';
    }
  }

  loanTypeLabel(type?: string): string {
    return type === 'sme' ? 'SME Loan' : 'Personal Loan';
  }

  formatAmount(amount: string | number | null | undefined): string {
    if (!amount) return 'N/A';
    return '₦' + Number(amount).toLocaleString();
  }

  formatDate(date: string | null | undefined): string {
    if (!date) return 'N/A';
    try {
      return new Date(date).toLocaleDateString('en-NG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'N/A';
    }
  }
}
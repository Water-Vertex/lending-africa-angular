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
  isLoading    = false;
  error: string | null = null;
  updatingStatus = false;
  downloadingFile = false;
  applicationId!: number;

  // Staff info
  submittedByStaff = false;
  staffInfo: any    = null;

  // Modal state
  showModal        = false;
  modalMode: 'approve' | 'reject' | 'additional_info' = 'approve';
  modalMessage     = '';
  modalProcessing  = false;
  modalError       = '';
  modalSuccess     = '';

  statusOptions = [
    { value: 'draft',        label: 'Draft' },
    { value: 'submitted',    label: 'Submitted' },
    { value: 'under_review', label: 'Under Review' },
    { value: 'resubmitted',  label: 'Resubmitted' },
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
    this.error     = null;
    this.cdr.detectChanges();

    this.loanApplicationService.getApplication(this.applicationId).subscribe({
      next: (res) => {
        if (res.success) {
          this.application      = res.data;
          this.submittedByStaff = res.submitted_by_staff ?? false;
          this.staffInfo        = res.staff ?? null;
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error     = 'Failed to load application details. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  // ── Download Agreement Method ─────────────────────────────────────────────
  downloadAgreement(): void {
    if (!this.application || !this.application.id) {
      alert('No application found');
      return;
    }

    if (!this.application.agreement || !this.application.agreement.signed_file_path) {
      alert('No signed agreement file available to download');
      return;
    }

    this.downloadingFile = true;
    this.cdr.detectChanges();

    this.loanApplicationService.downloadAgreement(this.application.id).subscribe({
      next: (response: any) => {
        // Get filename from Content-Disposition header
        let fileName = 'signed_agreement.pdf';
        const contentDisposition = response.headers.get('Content-Disposition');
        if (contentDisposition) {
          const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(contentDisposition);
          if (matches != null && matches[1]) {
            fileName = matches[1].replace(/['"]/g, '');
          }
        }

        // Create blob URL and download
        const blob = response.body;
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Cleanup
        setTimeout(() => {
          window.URL.revokeObjectURL(blobUrl);
        }, 1000);

        this.downloadingFile = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Download failed:', err);
        alert('Failed to download file. Please try again.');
        this.downloadingFile = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ── Open modal ─────────────────────────────────────────────────────────────
  openModal(mode: 'approve' | 'reject' | 'additional_info'): void {
    this.modalMode       = mode;
    this.modalMessage    = '';
    this.modalError      = '';
    this.modalSuccess    = '';
    this.modalProcessing = false;
    this.showModal       = true;
    this.cdr.detectChanges();
  }

  closeModal(): void {
    this.showModal = false;
    this.cdr.detectChanges();
  }

  // ── Submit modal action ────────────────────────────────────────────────────
  submitModalAction(): void {
    if (!this.application) return;

    if (this.modalMode === 'reject' && (!this.modalMessage || this.modalMessage.trim().length < 10)) {
      this.modalError = 'Please enter a reason (minimum 10 characters).';
      this.cdr.detectChanges();
      return;
    }
    if (this.modalMode === 'additional_info' && (!this.modalMessage || this.modalMessage.trim().length < 10)) {
      this.modalError = 'Please enter your message (minimum 10 characters).';
      this.cdr.detectChanges();
      return;
    }

    this.modalProcessing = true;
    this.modalError      = '';
    this.cdr.detectChanges();

    let request$;

    if (this.modalMode === 'approve') {
      request$ = this.loanApplicationService.approve(this.application.id, this.modalMessage);
    } else if (this.modalMode === 'reject') {
      request$ = this.loanApplicationService.reject(this.application.id, this.modalMessage);
    } else {
      request$ = this.loanApplicationService.requestAdditionalInfo(this.application.id, this.modalMessage);
    }

    request$.subscribe({
      next: (res: any) => {
        if (res.success) {
          if (this.application && res.data && res.data.status) {
            this.application.status = res.data.status;
          } else if (this.application && res.data) {
            this.application = { ...this.application, ...res.data };
          }
          this.modalSuccess = res.message || 'Action completed successfully';
          
          setTimeout(() => {
            this.loadApplication();
            this.closeModal();
          }, 1500);
        } else {
          this.modalError = res.message || 'Something went wrong. Please try again.';
        }
        this.modalProcessing = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.modalError      = err?.error?.message || 'Request failed. Please try again.';
        this.modalProcessing = false;
        this.cdr.detectChanges();
      },
    });
  }

  onStatusChange(newStatus: string): void {
    if (!this.application || newStatus === this.application.status) return;
    const previousStatus    = this.application.status;
    this.updatingStatus     = true;
    this.cdr.detectChanges();

    this.loanApplicationService.updateStatus(this.application.id, newStatus).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.application!.status = res.data.status;
          setTimeout(() => {
            this.loadApplication();
          }, 500);
        }
        this.updatingStatus = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.application!.status = previousStatus;
        this.updatingStatus      = false;
        this.cdr.detectChanges();
      },
    });
  }

  get modalTitle(): string {
    if (this.modalMode === 'approve')         return '✅ Approve Loan Application';
    if (this.modalMode === 'reject')          return '❌ Reject Loan Application';
    return '📋 Request Additional Information';
  }

  get modalPlaceholder(): string {
    if (this.modalMode === 'approve')         return 'Optional: Add a note for the customer (e.g. disbursement timeline)...';
    if (this.modalMode === 'reject')          return 'Enter the reason for rejection (required, min 10 characters)...';
    return 'Describe what additional documents or information is required (min 10 characters)...';
  }

  get modalBtnLabel(): string {
    if (this.modalMode === 'approve')         return 'Approve & Send Email';
    if (this.modalMode === 'reject')          return 'Reject & Send Email';
    return 'Send Message';
  }

  get modalBtnClass(): string {
    if (this.modalMode === 'approve') return 'bg-green-600 hover:bg-green-700';
    if (this.modalMode === 'reject')  return 'bg-red-600 hover:bg-red-700';
    return 'bg-amber-500 hover:bg-amber-600';
  }

  statusBadgeClass(status: string): string {
    switch (status) {
      case 'draft':        return 'bg-gray-100 text-gray-600';
      case 'submitted':    return 'bg-yellow-100 text-yellow-700';
      case 'under_review': return 'bg-purple-100 text-purple-700';
      case 'resubmitted':  return 'bg-blue-100 text-blue-700';
      case 'approved':     return 'bg-green-100 text-green-700';
      case 'rejected':     return 'bg-red-100 text-red-700';
      case 'disbursed':    return 'bg-teal-100 text-teal-700';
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
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
    } catch { return 'N/A'; }
  }
}
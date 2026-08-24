import { RouterLink } from '@angular/router';
import { DashboardService } from '../../../../services/dashboard.service';
import { DashboardStats, DashboardResponse } from '../../../../models/dashboard.model';
import { AuthService } from '../../../../services/auth.service';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core'; // Added ChangeDetectorRef
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-staff-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
})
export class StaffDashboard implements OnInit {
  private dashboardService = inject(DashboardService);
  private authService      = inject(AuthService);
  private cdr              = inject(ChangeDetectorRef); // Inject ChangeDetectorRef

  loading = true;
  error   = '';

  stats: DashboardStats = {
    total_customers: 0,
    active_customers: 0,
    blacklisted: 0,
    personal_customers: 0,
    sme_customers: 0,
    total_applications: 0,
    pending_applications: 0,
    approved_loans: 0,
    disbursed_loans: 0,
    rejected_loans: 0,
    closed_loans: 0,
    total_disbursed: 0,
    total_repaid: 0,
    pending_repayments: 0,
    total_products: 0,
    total_inquiries: 0,
    pending_inquiries: 0,
    email_sent_inquiries: 0,
    total_documents: 0,
    pending_documents: 0,
    total_staff: 0,
    agreements_pending: 0,
agreements_submitted: 0,
agreements_expired: 0,
  };

  get firstName(): string {
    const user = this.authService.getCurrentUser();
    return user?.first_name || 'Staff';
  }

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading = true;
    this.error   = '';

    // Using same getStats() service as admin
    this.dashboardService.getStaffStats().subscribe({
      next: (res: DashboardResponse) => {
        if (res.success) {
          this.stats = res.data;
          this.cdr.detectChanges(); // Trigger change detection after data update
        }
        this.loading = false;
        this.cdr.detectChanges(); // Trigger change detection after loading state change
      },
      error: () => {
        this.error   = 'Could not load dashboard data. Please refresh.';
        this.loading = false;
        this.cdr.detectChanges(); // Trigger change detection after error state
      },
    });
  }

  formatCurrency(amount: number): string {
    if (amount >= 1_000_000) return '₦' + (amount / 1_000_000).toFixed(1) + 'M';
    if (amount >= 1_000)     return '₦' + (amount / 1_000).toFixed(1) + 'K';
    return '₦' + amount.toLocaleString();
  }
}
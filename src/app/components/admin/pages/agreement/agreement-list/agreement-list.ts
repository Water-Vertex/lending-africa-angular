import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AgreementService } from '../../../../../services/agreement.service';
import { ToastService } from '../../../../../services/toast.service';
import { Agreement } from '../../../../../models/agreement.model';

@Component({
  selector: 'app-agreement-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './agreement-list.html'
})
export class AgreementList implements OnInit {
  agreements: Agreement[] = [];
  filteredAgreements: Agreement[] = [];
  searchTerm: string = '';

  isLoading: boolean = false;
  deleting: number | null = null;
  confirmDeleteId: number | null = null;
  error: string = '';

  constructor(
    private agreementService: AgreementService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAgreements();
  }

  loadAgreements(): void {
    this.isLoading = true;
    this.error = '';
    this.cdr.detectChanges();

    this.agreementService.getAgreements().subscribe({
      next: (res) => {
        this.agreements = res.data || [];
        this.applySearch();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load agreements';
        this.isLoading = false;
        this.toast.error('Error', this.error);
        this.cdr.detectChanges();
      }
    });
  }

  refreshData(): void {
    this.searchTerm = '';
    this.loadAgreements();
  }

  onSearch(): void {
    this.applySearch();
    this.cdr.detectChanges();
  }

  applySearch(): void {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) {
      this.filteredAgreements = [...this.agreements];
      return;
    }
    this.filteredAgreements = this.agreements.filter(a =>
      a.title.toLowerCase().includes(term) ||
      a.loan_type.toLowerCase().includes(term)
    );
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

    this.agreementService.deleteAgreement(id).subscribe({
      next: (res) => {
        this.agreements = this.agreements.filter(a => a.id !== id);
        this.filteredAgreements = this.filteredAgreements.filter(a => a.id !== id);

        this.deleting = null;
        this.confirmDeleteId = null;

        this.toast.success('Success', res?.message || 'Agreement deleted successfully');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.deleting = null;
        this.confirmDeleteId = null;
        this.cdr.detectChanges();

        let errorMessage = 'Failed to delete agreement';
        if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.status === 422) {
          errorMessage = 'Cannot delete agreement with associated records';
        } else if (err.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        }

        this.toast.error('Error', errorMessage);
        console.error('Error deleting agreement:', err);
      }
    });
  }

  trackById(index: number, item: Agreement): number {
    return item.id ?? index;
  }
}
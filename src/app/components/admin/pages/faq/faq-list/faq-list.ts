import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FaqService } from '../../../../../services/faq.service';
import { ToastService } from '../../../../../services/toast.service';
import { Faq } from '../../../../../models/faq.model';

@Component({
  selector: 'app-faq-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './faq-list.html'
})
export class FaqListComponent implements OnInit {
  faqs: Faq[] = [];
  filteredFaqs: Faq[] = [];
  searchTerm: string = '';

  isLoading: boolean = false;
  deleting: number | null = null;
  confirmDeleteId: number | null = null;
  error: string = '';

  constructor(
    private faqService: FaqService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadFaqs();
  }

  loadFaqs(): void {
    this.isLoading = true;
    this.error = '';
    this.cdr.detectChanges();

    this.faqService.getFaqs().subscribe({
      next: (res) => {
        this.faqs = res.data || [];
        this.applySearch();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load FAQs';
        this.isLoading = false;
        this.toast.error('Error', this.error);
        this.cdr.detectChanges();
      }
    });
  }

  refreshData(): void {
    this.searchTerm = '';
    this.loadFaqs();
  }

  onSearch(): void {
    this.applySearch();
    this.cdr.detectChanges();
  }

  applySearch(): void {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) {
      this.filteredFaqs = [...this.faqs];
      return;
    }
    this.filteredFaqs = this.faqs.filter(f =>
      f.question.toLowerCase().includes(term)
    );
  }

  /**
   * ✅ Show delete confirmation modal
   */
  confirmDelete(id: number): void {
    this.confirmDeleteId = id;
    this.cdr.detectChanges();
  }

  /**
   * ✅ Cancel delete
   */
  cancelDelete(): void {
    this.confirmDeleteId = null;
    this.deleting = null;
    this.cdr.detectChanges();
  }

  /**
   * ✅ Execute delete
   */
  doDelete(): void {
    if (!this.confirmDeleteId) return;

    const id = this.confirmDeleteId;
    this.deleting = id;
    this.cdr.detectChanges();

    this.faqService.deleteFaq(id).subscribe({
      next: (res) => {
        // ✅ Remove from both arrays
        this.faqs = this.faqs.filter(f => f.id !== id);
        this.filteredFaqs = this.filteredFaqs.filter(f => f.id !== id);

        // ✅ Clear delete state
        this.deleting = null;
        this.confirmDeleteId = null;

        // ✅ Show success message
        this.toast.success('Success', res?.message || 'FAQ deleted successfully');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.deleting = null;
        this.confirmDeleteId = null;
        this.cdr.detectChanges();

        let errorMessage = 'Failed to delete FAQ';
        if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.status === 422) {
          errorMessage = 'Cannot delete FAQ with associated records';
        } else if (err.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        }

        this.toast.error('Error', errorMessage);
        console.error('Error deleting FAQ:', err);
      }
    });
  }

  trackById(index: number, item: Faq): number {
    return item.id ?? index;
  }
}
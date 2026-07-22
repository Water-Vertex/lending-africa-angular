import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FaqService } from '../../../../../services/faq.service';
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
        this.faqs = res.data;
        this.applySearch();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load FAQs';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  refreshData(): void {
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

  confirmDelete(id: number): void {
    this.confirmDeleteId = id;
    this.cdr.detectChanges();
  }

  cancelDelete(): void {
    this.confirmDeleteId = null;
    this.cdr.detectChanges();
  }

  doDelete(): void {
    if (!this.confirmDeleteId) return;
    const id = this.confirmDeleteId;
    this.deleting = id;
    this.cdr.detectChanges();

    this.faqService.deleteFaq(id).subscribe({
      next: () => {
        this.faqs = this.faqs.filter(f => f.id !== id);
        this.applySearch();
        this.deleting = null;
        this.confirmDeleteId = null;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to delete FAQ';
        this.deleting = null;
        this.confirmDeleteId = null;
        this.cdr.detectChanges();
      }
    });
  }

  trackById(index: number, item: Faq): number {
    return item.id ?? index;
  }
}
// src/app/components/admin/pages/Faq/faq-edit/faq-edit.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FaqService } from '../../../../../services/faq.service';
import { Faq } from '../../../../../models/faq.model';

@Component({
  selector: 'app-faq-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './faq-edit.html'
})
export class FaqEditComponent implements OnInit {
  faqId!: number;

  form: Faq = {
    question: '',
    answer: '',
    sort_order: 0
  };

  isLoading: boolean = false;
  isSubmitting: boolean = false;
  errors: { [key: string]: string[] } = {};

  constructor(
    private faqService: FaqService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Route params subscribe logic for instant UI sync
    this.route.paramMap.subscribe(params => {
      this.faqId = Number(params.get('id'));
      if (this.faqId) {
        this.loadFaq();
      }
    });
  }

  loadFaq(): void {
    this.isLoading = true;
    this.cdr.detectChanges(); // Instant loading state render

    this.faqService.getFaq(this.faqId).subscribe({
      next: (res) => {
        this.form = {
          question: res.data.question,
          answer: res.data.answer,
          sort_order: res.data.sort_order ?? 0
        };
        this.isLoading = false;
        this.cdr.detectChanges(); // Instant UI sync after data fetch
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.router.navigate(['/admin/faqs']);
      }
    });
  }

  onSubmit(): void {
    this.isSubmitting = true;
    this.errors = {};
    this.cdr.detectChanges();

    this.faqService.updateFaq(this.faqId, this.form).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.cdr.detectChanges();
        this.router.navigate(['/admin/faqs']);
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err?.status === 422 && err?.error?.errors) {
          this.errors = err.error.errors;
        } else {
          this.errors = { general: [err?.error?.message || 'Failed to update FAQ'] };
        }
        this.cdr.detectChanges();
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/faqs']);
  }
}
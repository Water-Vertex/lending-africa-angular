// src/app/components/admin/pages/Faq/faq-add/faq-add.ts

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FaqService } from '../../../../../services/faq.service';
import { Faq } from '../../../../../models/faq.model';

@Component({
  selector: 'app-faq-add',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './faq-add.html'
})
export class FaqAddComponent {
  form: Faq = {
    question: '',
    answer: '',
    sort_order: 0
  };

  isSubmitting: boolean = false;
  errors: { [key: string]: string[] } = {};

  constructor(private faqService: FaqService, private router: Router) {}

  onSubmit(): void {
    this.isSubmitting = true;
    this.errors = {};

    this.faqService.createFaq(this.form).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/admin/faqs']);
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err?.status === 422 && err?.error?.errors) {
          this.errors = err.error.errors;
        } else {
          this.errors = { general: [err?.error?.message || 'Failed to create FAQ'] };
        }
      }
    });
  }
}
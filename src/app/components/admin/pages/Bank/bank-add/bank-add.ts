import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BankService } from '../../../../../services/bank.service';
import { ToastService } from '../../../../../services/toast.service';
import { BankPayload } from '../../../../../models/bank.model';

@Component({
  selector: 'app-bank-add',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './bank-add.html'
})
export class BankAdd {

  // Form data model
  form: BankPayload = { name: '', code: '', status: 'active' };
  
  // Loading state for submit button
  isSubmitting = false;
  
  // Validation errors from API
  errors: { [key: string]: string[] } = {};

  constructor(
    private bankService: BankService,
    private toast: ToastService,
    private router: Router
  ) {}

  /**
   * Handle form submission
   * Validates required fields and sends data to API
   */
  onSubmit(): void {
    // Check if required fields are filled
    if (!this.form.name.trim() || !this.form.code.trim()) {
      this.toast.error('Error', 'Please fill in all required fields');
      return;
    }

    // Set loading state and clear previous errors
    this.isSubmitting = true;
    this.errors = {};

    // Call API to create bank
    this.bankService.createBank(this.form).subscribe({
      next: (res) => {
        // Success - redirect to bank list
        this.isSubmitting = false;
        this.toast.success('Success', res.message || 'Bank added successfully');
        this.router.navigate(['/admin/banks']);
      },
      error: (err) => {
        // Handle error response
        this.isSubmitting = false;
        if (err.status === 422) {
          // Validation errors from backend
          this.errors = err.error.errors || {};
          this.toast.error('Validation Error', err.error.message || 'Please check the form');
        } else {
          // General error
          this.toast.error('Error', 'Failed to add bank');
        }
      }
    });
  }
}
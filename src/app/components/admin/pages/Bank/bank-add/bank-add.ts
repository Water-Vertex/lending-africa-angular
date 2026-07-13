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

  form: BankPayload = { name: '', code: '', status: 'active' };
  isSubmitting = false;
  errors: { [key: string]: string[] } = {};

  constructor(
    private bankService: BankService,
    private toast: ToastService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (!this.form.name.trim() || !this.form.code.trim()) {
      this.toast.error('Error', 'Fill the fields');
      return;
    }

    this.isSubmitting = true;
    this.errors = {};

    this.bankService.createBank(this.form).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.toast.success('Success', res.message || 'Bank added');
        this.router.navigate(['/admin/banks']);
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.status === 422) {
          this.errors = err.error.errors || {};
          this.toast.error('Validation Error', err.error.message || 'Form check karein');
        } else {
          this.toast.error('Error', 'Bank add nahi ho saka');
        }
      }
    });
  }
}
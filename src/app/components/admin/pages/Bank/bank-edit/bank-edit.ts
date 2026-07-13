import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BankService } from '../../../../../services/bank.service';
import { ToastService } from '../../../../../services/toast.service';
import { BankPayload } from '../../../../../models/bank.model';

@Component({
  selector: 'app-bank-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './bank-edit.html'
})
export class BankEdit implements OnInit {

  bankId!: number;
  form: BankPayload = { name: '', code: '', status: 'active' };
  isLoading = false;
  isSubmitting = false;
  errors: { [key: string]: string[] } = {};

  constructor(
    private bankService: BankService,
    private toast: ToastService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.bankId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadBank();
  }

  loadBank(): void {
    this.isLoading = true;
    this.bankService.getBank(this.bankId).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success && res.data) {
          this.form = {
            name: res.data.name,
            code: res.data.code,
            status: res.data.status
          };
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.toast.error('Error', 'Failed to load bank');
        console.error('Error loading bank:', err);
      }
    });
  }

  onSubmit(): void {
    if (!this.form.name.trim() || !this.form.code.trim()) {
      this.toast.error('Error', 'Fill the fields');
      return;
    }

    this.isSubmitting = true;
    this.errors = {};

    this.bankService.updateBank(this.bankId, this.form).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.toast.success('Success', res.message || 'Bank updated');
        this.router.navigate(['/admin/banks']);
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.status === 422) {
          this.errors = err.error.errors || {};
          this.toast.error('Validation Error', err.error.message || 'Form check karein');
        } else {
          this.toast.error('Error', 'Bank update nahi ho saka');
        }
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/banks']);
  }
}
import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css'
})
export class StaffForgotPassword {
  forgotPasswordForm: FormGroup;

  isLoading = false;
  successMsg = '';
  errorMsg = '';
  currentYear = new Date().getFullYear();

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private cdr: ChangeDetectorRef   // ✅ inject
  ) {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(): void {
    this.successMsg = '';
    this.errorMsg = '';

    if (this.forgotPasswordForm.invalid) {
      this.forgotPasswordForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    this.authService.staffForgotPassword({
      email: this.forgotPasswordForm.value.email
    }).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.successMsg = res?.message || 'Password reset link has been sent to your email.';
        this.forgotPasswordForm.reset();
        this.cdr.markForCheck();   // ✅ force view update
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err?.error?.message || 'Something went wrong. Please try again.';
        this.cdr.markForCheck();   // ✅ force view update
      }
    });
  }
}
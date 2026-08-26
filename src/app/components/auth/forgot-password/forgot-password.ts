import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  private fb          = inject(FormBuilder);
  private authService = inject(AuthService);

  form: FormGroup;
  isLoading   = false;
  successMsg  = '';
  errorMsg    = '';
  currentYear = new Date().getFullYear();

  constructor() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  onSubmit(): void {
    this.successMsg = '';
    this.errorMsg   = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    this.authService.forgotPassword(this.form.value.email).subscribe({
      next: (res) => {
        this.isLoading  = false;
        this.successMsg = res.message || 'Reset link sent! Please check your email.';
        this.form.reset();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg  = err?.error?.message || 'Something went wrong. Please try again.';
      },
    });
  }

  get emailControl() { return this.form.get('email'); }
}
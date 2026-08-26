import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../../services/auth.service';  // ✅ AuthService

// Custom validator: password & confirm password must match
function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('password_confirmation')?.value;
  return password && confirmPassword && password !== confirmPassword
    ? { passwordMismatch: true }
    : null;
}

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css'
})
export class StaffResetPassword  implements OnInit {
  resetPasswordForm: FormGroup;

  isLoading = false;
  successMsg = '';
  errorMsg = '';
  currentYear = new Date().getFullYear();

  showPassword = false;
  showConfirmPassword = false;

  linkInvalid = false;

  private email = '';
  private token = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,  // ✅ AuthService inject
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.resetPasswordForm = this.fb.group(
      {
        password: ['', [Validators.required, Validators.minLength(6)]],
        password_confirmation: ['', [Validators.required]]
      },
      { validators: passwordsMatchValidator }
    );
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.email = params['email'] || '';
      this.token = params['token'] || '';

      if (!this.email || !this.token) {
        this.linkInvalid = true;
        this.errorMsg = 'This reset link is invalid or incomplete. Please request a new one.';
      }
    });
  }

  onSubmit(): void {
    this.successMsg = '';

    if (this.linkInvalid) {
      return;
    }

    this.errorMsg = '';

    if (this.resetPasswordForm.invalid) {
      this.resetPasswordForm.markAllAsTouched();
      if (this.resetPasswordForm.hasError('passwordMismatch')) {
        this.errorMsg = 'Passwords do not match';
      }
      return;
    }

    this.isLoading = true;

    const payload = {
      email: this.email,
      token: this.token,
      password: this.resetPasswordForm.value.password,
      password_confirmation: this.resetPasswordForm.value.password_confirmation
    };

    // ✅ AuthService ki staffResetPassword() method call
    this.authService.staffResetPassword(payload).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.successMsg = res?.message || 'Password changed successfully.';
        this.resetPasswordForm.reset();

        setTimeout(() => {
          this.router.navigate(['/staff/login']);
        }, 2000);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err?.error?.message || 'Failed to reset password. Please try again.';
      }
    });
  }

  // Toggle password visibility
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }
}
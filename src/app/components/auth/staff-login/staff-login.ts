import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { Router, RouterLink } from '@angular/router';  // ✅ RouterLink import

@Component({
  selector: 'app-staff-login',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule,
    RouterLink  // ✅ RouterLink add
  ],
  templateUrl: './staff-login.html',
  styleUrls: ['./staff-login.css']
})
export class StaffLogin {
  private fb          = inject(FormBuilder);
  private authService = inject(AuthService);
  private router      = inject(Router);

  staffLoginForm: FormGroup;
  isLoading    = false;
  showPassword = false;
  currentYear  = new Date().getFullYear();
  successMsg   = '';
  errorMsg     = '';

  constructor() {
    this.staffLoginForm = this.fb.group({
      staff_code: ['', [Validators.required, Validators.minLength(3)]],
      password:   ['', [Validators.required, Validators.minLength(6)]],
      remember:   [false],
    });
  }

  onSubmit(): void {
    this.successMsg = '';
    this.errorMsg   = '';

    if (this.staffLoginForm.valid) {
      this.isLoading = true;

      this.authService.staffLogin(this.staffLoginForm.value).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.router.navigate(['/staff/dashboard']);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMsg  = error.error?.message || 'Login failed. Please check your credentials.';
        },
      });
    } else {
      Object.keys(this.staffLoginForm.controls).forEach(key =>
        this.staffLoginForm.get(key)?.markAsTouched()
      );
    }
  }
}
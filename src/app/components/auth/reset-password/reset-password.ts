import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.html',
})
export class ResetPassword implements OnInit {
  private fb          = inject(FormBuilder);
  private authService = inject(AuthService);
  private route       = inject(ActivatedRoute);
  private router      = inject(Router);

  form: FormGroup;
  isLoading        = false;
  successMsg       = '';
  errorMsg         = '';
  showPassword     = false;
  showConfirm      = false;
  currentYear      = new Date().getFullYear();
  tokenInvalid     = false;

  private token = '';
  private email = '';

  constructor() {
    this.form = this.fb.group({
      password:              ['', [Validators.required, Validators.minLength(8)]],
      password_confirmation: ['', [Validators.required]],
    }, { validators: this.passwordsMatch });
  }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    this.email = this.route.snapshot.queryParamMap.get('email') || '';

    if (!this.token || !this.email) {
      this.tokenInvalid = true;
    }
  }

  passwordsMatch(group: AbstractControl) {
    const pass    = group.get('password')?.value;
    const confirm = group.get('password_confirmation')?.value;
    return pass === confirm ? null : { mismatch: true };
  }

  onSubmit(): void {
    this.successMsg = '';
    this.errorMsg   = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    this.authService.resetPassword({
      email:                 this.email,
      token:                 this.token,
      password:              this.form.value.password,
      password_confirmation: this.form.value.password_confirmation,
    }).subscribe({
      next: (res) => {
        this.isLoading  = false;
        this.successMsg = res.message || 'Password reset successfully!';
        setTimeout(() => this.router.navigate(['/login']), 3000);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg  = err?.error?.message || 'Something went wrong. Please try again.';
      },
    });
  }

  get passwordControl()      { return this.form.get('password'); }
  get confirmControl()       { return this.form.get('password_confirmation'); }
  get passwordsMismatch()    { return this.form.errors?.['mismatch'] && this.confirmControl?.touched; }
}
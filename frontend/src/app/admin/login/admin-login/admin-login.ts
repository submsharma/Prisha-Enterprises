import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminAuthService } from '../../../core/services/admin-auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.scss',
})
export class AdminLogin {
  private fb = inject(FormBuilder);
  private authService = inject(AdminAuthService);
  private router = inject(Router);
  currentYear = new Date().getFullYear();
  isLoading = false;
  showPassword = false;
  errorMessage = '';

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],

    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  get email() {
    return this.loginForm.controls.email;
  }

  get password() {
    return this.loginForm.controls.password;
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  login(): void {
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();

      return;
    }

    this.isLoading = true;

    const payload = this.loginForm.getRawValue();

    this.authService.login(payload.email, payload.password).subscribe({
      next: (response) => {
        this.isLoading = false;

        if (response.success && response.data) {
          localStorage.setItem('admin_token', response.data.token);

          localStorage.setItem('admin_user', JSON.stringify(response.data.admin));

          this.router.navigate(['/admin/dashboard']);
        }
      },

      error: (error) => {
        this.isLoading = false;

        this.errorMessage = error?.error?.message || 'Unable to login. Please try again.';
      },
    });
  }
}

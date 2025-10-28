import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { filter, take } from 'rxjs/operators';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mt-5">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-4">
          <div class="card">
            <div class="card-body">
              <h3 class="card-title text-center mb-4">
                <i class="fas fa-sign-in-alt me-2"></i>Login
              </h3>
              
              <form (ngSubmit)="onSubmit()" #loginForm="ngForm">
                <div class="mb-3">
                  <label for="email" class="form-label">Email</label>
                  <input 
                    type="email" 
                    class="form-control" 
                    id="email"
                    name="email"
                    [(ngModel)]="credentials.email" 
                    required 
                    email
                    #email="ngModel"
                    [class.is-invalid]="email.invalid && email.touched">
                  <div class="invalid-feedback" *ngIf="email.invalid && email.touched">
                    Please enter a valid email address.
                  </div>
                </div>
                
                <div class="mb-3">
                  <label for="password" class="form-label">Password</label>
                  <input 
                    type="password" 
                    class="form-control" 
                    id="password"
                    name="password"
                    [(ngModel)]="credentials.password" 
                    required
                    minlength="6"
                    #password="ngModel"
                    [class.is-invalid]="password.invalid && password.touched">
                  <div class="invalid-feedback" *ngIf="password.invalid && password.touched">
                    Password must be at least 6 characters long.
                  </div>
                </div>
                
                <div class="alert alert-danger" *ngIf="errorMessage">
                  <i class="fas fa-exclamation-triangle me-2"></i>
                  {{ errorMessage }}
                </div>
                
                <div class="d-grid mb-3">
                  <button 
                    type="submit" 
                    class="btn btn-primary" 
                    [disabled]="!loginForm.form.valid || loading">
                    <span *ngIf="!loading">
                      <i class="fas fa-sign-in-alt me-2"></i>Sign In
                    </span>
                    <span *ngIf="loading">
                      <span class="spinner-border spinner-border-sm me-2"></span>Signing in...
                    </span>
                  </button>
                </div>
              </form>
              
              <hr>
              
              <div class="text-center">
                <p class="mb-2">
                  <a href="#" (click)="showForgotPassword = !showForgotPassword" class="text-decoration-none">
                    Forgot your password?
                  </a>
                </p>
                <p class="mb-0">
                  Don't have an account? 
                  <a routerLink="/register" class="text-decoration-none">Sign up</a>
                </p>
              </div>
              
              <!-- Forgot Password Section -->
              <div class="mt-3" *ngIf="showForgotPassword">
                <hr>
                <h6>Reset Password</h6>
                <form (ngSubmit)="onForgotPassword()" #forgotForm="ngForm">
                  <div class="mb-3">
                    <input 
                      type="email" 
                      class="form-control" 
                      placeholder="Enter your email"
                      name="forgotEmail"
                      [(ngModel)]="forgotEmail" 
                      required 
                      email>
                  </div>
                  <button 
                    type="submit" 
                    class="btn btn-outline-primary btn-sm"
                    [disabled]="!forgotForm.form.valid || forgotLoading">
                    <span *ngIf="!forgotLoading">Send Reset Link</span>
                    <span *ngIf="forgotLoading">Sending...</span>
                  </button>
                </form>
                <div class="alert alert-success mt-2" *ngIf="forgotSuccessMessage">
                  {{ forgotSuccessMessage }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card {
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      border: none;
    }
    
    .btn {
      border-radius: 8px;
    }
    
    .form-control {
      border-radius: 8px;
    }
    
    .alert {
      border-radius: 8px;
    }
  `]
})
export class LoginComponent {
  credentials = {
    email: '',
    password: ''
  };
  
  loading = false;
  errorMessage = '';
  
  // Forgot password
  showForgotPassword = false;
  forgotEmail = '';
  forgotLoading = false;
  forgotSuccessMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (!this.credentials.email || !this.credentials.password) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials).subscribe({
      next: (response) => {
        console.log('Login response received:', response);
        this.loading = false;
        
        // Check if login was actually successful
        if (response.status === 'success' && response.data) {
          console.log('Login successful - waiting for auth state update');
          
          // Wait for authentication state to be set to true
          this.authService.isAuthenticated$
            .pipe(
              filter(isAuth => isAuth === true), // Wait for authentication to be true
              take(1) // Take only the first emission
            )
            .subscribe(() => {
              console.log('Auth state confirmed - redirecting to challenges');
              this.router.navigate(['/challenges']);
            });
        } else {
          console.log('Login failed with error:', response.message);
          this.errorMessage = response.message || 'Login failed. Please check your credentials and try again.';
        }
      },
      error: (error) => {
        console.error('Login HTTP error:', error);
        this.loading = false;
        
        if (error.error && error.error.message) {
          this.errorMessage = error.error.message;
        } else if (error.error && typeof error.error === 'string') {
          this.errorMessage = error.error;
        } else {
          this.errorMessage = 'Login failed. Please check your credentials and try again.';
        }
      }
    });
  }

  onForgotPassword(): void {
    if (!this.forgotEmail) {
      return;
    }

    this.forgotLoading = true;
    this.forgotSuccessMessage = '';

    this.authService.forgotPassword(this.forgotEmail).subscribe({
      next: (response) => {
        this.forgotLoading = false;
        this.forgotSuccessMessage = 'Password reset link sent to your email!';
        this.forgotEmail = '';
      },
      error: (error) => {
        this.forgotLoading = false;
        console.error('Forgot password failed:', error);
      }
    });
  }
}
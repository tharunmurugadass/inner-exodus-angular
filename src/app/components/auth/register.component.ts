import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mt-5">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <div class="card">
            <div class="card-body">
              <h3 class="card-title text-center mb-4">
                <i class="fas fa-user-plus me-2"></i>Create Account
              </h3>
              
              <form (ngSubmit)="onSubmit()" #registerForm="ngForm">
                <div class="mb-3">
                  <label for="username" class="form-label">Username</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    id="username"
                    name="username"
                    [(ngModel)]="userData.username" 
                    required
                    minlength="3"
                    maxlength="50"
                    #username="ngModel"
                    [class.is-invalid]="username.invalid && username.touched">
                  <div class="invalid-feedback" *ngIf="username.invalid && username.touched">
                    Username is required (3-50 characters).
                  </div>
                </div>
                
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label for="firstName" class="form-label">First Name (Optional)</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      id="firstName"
                      name="firstName"
                      [(ngModel)]="userData.firstName">
                  </div>
                  
                  <div class="col-md-6 mb-3">
                    <label for="lastName" class="form-label">Last Name (Optional)</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      id="lastName"
                      name="lastName"
                      [(ngModel)]="userData.lastName">
                  </div>
                </div>
                
                <div class="mb-3">
                  <label for="email" class="form-label">Email</label>
                  <input 
                    type="email" 
                    class="form-control" 
                    id="email"
                    name="email"
                    [(ngModel)]="userData.email" 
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
                    [(ngModel)]="userData.password" 
                    required
                    minlength="6"
                    #password="ngModel"
                    [class.is-invalid]="password.invalid && password.touched">
                  <div class="invalid-feedback" *ngIf="password.invalid && password.touched">
                    Password must be at least 6 characters long.
                  </div>
                </div>
                
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label for="dateOfBirth" class="form-label">Date of Birth (Optional)</label>
                    <input 
                      type="date" 
                      class="form-control" 
                      id="dateOfBirth"
                      name="dateOfBirth"
                      [(ngModel)]="userData.dateOfBirth">
                  </div>
                  
                  <div class="col-md-6 mb-3">
                    <label for="gender" class="form-label">Gender (Optional)</label>
                    <select 
                      class="form-control" 
                      id="gender"
                      name="gender"
                      [(ngModel)]="userData.gender">
                      <option value="">Select Gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                      <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                    </select>
                  </div>
                </div>
                
                <div class="alert alert-danger" *ngIf="errorMessage">
                  <i class="fas fa-exclamation-triangle me-2"></i>
                  {{ errorMessage }}
                </div>
                
                <div class="alert alert-success" *ngIf="successMessage">
                  <i class="fas fa-check-circle me-2"></i>
                  {{ successMessage }}
                </div>
                
                <div class="d-grid mb-3">
                  <button 
                    type="submit" 
                    class="btn btn-primary" 
                    [disabled]="!registerForm.form.valid || loading">
                    <span *ngIf="!loading">
                      <i class="fas fa-user-plus me-2"></i>Create Account
                    </span>
                    <span *ngIf="loading">
                      <span class="spinner-border spinner-border-sm me-2"></span>Creating account...
                    </span>
                  </button>
                </div>
              </form>
              
              <hr>
              
              <div class="text-center">
                <p class="mb-0">
                  Already have an account? 
                  <a routerLink="/login" class="text-decoration-none">Sign in</a>
                </p>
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
export class RegisterComponent {
  userData = {
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    dateOfBirth: '',
    gender: '',
    timezone: 'UTC',
    preferredLanguage: 'en'
  };
  
  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (!this.userData.username || !this.userData.email || !this.userData.password) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.register(this.userData).subscribe({
      next: (response) => {
        console.log('Registration successful:', response);
        this.loading = false;
        this.successMessage = 'Account created successfully! Please check your email for verification.';
        
        // Redirect to login after a short delay
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        console.error('Registration failed:', error);
        this.loading = false;
        
        if (error.error && error.error.message) {
          this.errorMessage = error.error.message;
        } else if (error.error && typeof error.error === 'string') {
          this.errorMessage = error.error;
        } else {
          this.errorMessage = 'Registration failed. Please try again.';
        }
      }
    });
  }
}

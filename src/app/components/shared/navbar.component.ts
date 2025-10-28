import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
      <div class="container">
        <a class="navbar-brand" routerLink="/">
          <i class="fas fa-mountain me-2"></i>Inner Exodus
        </a>
        
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto">
            <li class="nav-item">
              <a class="nav-link" routerLink="/challenges" routerLinkActive="active">
                <i class="fas fa-trophy me-1"></i>Challenges
              </a>
            </li>
            <li class="nav-item" *ngIf="isAuthenticated">
              <a class="nav-link" routerLink="/challenges/create" routerLinkActive="active">
                <i class="fas fa-plus me-1"></i>Create Challenge
              </a>
            </li>
            <li class="nav-item" *ngIf="isAuthenticated">
              <a class="nav-link" routerLink="/enrolled" routerLinkActive="active">
                <i class="fas fa-bookmark me-1"></i>My Challenges
              </a>
            </li>
          </ul>
          
          <ul class="navbar-nav">
            <li class="nav-item" *ngIf="!isAuthenticated">
              <a class="nav-link" routerLink="/login">
                <i class="fas fa-sign-in-alt me-1"></i>Login
              </a>
            </li>
            <li class="nav-item" *ngIf="!isAuthenticated">
              <a class="nav-link" routerLink="/register">
                <i class="fas fa-user-plus me-1"></i>Register
              </a>
            </li>
            
            <li class="nav-item dropdown" *ngIf="isAuthenticated">
              <a class="nav-link dropdown-toggle" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown">
                <i class="fas fa-user-circle me-1"></i>
                {{ currentUser?.firstName || 'User' }}
              </a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item" href="#"><i class="fas fa-user me-2"></i>Profile</a></li>
                <li><a class="dropdown-item" href="#"><i class="fas fa-cog me-2"></i>Settings</a></li>
                <li><hr class="dropdown-divider"></li>
                <li>
                  <a class="dropdown-item" href="#" (click)="logout()">
                    <i class="fas fa-sign-out-alt me-2"></i>Logout
                  </a>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar-brand {
      font-weight: bold;
      font-size: 1.5rem;
    }
    
    .nav-link {
      border-radius: 5px;
      margin: 0 2px;
    }
    
    .nav-link:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }
    
    .nav-link.active {
      background-color: rgba(255, 255, 255, 0.2);
      font-weight: bold;
    }
  `]
})
export class NavbarComponent implements OnInit {
  isAuthenticated = false;
  currentUser: any = null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    // Debug authentication state
    console.log('=== NAVBAR DEBUG ===');
    console.log('Token in localStorage:', localStorage.getItem('access_token'));
    console.log('User data in localStorage:', localStorage.getItem('user_data'));
    console.log('Initial isAuthenticated value:', this.authService.isAuthenticated());
    console.log('Initial currentUser value:', this.authService.getCurrentUser());
    
    this.authService.isAuthenticated$.subscribe(isAuth => {
      console.log('🔐 NAVBAR: Auth state changed:', isAuth);
      this.isAuthenticated = isAuth;
    });
    
    this.authService.currentUser$.subscribe(user => {
      console.log('👤 NAVBAR: User changed:', user);
      this.currentUser = user;
    });
    
    // Don't call checkAuthStatus here as it's already called in the service constructor
    // and might interfere with the login process
    console.log('=== NAVBAR INIT COMPLETE ===');
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        console.log('Logged out successfully');
      },
      error: (error) => {
        console.error('Logout error:', error);
        // Even if logout request fails, clear local data
      }
    });
  }
}

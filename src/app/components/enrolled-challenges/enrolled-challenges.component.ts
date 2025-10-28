import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ChallengeService } from '../../services/challenge.service';

@Component({
  selector: 'app-enrolled-challenges',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container">
      <div class="row mb-4">
        <div class="col">
          <h1 class="display-4 text-center mb-0">
            <i class="fas fa-calendar-check text-success me-3"></i>
            My Challenges
          </h1>
          <p class="text-center text-muted fs-5">Track your progress and stay motivated</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="card">
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-4">
                  <label class="form-label fw-bold">Status</label>
                  <select class="form-select" [(ngModel)]="selectedStatus" (change)="onFilterChange()">
                    <option value="">All Statuses</option>
                    <option value="ENROLLED">Enrolled</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="PAUSED">Paused</option>
                    <option value="ABANDONED">Abandoned</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label fw-bold">Sort By</label>
                  <select class="form-select" [(ngModel)]="sortBy" (change)="onFilterChange()">
                    <option value="enrollmentDate">Enrollment Date</option>
                    <option value="startDate">Start Date</option>
                    <option value="progress">Progress</option>
                    <option value="challengeName">Challenge Name</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <div class="d-flex align-items-end h-100">
                    <button class="btn btn-outline-primary w-100" (click)="refreshData()">
                      <i class="fas fa-sync-alt me-2"></i>Refresh
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="row mb-4" *ngIf="summary">
        <div class="col-md-3 mb-3">
          <div class="card text-center border-primary">
            <div class="card-body">
              <div class="h2 text-primary mb-0">{{summary.active}}</div>
              <small class="text-muted">Active Challenges</small>
            </div>
          </div>
        </div>
        <div class="col-md-3 mb-3">
          <div class="card text-center border-success">
            <div class="card-body">
              <div class="h2 text-success mb-0">{{summary.completed}}</div>
              <small class="text-muted">Completed</small>
            </div>
          </div>
        </div>
        <div class="col-md-3 mb-3">
          <div class="card text-center border-info">
            <div class="card-body">
              <div class="h2 text-info mb-0">{{summary.totalPoints}}</div>
              <small class="text-muted">Total Points</small>
            </div>
          </div>
        </div>
        <div class="col-md-3 mb-3">
          <div class="card text-center border-warning">
            <div class="card-body">
              <div class="h2 text-warning mb-0">{{summary.currentStreak}}</div>
              <small class="text-muted">Current Streak</small>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div class="text-center py-5" *ngIf="loading">
        <div class="loading-spinner"></div>
        <p class="mt-2">Loading your challenges...</p>
      </div>

      <!-- Error -->
      <div class="alert alert-danger" *ngIf="error">
        <i class="fas fa-exclamation-triangle me-2"></i>
        {{error}}
      </div>

      <!-- Empty State -->
      <div class="text-center py-5" *ngIf="!loading && !error && enrollments.length === 0">
        <div class="mb-4">
          <i class="fas fa-calendar-plus fa-4x text-muted"></i>
        </div>
        <h3 class="text-muted mb-3">No Challenges Yet</h3>
        <p class="text-muted mb-4">Start your transformation journey by enrolling in a challenge!</p>
        <a routerLink="/challenges" class="btn btn-primary btn-lg">
          <i class="fas fa-search me-2"></i>Browse Challenges
        </a>
      </div>

      <!-- Enrolled Challenges -->
      <div class="row" *ngIf="!loading && !error && enrollments.length > 0">
        <div class="col-12 mb-3">
          <h3 class="mb-0">
            Your Challenges 
            <span class="text-muted fs-6">({{totalCount}} total)</span>
          </h3>
        </div>
        
        <div class="col-lg-6 mb-4" *ngFor="let enrollment of enrollments">
          <div class="card h-100 enrollment-card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <div>
                <h5 class="mb-0">{{enrollment.challengeTitle}}</h5>
                <small class="text-muted">
                  <i class="fas fa-calendar me-1"></i>
                  Enrolled on {{formatDate(enrollment.enrollmentDate)}}
                </small>
              </div>
              <span class="badge" [class]="getStatusBadgeClass(enrollment.status)">
                {{getStatusDisplayName(enrollment.status)}}
              </span>
            </div>
            
            <div class="card-body">
              <!-- Progress Bar -->
              <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <small class="fw-bold">Progress</small>
                  <small class="text-muted">{{enrollment.completionPercentage}}%</small>
                </div>
                <div class="progress">
                  <div class="progress-bar" 
                       [class]="getProgressBarClass(enrollment.status)"
                       [style.width.%]="enrollment.completionPercentage">
                  </div>
                </div>
              </div>

              <!-- Stats -->
              <div class="row text-center mb-3">
                <div class="col-4">
                  <div class="stat-box">
                    <div class="h6 mb-0 text-primary">{{enrollment.currentDay}}</div>
                    <small class="text-muted">Current Day</small>
                  </div>
                </div>
                <div class="col-4">
                  <div class="stat-box">
                    <div class="h6 mb-0 text-info">{{enrollment.totalPointsEarned || 0}}</div>
                    <small class="text-muted">Points Earned</small>
                  </div>
                </div>
                <div class="col-4">
                  <div class="stat-box">
                    <div class="h6 mb-0 text-warning">{{enrollment.streakCount || 0}}</div>
                    <small class="text-muted">Streak</small>
                  </div>
                </div>
              </div>

              <!-- Dates -->
              <div class="row small text-muted mb-3">
                <div class="col-6">
                  <i class="fas fa-play me-1"></i>
                  Started: {{formatDate(enrollment.startDate)}}
                </div>
                <div class="col-6">
                  <i class="fas fa-flag-checkered me-1"></i>
                  <span *ngIf="enrollment.actualEndDate">
                    Completed: {{formatDate(enrollment.actualEndDate)}}
                  </span>
                  <span *ngIf="!enrollment.actualEndDate">
                    Target: {{formatDate(enrollment.expectedEndDate)}}
                  </span>
                </div>
              </div>

              <!-- Notes -->
              <div class="mb-3" *ngIf="enrollment.notes">
                <small class="fw-bold">Notes:</small>
                <p class="small text-muted mb-0">{{enrollment.notes}}</p>
              </div>

              <!-- Actions -->
              <div class="d-flex gap-2 flex-wrap">
                <a [routerLink]="['/challenges', enrollment.challengeId]" 
                   class="btn btn-outline-primary btn-sm">
                  <i class="fas fa-eye me-1"></i>View Details
                </a>
                
                <button *ngIf="enrollment.status === 'IN_PROGRESS'" 
                        class="btn btn-outline-warning btn-sm"
                        (click)="pauseEnrollment(enrollment.enrollmentId)">
                  <i class="fas fa-pause me-1"></i>Pause
                </button>
                
                <button *ngIf="enrollment.status === 'PAUSED'" 
                        class="btn btn-outline-success btn-sm"
                        (click)="resumeEnrollment(enrollment.enrollmentId)">
                  <i class="fas fa-play me-1"></i>Resume
                </button>
                
                <button *ngIf="enrollment.status === 'IN_PROGRESS'" 
                        class="btn btn-primary btn-sm">
                  <i class="fas fa-plus me-1"></i>Log Progress
                </button>
                
                <button *ngIf="enrollment.status === 'COMPLETED'" 
                        class="btn btn-outline-info btn-sm">
                  <i class="fas fa-chart-line me-1"></i>View Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="row mt-4" *ngIf="totalPages > 1">
        <div class="col-12">
          <nav>
            <ul class="pagination justify-content-center">
              <li class="page-item" [class.disabled]="currentPage === 0">
                <button class="page-link" (click)="changePage(currentPage - 1)">Previous</button>
              </li>
              <li class="page-item" 
                  *ngFor="let page of getPageNumbers()" 
                  [class.active]="page === currentPage">
                <button class="page-link" (click)="changePage(page)">{{page + 1}}</button>
              </li>
              <li class="page-item" [class.disabled]="currentPage === totalPages - 1">
                <button class="page-link" (click)="changePage(currentPage + 1)">Next</button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .enrollment-card {
      transition: transform 0.2s ease;
    }
    
    .enrollment-card:hover {
      transform: translateY(-3px);
    }
    
    .stat-box {
      padding: 8px 0;
      border-right: 1px solid #dee2e6;
    }
    
    .stat-box:last-child {
      border-right: none;
    }
    
    .progress {
      height: 8px;
    }
    
    .card-header {
      background-color: #f8f9fa;
      border-bottom: 1px solid #dee2e6;
    }
  `]
})
export class EnrolledChallengesComponent implements OnInit {
  enrollments: any[] = [];
  loading = true;
  error: string | null = null;

  // Summary data
  summary = {
    active: 0,
    completed: 0,
    totalPoints: 0,
    currentStreak: 0
  };

  // Pagination
  totalCount = 0;
  currentPage = 0;
  totalPages = 0;
  pageSize = 10;

  // Filters
  selectedStatus = '';
  sortBy = 'enrollmentDate';

  constructor(private challengeService: ChallengeService) {}

  ngOnInit(): void {
    this.loadEnrolledChallenges();
  }

  loadEnrolledChallenges(): void {
    this.loading = true;
    this.error = null;

    this.challengeService.getEnrolledChallenges(
      this.selectedStatus,
      this.pageSize,
      this.currentPage * this.pageSize
    ).subscribe({
      next: (response) => {
        this.enrollments = response.data.enrollments || [];
        this.totalCount = response.data.totalCount || 0;
        this.totalPages = response.data.totalPages || 0;
        this.updateSummary();
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load enrolled challenges. Please try again.';
        this.loading = false;
        console.error('Error loading enrolled challenges:', error);
      }
    });
  }

  updateSummary(): void {
    this.summary = {
      active: this.enrollments.filter(e => e.status === 'IN_PROGRESS' || e.status === 'ENROLLED').length,
      completed: this.enrollments.filter(e => e.status === 'COMPLETED').length,
      totalPoints: this.enrollments.reduce((sum, e) => sum + (e.totalPointsEarned || 0), 0),
      currentStreak: Math.max(...this.enrollments.map(e => e.streakCount || 0), 0)
    };
  }

  onFilterChange(): void {
    this.currentPage = 0;
    this.loadEnrolledChallenges();
  }

  changePage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.loadEnrolledChallenges();
    }
  }

  getPageNumbers(): number[] {
    const pages = [];
    const start = Math.max(0, this.currentPage - 2);
    const end = Math.min(this.totalPages, start + 5);
    
    for (let i = start; i < end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  refreshData(): void {
    this.loadEnrolledChallenges();
  }

  pauseEnrollment(enrollmentId: number): void {
    const reason = prompt('Why are you pausing this challenge? (Optional)');
    
    this.challengeService.pauseEnrollment(enrollmentId, reason || undefined).subscribe({
      next: () => {
        const enrollment = this.enrollments.find(e => e.enrollmentId === enrollmentId);
        if (enrollment) {
          enrollment.status = 'PAUSED';
        }
        this.updateSummary();
        alert('Challenge paused successfully.');
      },
      error: (error) => {
        console.error('Error pausing enrollment:', error);
        alert('Failed to pause challenge. Please try again.');
      }
    });
  }

  resumeEnrollment(enrollmentId: number): void {
    this.challengeService.resumeEnrollment(enrollmentId).subscribe({
      next: () => {
        const enrollment = this.enrollments.find(e => e.enrollmentId === enrollmentId);
        if (enrollment) {
          enrollment.status = 'IN_PROGRESS';
        }
        this.updateSummary();
        alert('Challenge resumed successfully.');
      },
      error: (error) => {
        console.error('Error resuming enrollment:', error);
        alert('Failed to resume challenge. Please try again.');
      }
    });
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'ENROLLED': return 'bg-info';
      case 'IN_PROGRESS': return 'bg-primary';
      case 'COMPLETED': return 'bg-success';
      case 'PAUSED': return 'bg-warning text-dark';
      case 'ABANDONED': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  getStatusDisplayName(status: string): string {
    switch (status) {
      case 'ENROLLED': return 'Enrolled';
      case 'IN_PROGRESS': return 'In Progress';
      case 'COMPLETED': return 'Completed';
      case 'PAUSED': return 'Paused';
      case 'ABANDONED': return 'Abandoned';
      default: return status;
    }
  }

  getProgressBarClass(status: string): string {
    switch (status) {
      case 'COMPLETED': return 'bg-success';
      case 'IN_PROGRESS': return 'bg-primary';
      case 'PAUSED': return 'bg-warning';
      case 'ABANDONED': return 'bg-danger';
      default: return 'bg-info';
    }
  }
}

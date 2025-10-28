import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ChallengeService } from '../../services/challenge.service';
import { DailyTaskService } from '../../services/daily-task.service';
import { AuthService } from '../../services/auth.service';
import { ChallengeDetailModalComponent } from '../challenge-detail-modal/challenge-detail-modal.component';
import { 
  Challenge, 
  CategoryInfo, 
  ChallengeCategory, 
  DifficultyLevel,
  EnrollmentStatus 
} from '../../models/challenge.model';
import { ChallengeTask } from '../../models/daily-task.model';

@Component({
  selector: 'app-challenge-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ChallengeDetailModalComponent],
  template: `
    <div class="container">
      <div class="row mb-4">
        <div class="col">
          <h1 class="display-4 text-center mb-0">
            <i class="fas fa-trophy text-warning me-3"></i>
            Discover Challenges
          </h1>
          <p class="text-center text-muted fs-5">Transform your life, one challenge at a time</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="card">
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-3">
                  <label class="form-label fw-bold">Category</label>
                  <select class="form-select" [(ngModel)]="selectedCategory" (change)="onFilterChange()">
                    <option value="">All Categories</option>
                    <option value="EMOTIONAL">Emotional</option>
                    <option value="MENTAL">Mental</option>
                    <option value="PHYSICAL">Physical</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label fw-bold">Difficulty</label>
                  <select class="form-select" [(ngModel)]="selectedDifficulty" (change)="onFilterChange()">
                    <option value="">All Levels</option>
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label fw-bold">Subscription</label>
                  <select class="form-select" [(ngModel)]="selectedSubscription" (change)="onFilterChange()">
                    <option value="">All</option>
                    <option value="FREE">Free</option>
                    <option value="PREMIUM">Premium</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label fw-bold">Sort By</label>
                  <select class="form-select" [(ngModel)]="sortBy" (change)="onFilterChange()">
                    <option value="popularity">Popularity</option>
                    <option value="name">Name</option>
                    <option value="difficulty">Difficulty</option>
                    <option value="createdAt">Created Date</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Categories Overview -->
      <div class="row mb-4" *ngIf="categories.length > 0">
        <div class="col-12">
          <h3 class="mb-3">Categories</h3>
          <div class="row">
            <div class="col-md-4 mb-3" *ngFor="let category of categories">
              <div class="card h-100 category-card" 
                   [class]="'border-' + getCategoryClass(category.name)"
                   (click)="selectCategory(category.name)">
                <div class="card-body text-center">
                  <div class="category-icon mb-3" 
                       [style.color]="category.colorCode">
                    <i [class]="getCategoryIcon(category.name)" class="fa-3x"></i>
                  </div>
                  <h5 class="card-title">{{category.displayName}}</h5>
                  <p class="card-text text-muted">{{category.description}}</p>
                  <span class="badge rounded-pill" 
                        [class]="'bg-' + getCategoryClass(category.name)">
                    {{category.totalChallenges}} challenges
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div class="text-center py-5" *ngIf="loading">
        <div class="loading-spinner"></div>
        <p class="mt-2">Loading challenges...</p>
      </div>

      <!-- Error -->
      <div class="alert alert-danger" *ngIf="error">
        <i class="fas fa-exclamation-triangle me-2"></i>
        {{error}}
      </div>

      <!-- Challenges Grid -->
      <div class="row" *ngIf="!loading && !error">
        <div class="col-12 mb-3">
          <h3 class="mb-0">
            Challenges 
            <span class="text-muted fs-6">({{totalCount}} total)</span>
          </h3>
        </div>
        
        <div class="col-lg-4 col-md-6 mb-4" *ngFor="let challenge of challenges">
          <div class="card h-100 challenge-card">
            <div class="position-relative">
              <img [src]="getChallengeThumbnailUrl(challenge) || getDefaultThumbnail()" 
                   class="card-img-top challenge-thumbnail" 
                   [alt]="challenge.title"
                   (error)="onImageError($event)"
                   style="height: 200px; object-fit: cover; background-color: #f8f9fa;">
              <div class="position-absolute top-0 end-0 m-2">
                <span class="badge" 
                      [class]="'category-badge ' + getCategoryClass(challenge.category)">
                  {{getCategoryDisplayName(challenge.category)}}
                </span>
              </div>
              <div class="position-absolute bottom-0 start-0 m-2">
                <span class="badge" 
                      [class]="'difficulty-badge ' + getDifficultyClass(challenge.difficultyLevel)">
                  {{challenge.difficultyLevel.toLowerCase()}}
                </span>
              </div>
              <div class="position-absolute bottom-0 end-0 m-2" *ngIf="challenge.isPremium">
                <span class="badge bg-warning text-dark">
                  <i class="fas fa-crown me-1"></i>Premium
                </span>
              </div>
            </div>
            
            <div class="card-body d-flex flex-column">
              <h5 class="card-title">{{challenge.title}}</h5>
              <p class="card-text flex-grow-1">{{challenge.description}}</p>
              
              <div class="challenge-meta mb-3">
                <div class="row text-center small">
                  <div class="col-4">
                    <i class="fas fa-calendar-alt text-primary"></i>
                    <div>{{challenge.durationDays}} days</div>
                  </div>
                  <div class="col-4">
                    <i class="fas fa-clock text-info"></i>
                    <div>{{challenge.minDurationMinutes}}-{{challenge.maxDurationMinutes}} min</div>
                  </div>
                  <div class="col-4">
                    <i class="fas fa-star text-warning"></i>
                    <div>{{challenge.pointsPerCompletion}} pts</div>
                  </div>
                </div>
              </div>

              <div class="challenge-stats mb-3">
                <div class="row small text-muted">
                  <div class="col-6">
                    <i class="fas fa-users me-1"></i>
                    {{challenge.totalEnrollments}} enrolled
                  </div>
                  <div class="col-6">
                    <i class="fas fa-percentage me-1"></i>
                    {{challenge.averageCompletionRate}}% complete
                  </div>
                </div>
              </div>

              <div class="mt-auto">
                <div class="d-grid gap-2">
                  <button class="btn btn-primary" 
                          (click)="showChallengeDetails(challenge)">
                    <i class="fas fa-eye me-2"></i>View Details
                  </button>
                  
                  <!-- Show edit and delete buttons only to challenge creators -->
                  <ng-container *ngIf="canEditOrDelete(challenge)">
                    <button class="btn btn-outline-primary" 
                            (click)="editChallenge(challenge)"
                            title="Edit this challenge">
                      <i class="fas fa-edit me-2"></i>Edit
                    </button>
                    <button class="btn btn-outline-danger" 
                            (click)="deleteChallenge(challenge)"
                            title="Delete this challenge and all associated tasks and sessions">
                      <i class="fas fa-trash me-2"></i>Delete
                    </button>
                  </ng-container>
                  
                  <!-- Start/Continue button for all users -->
                  <button class="btn btn-outline-success" 
                          (click)="startChallenge(challenge)"
                          [disabled]="challenge.userEnrollmentStatus === EnrollmentStatus.COMPLETED">
                    <i class="fas fa-play me-2"></i>
                    <span *ngIf="challenge.userEnrollmentStatus === EnrollmentStatus.NOT_ENROLLED">Start Challenge</span>
                    <span *ngIf="challenge.userEnrollmentStatus === EnrollmentStatus.ENROLLED">Continue</span>
                    <span *ngIf="challenge.userEnrollmentStatus === EnrollmentStatus.IN_PROGRESS">Continue</span>
                    <span *ngIf="challenge.userEnrollmentStatus === EnrollmentStatus.COMPLETED">Completed</span>
                  </button>
                </div>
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

      <!-- Challenge Detail Modal -->
      <app-challenge-detail-modal
        [isOpen]="isModalOpen"
        [challenge]="selectedChallenge"
        [tasks]="selectedChallengeTasks"
        (close)="closeModal()">
      </app-challenge-detail-modal>
    </div>
  `,
  styles: [`
    .category-card {
      cursor: pointer;
      transition: transform 0.2s ease;
    }
    
    .category-card:hover {
      transform: translateY(-5px);
    }
    
    .challenge-card {
      transition: transform 0.2s ease;
    }
    
    .challenge-card:hover {
      transform: translateY(-3px);
    }
    
    .category-icon {
      transition: transform 0.3s ease;
    }
    
    .category-card:hover .category-icon {
      transform: scale(1.1);
    }
    
    .challenge-meta {
      border-top: 1px solid #dee2e6;
      border-bottom: 1px solid #dee2e6;
      padding: 10px 0;
    }
    
    .challenge-thumbnail {
      transition: transform 0.3s ease;
      border-radius: 0.375rem 0.375rem 0 0;
    }
    
    .challenge-card:hover .challenge-thumbnail {
      transform: scale(1.02);
    }
    
    .challenge-thumbnail::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(transparent 60%, rgba(0,0,0,0.1));
      pointer-events: none;
    }
  `]
})
export class ChallengeListComponent implements OnInit {
  challenges: Challenge[] = [];
  categories: CategoryInfo[] = [];
  loading = true;
  error: string | null = null;

  // Pagination
  totalCount = 0;
  currentPage = 0;
  totalPages = 0;
  pageSize = 50;

  // Filters
  selectedCategory = '';
  selectedDifficulty = '';
  selectedSubscription = '';
  sortBy = 'popularity';
  sortOrder = 'desc';

  // Expose enum for template
  EnrollmentStatus = EnrollmentStatus;

  // Modal properties
  isModalOpen = false;
  selectedChallenge: Challenge | null = null;
  selectedChallengeTasks: ChallengeTask[] = [];

  constructor(
    private challengeService: ChallengeService,
    private dailyTaskService: DailyTaskService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadChallenges();
  }

  loadCategories(): void {
    this.challengeService.getCategories().subscribe({
      next: (response) => {
        this.categories = response.data.categories;
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });
  }

  loadChallenges(): void {
    this.loading = true;
    this.error = null;

    const category = this.selectedCategory as ChallengeCategory;
    const difficulty = this.selectedDifficulty as DifficultyLevel;

    this.challengeService.getAllChallenges(
      category,
      difficulty,
      this.selectedSubscription,
      this.pageSize,
      this.currentPage * this.pageSize,
      this.sortBy,
      this.sortOrder
    ).subscribe({
      next: (response) => {
        this.challenges = response.data.challenges;
        this.totalCount = response.data.totalCount;
        this.totalPages = response.data.totalPages;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load challenges. Please try again.';
        this.loading = false;
        console.error('Error loading challenges:', error);
      }
    });
  }

  onFilterChange(): void {
    this.currentPage = 0;
    this.loadChallenges();
  }

  changePage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.loadChallenges();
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

  selectCategory(categoryName: string): void {
    this.selectedCategory = categoryName;
    this.onFilterChange();
  }

  showChallengeDetails(challenge: Challenge): void {
    if (challenge.id) {
      this.selectedChallenge = challenge;
      // Use tasks from challenge data if available, otherwise load separately
      if (challenge.challengeTasks && challenge.challengeTasks.length > 0) {
        this.selectedChallengeTasks = challenge.challengeTasks;
      } else {
        this.loadChallengeTasksForModal(challenge.id);
      }
      this.isModalOpen = true;
    }
  }

  startChallenge(challenge: Challenge): void {
    if (challenge.id) {
      this.router.navigate(['/challenges', challenge.id, 'start']);
    }
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedChallenge = null;
    this.selectedChallengeTasks = [];
  }

  private loadChallengeTasksForModal(challengeId: number): void {
    // Fallback method - only used if tasks are not included in challenge data
    this.dailyTaskService.getChallengeTasksByChallengeId(challengeId).subscribe({
      next: (response) => {
        if (response.status === 'success' && response.data) {
          this.selectedChallengeTasks = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading challenge tasks for modal:', error);
        this.selectedChallengeTasks = [];
      }
    });
  }

  enrollInChallenge(challenge: Challenge): void {
    if (challenge.id) {
      const enrollment = {
        startDate: new Date().toISOString().split('T')[0]
      };

      this.challengeService.enrollInChallenge(challenge.id, enrollment).subscribe({
        next: (response) => {
          challenge.userEnrollmentStatus = EnrollmentStatus.ENROLLED;
          alert('Successfully enrolled in challenge!');
        },
        error: (error) => {
          console.error('Error enrolling in challenge:', error);
          alert('Failed to enroll in challenge. Please try again.');
        }
      });
    }
  }

  editChallenge(challenge: Challenge): void {
    if (challenge.id) {
      this.router.navigate(['/challenges/edit', challenge.id]);
    }
  }

  deleteChallenge(challenge: Challenge): void {
    if (!challenge.id) return;
    
    if (confirm(`Are you sure you want to delete "${challenge.title}"? This action cannot be undone. All associated tasks and sessions will be permanently removed.`)) {
      this.challengeService.deleteChallenge(challenge.id).subscribe({
        next: (response) => {
          if (response.status === 'success') {
            alert('Challenge deleted successfully.');
            // Remove the challenge from the current list
            this.challenges = this.challenges.filter(c => c.id !== challenge.id);
            this.totalCount--;
          } else {
            alert(response.message || 'Failed to delete challenge. Please try again.');
          }
        },
        error: (error) => {
          console.error('Error deleting challenge:', error);
          if (error.error?.message) {
            alert(error.error.message);
          } else {
            alert('Failed to delete challenge. Please try again.');
          }
        }
      });
    }
  }

  canEditOrDelete(challenge: Challenge): boolean {
    const currentUser = this.authService.getCurrentUser();
    console.log('🔍 Debug - User ID:', currentUser?.id, 'Creator ID:', challenge.createdBy?.id);
    return currentUser && challenge.createdBy?.id === currentUser.id;
  }

  getDefaultThumbnail(): string {
    // Return a placeholder image URL or base64 data URL
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjhmOWZhIi8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzZjNzU3ZCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkNoYWxsZW5nZSBJbWFnZTwvdGV4dD4KICA8Y2lyY2xlIGN4PSI1MCUiIGN5PSIzMCUiIHI9IjIwIiBmaWxsPSIjZGVlMmU2Ii8+CiAgPHBhdGggZD0ibTE4MCA0NS0xNSAxNS0xNS0xNSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNmM3NTdkIiBzdHJva2Utd2lkdGg9IjIiLz4KPC9zdmc+';
  }

  onImageError(event: any): void {
    // Set fallback image when the original image fails to load
    event.target.src = this.getDefaultThumbnail();
  }

  getCategoryClass(category: string): string {
    switch (category) {
      case 'EMOTIONAL': return 'danger';
      case 'MENTAL': return 'info';
      case 'PHYSICAL': return 'primary';
      default: return 'secondary';
    }
  }

  getCategoryDisplayName(category: string): string {
    switch (category) {
      case 'EMOTIONAL': return 'Emotional';
      case 'MENTAL': return 'Mental';
      case 'PHYSICAL': return 'Physical';
      default: return category;
    }
  }

  getDifficultyClass(difficulty: string): string {
    switch (difficulty) {
      case 'BEGINNER': return 'beginner';
      case 'INTERMEDIATE': return 'intermediate';
      case 'ADVANCED': return 'advanced';
      default: return 'beginner';
    }
  }

  getCategoryIcon(category: string): string {
    switch (category) {
      case 'EMOTIONAL': return 'fas fa-heart';
      case 'MENTAL': return 'fas fa-brain';
      case 'PHYSICAL': return 'fas fa-dumbbell';
      default: return 'fas fa-star';
    }
  }

  getChallengeThumbnailUrl(challenge: Challenge): string | null {
    // Use streaming endpoint for thumbnail delivery if challenge has an ID
    if (challenge.id) {
      return this.challengeService.getChallengeThumbnailStreamUrlWithBase(challenge.id);
    }
    // Fallback to original URL if no ID (shouldn't happen in normal flow)
    return challenge.thumbnailUrl || null;
  }
}

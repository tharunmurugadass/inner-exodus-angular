import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ChallengeService } from '../../services/challenge.service';
import { AuthService } from '../../services/auth.service';
import { Challenge, EnrollmentRequest, EnrollmentStatus } from '../../models/challenge.model';

@Component({
  selector: 'app-challenge-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container" *ngIf="challenge">
      
      <!-- Hero Section -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="position-relative">
            <div class="challenge-hero" 
                 [style.background-image]="'url(' + (thumbnailUrl || getDefaultThumbnail()) + ')'">
              <div class="hero-overlay">
                <div class="container">
                  <div class="row align-items-center">
                    <div class="col-md-8">
                      <div class="d-flex align-items-center mb-2">
                        <span class="badge me-2" 
                              [class]="'category-badge ' + getCategoryClass(challenge.category)">
                          {{getCategoryDisplayName(challenge.category)}}
                        </span>
                        <span class="badge me-2" 
                              [class]="'difficulty-badge ' + getDifficultyClass(challenge.difficultyLevel)">
                          {{challenge.difficultyLevel.toLowerCase()}}
                        </span>
                        <span class="badge bg-warning text-dark" *ngIf="challenge.isPremium">
                          <i class="fas fa-crown me-1"></i>Premium
                        </span>
                      </div>
                      <h1 class="display-4 text-white fw-bold mb-3">{{challenge.title}}</h1>
                      <p class="lead text-white mb-4">{{challenge.description}}</p>
                      
                      <div class="d-flex gap-3 mb-3">
                        <div class="text-white">
                          <i class="fas fa-calendar-alt me-2"></i>
                          <strong>{{challenge.durationDays}} Days</strong>
                        </div>
                        <div class="text-white">
                          <i class="fas fa-clock me-2"></i>
                          <strong>{{challenge.minDurationMinutes}}-{{challenge.maxDurationMinutes}} min/day</strong>
                        </div>
                        <div class="text-white">
                          <i class="fas fa-star me-2"></i>
                          <strong>{{challenge.pointsPerCompletion}} Points</strong>
                        </div>
                      </div>
                    </div>
                    <div class="col-md-4 text-end">
                      <div class="card bg-white bg-opacity-90 p-3">
                        <div class="text-center mb-3">
                          <div class="display-6 fw-bold text-primary">{{challenge.averageCompletionRate}}%</div>
                          <small class="text-muted">Completion Rate</small>
                        </div>
                        <div class="text-center mb-3">
                          <div class="h5 fw-bold">{{challenge.totalEnrollments}}</div>
                          <small class="text-muted">People Enrolled</small>
                        </div>
                        <button class="btn btn-primary btn-lg w-100" 
                                (click)="showEnrollmentModal()"
                                [disabled]="challenge.userEnrollmentStatus === EnrollmentStatus.ENROLLED || challenge.userEnrollmentStatus === EnrollmentStatus.IN_PROGRESS">
                          <i class="fas fa-play me-2"></i>
                          <span *ngIf="challenge.userEnrollmentStatus === EnrollmentStatus.NOT_ENROLLED">Start Challenge</span>
                          <span *ngIf="challenge.userEnrollmentStatus === EnrollmentStatus.ENROLLED">Enrolled</span>
                          <span *ngIf="challenge.userEnrollmentStatus === EnrollmentStatus.IN_PROGRESS">In Progress</span>
                          <span *ngIf="challenge.userEnrollmentStatus === EnrollmentStatus.COMPLETED">Completed</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Today's Session section removed as per user request -->

      <!-- Simple Test Section -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="alert alert-info">
            <h5>Component Test</h5>
            <p>This section should always be visible to test if the component is working.</p>
            <p>Current time: {{ new Date().toLocaleTimeString() }}</p>
            <button class="btn btn-warning btn-sm" (click)="testThumbnailUrl()">
              Test Thumbnail URL
            </button>
            <p class="mt-2"><strong>Thumbnail URL:</strong> {{ thumbnailUrl || 'Not set' }}</p>
            <p class="mt-1"><strong>Background Music URL:</strong> {{ backgroundMusicUrl || 'Not set' }}</p>
            <p class="mt-1"><strong>Instructional Audio URL:</strong> {{ instructionalAudioUrl || 'Not set' }}</p>
          </div>
        </div>
      </div>

      <!-- Intro Video Section -->
      <div class="row mb-4" *ngIf="challenge?.id">
        <div class="col-12">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="fas fa-play-circle me-2"></i>Introduction Video
              </h5>
            </div>
            <div class="card-body p-0">
              <video 
                class="w-100" 
                controls 
                preload="metadata"
                style="max-height: 500px; background: #000; border-radius: 0.375rem;"
                (error)="onVideoError($event)"
                (loadstart)="onVideoLoadStart()"
                (canplay)="onVideoCanPlay()"
                (loadedmetadata)="onVideoLoadedMetadata($event)"
                [src]="videoUrl">
                Your browser does not support the video tag.
              </video>
              <div class="p-3" *ngIf="videoUrl">
                <small class="text-muted">
                  <i class="fas fa-link me-1"></i>
                  Video URL: {{ videoUrl }}
                </small>
              </div>
              <div class="p-3" *ngIf="challenge?.media?.introVideo?.duration">
                <small class="text-muted">
                  <i class="fas fa-clock me-1"></i>
                  Duration: {{ formatDuration(challenge.media.introVideo.duration) }}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Background Music Section -->
      <div class="row mb-4" *ngIf="backgroundMusicUrl">
        <div class="col-12">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="fas fa-music me-2"></i>Background Music
              </h5>
            </div>
            <div class="card-body">
              <audio 
                class="w-100" 
                controls 
                preload="metadata"
                style="max-width: 100%;"
                [src]="backgroundMusicUrl"
                (loadstart)="onAudioLoadStart('background')"
                (error)="onAudioError('background', $event)"
                (canplay)="onAudioCanPlay('background')">
                Your browser does not support the audio element.
              </audio>
              <div class="mt-3" *ngIf="challenge?.media?.backgroundMusic?.duration">
                <small class="text-muted">
                  <i class="fas fa-clock me-1"></i>
                  Duration: {{ formatDuration(challenge.media.backgroundMusic.duration) }}
                </small>
                <span class="mx-2">|</span>
                <small class="text-muted" *ngIf="challenge?.media?.backgroundMusic?.fileSize">
                  <i class="fas fa-file me-1"></i>
                  Size: {{ formatFileSize(challenge.media.backgroundMusic.fileSize) }}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Instructional Audio Section -->
      <div class="row mb-4" *ngIf="instructionalAudioUrl">
        <div class="col-12">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="fas fa-microphone me-2"></i>Instructional Audio
              </h5>
            </div>
            <div class="card-body">
              <audio 
                class="w-100" 
                controls 
                preload="metadata"
                style="max-width: 100%;"
                [src]="instructionalAudioUrl"
                (loadstart)="onAudioLoadStart('instructional')"
                (error)="onAudioError('instructional', $event)"
                (canplay)="onAudioCanPlay('instructional')">
                Your browser does not support the audio element.
              </audio>
              <div class="mt-3" *ngIf="challenge?.media?.instructionalAudio?.duration">
                <small class="text-muted">
                  <i class="fas fa-clock me-1"></i>
                  Duration: {{ formatDuration(challenge.media.instructionalAudio.duration) }}
                </small>
                <span class="mx-2">|</span>
                <small class="text-muted" *ngIf="challenge?.media?.instructionalAudio?.fileSize">
                  <i class="fas fa-file me-1"></i>
                  Size: {{ formatFileSize(challenge.media.instructionalAudio.fileSize) }}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="row">
        <div class="col-lg-8">
          
          <!-- Description -->
          <div class="card mb-4">
            <div class="card-header">
              <h3 class="mb-0">
                <i class="fas fa-info-circle me-2"></i>About This Challenge
              </h3>
            </div>
            <div class="card-body">
              <p class="mb-0" *ngIf="challenge.detailedDescription">{{challenge.detailedDescription}}</p>
              <p class="mb-0" *ngIf="!challenge.detailedDescription">{{challenge.description}}</p>
            </div>
          </div>

          <!-- Benefits -->
          <div class="card mb-4" *ngIf="challenge.benefits && challenge.benefits.length > 0">
            <div class="card-header">
              <h3 class="mb-0">
                <i class="fas fa-heart text-danger me-2"></i>Benefits
              </h3>
            </div>
            <div class="card-body">
              <ul class="list-unstyled">
                <li class="mb-2" *ngFor="let benefit of challenge.benefits">
                  <i class="fas fa-check-circle text-success me-2"></i>
                  {{benefit}}
                </li>
              </ul>
            </div>
          </div>

          <!-- Requirements -->
          <div class="card mb-4" *ngIf="challenge.requirements && challenge.requirements.length > 0">
            <div class="card-header">
              <h3 class="mb-0">
                <i class="fas fa-list-check text-warning me-2"></i>Requirements
              </h3>
            </div>
            <div class="card-body">
              <ul class="list-unstyled">
                <li class="mb-2" *ngFor="let requirement of challenge.requirements">
                  <i class="fas fa-arrow-right text-primary me-2"></i>
                  {{requirement}}
                </li>
              </ul>
            </div>
          </div>

          <!-- Daily Tasks -->
          <div class="card mb-4" *ngIf="challenge.challengeTasks && challenge.challengeTasks.length > 0">
            <div class="card-header">
              <h3 class="mb-0">
                <i class="fas fa-tasks text-success me-2"></i>Daily Tasks
              </h3>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-12" *ngFor="let task of challenge.challengeTasks; let i = index">
                  <div class="task-item border rounded p-3 mb-3 bg-light">
                    <div class="d-flex justify-content-between align-items-start">
                      <div class="flex-grow-1">
                        <div class="d-flex align-items-center mb-2">
                          <span class="badge bg-primary me-2">{{i + 1}}</span>
                          <h6 class="mb-0 fw-bold">{{task.taskName}}</h6>
                          <span class="badge ms-2" [class]="getTaskTypeClass(task.taskType)">
                            {{task.taskType}}
                          </span>
                        </div>
                        <p class="text-muted small mb-2" *ngIf="task.taskDescription">
                          {{task.taskDescription}}
                        </p>
                        <div class="d-flex align-items-center gap-3">
                          <small class="text-muted" *ngIf="task.targetValue && task.targetUnit">
                            <i class="fas fa-bullseye me-1"></i>
                            Target: {{task.targetValue}} {{task.targetUnit}}
                          </small>
                          <small class="text-success" *ngIf="task.pointsPerCompletion">
                            <i class="fas fa-star me-1"></i>
                            {{task.pointsPerCompletion}} points
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        <!-- Sidebar -->
        <div class="col-lg-4">
          
          <!-- Challenge Stats -->
          <div class="card mb-4">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="fas fa-chart-bar me-2"></i>Challenge Stats
              </h5>
            </div>
            <div class="card-body">
              <div class="row text-center">
                <div class="col-6 mb-3">
                  <div class="stat-item">
                    <div class="h4 text-primary mb-0">{{challenge.durationDays}}</div>
                    <small class="text-muted">Days</small>
                  </div>
                </div>
                <div class="col-6 mb-3">
                  <div class="stat-item">
                    <div class="h4 text-info mb-0">{{challenge.pointsPerCompletion}}</div>
                    <small class="text-muted">Points</small>
                  </div>
                </div>
                <div class="col-6">
                  <div class="stat-item">
                    <div class="h4 text-success mb-0">{{challenge.bonusPoints}}</div>
                    <small class="text-muted">Bonus</small>
                  </div>
                </div>
                <div class="col-6">
                  <div class="stat-item">
                    <div class="h4 text-warning mb-0">{{challenge.totalEnrollments}}</div>
                    <small class="text-muted">Enrolled</small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tags -->
          <div class="card mb-4" *ngIf="challenge.tags && challenge.tags.length > 0">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="fas fa-tags me-2"></i>Tags
              </h5>
            </div>
            <div class="card-body">
              <span class="badge bg-light text-dark me-2 mb-2" *ngFor="let tag of challenge.tags">
                #{{tag}}
              </span>
            </div>
          </div>

          <!-- Actions -->
          <div class="card">
            <div class="card-body">
              <div class="d-grid gap-2">
                <!-- Show edit and delete buttons only to challenge creators -->
                <ng-container *ngIf="canEditOrDelete()">
                  <a [routerLink]="['/challenges', challenge.id, 'edit']" 
                     class="btn btn-outline-primary">
                    <i class="fas fa-edit me-2"></i>Edit Challenge
                  </a>
                  <button class="btn btn-outline-danger" 
                          (click)="deleteChallenge()"
                          title="Delete this challenge and all associated tasks and sessions">
                    <i class="fas fa-trash me-2"></i>Delete Challenge
                  </button>
                </ng-container>
                
                <!-- Always show back button -->
                <a routerLink="/challenges" class="btn btn-secondary">
                  <i class="fas fa-arrow-left me-2"></i>Back to Challenges
                </a>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>

    <!-- Enrollment Modal -->
    <div class="modal fade" id="enrollmentModal" tabindex="-1" *ngIf="showModal">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="fas fa-play-circle me-2"></i>Enroll in Challenge
            </h5>
            <button type="button" class="btn-close" (click)="closeEnrollmentModal()"></button>
          </div>
          <div class="modal-body">
            <p>Ready to start the <strong>{{challenge?.title}}</strong> challenge?</p>
            
            <div class="mb-3">
              <label class="form-label">Start Date</label>
              <input type="date" 
                     class="form-control" 
                     [(ngModel)]="enrollmentStartDate"
                     [min]="today">
            </div>
            
            <div class="mb-3">
              <label class="form-label">Intensity Level</label>
              <select class="form-select" [(ngModel)]="intensityMultiplier">
                <option value="0.5">Light (50%)</option>
                <option value="1.0" selected>Normal (100%)</option>
                <option value="1.5">Intense (150%)</option>
              </select>
            </div>
            
            <div class="mb-3">
              <label class="form-label">Personal Notes (Optional)</label>
              <textarea class="form-control" 
                        rows="3" 
                        [(ngModel)]="enrollmentNotes"
                        placeholder="Why are you taking this challenge?"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="closeEnrollmentModal()">
              Cancel
            </button>
            <button type="button" 
                    class="btn btn-primary" 
                    (click)="enrollInChallenge()"
                    [disabled]="enrolling">
              <span *ngIf="!enrolling">
                <i class="fas fa-rocket me-2"></i>Start Challenge
              </span>
              <span *ngIf="enrolling">
                <span class="loading-spinner me-2"></span>Enrolling...
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div class="text-center py-5" *ngIf="loading">
      <div class="loading-spinner"></div>
      <p class="mt-2">Loading challenge details...</p>
    </div>

    <!-- Error -->
    <div class="alert alert-danger" *ngIf="error">
      <i class="fas fa-exclamation-triangle me-2"></i>
      {{error}}
    </div>
  `,
  styles: [`
    .challenge-hero {
      height: 400px;
      background-size: cover;
      background-position: center;
      position: relative;
      border-radius: 0.5rem;
      overflow: hidden;
    }
    
    .hero-overlay {
      background: linear-gradient(45deg, rgba(0,0,0,0.7), rgba(0,0,0,0.3));
      height: 100%;
      display: flex;
      align-items: center;
    }
    
    .stat-item {
      padding: 10px 0;
      border-bottom: 1px solid #f0f0f0;
    }
    
    .stat-item:last-child {
      border-bottom: none;
    }
    
    .modal {
      display: block;
      background: rgba(0,0,0,0.5);
    }
    
    .category-badge {
      &.danger { background-color: var(--emotional-color); }
      &.info { background-color: var(--mental-color); }
      &.primary { background-color: var(--physical-color); }
    }
    
    .difficulty-badge {
      &.beginner { background-color: #28a745; }
      &.intermediate { background-color: #ffc107; color: #212529; }
      &.advanced { background-color: #dc3545; }
    }
    
    /* Today's Session Styles */
    .metric {
      padding: 10px;
    }
    
    .task-item {
      transition: all 0.2s ease-in-out;
    }
    
    .task-item:hover {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    
    .bg-light-success {
      background-color: #f8f9fa !important;
      border-left: 4px solid #28a745 !important;
    }
    
    .progress {
      border-radius: 10px;
    }
    
    .progress-bar {
      border-radius: 10px;
    }
    
    .text-decoration-line-through {
      text-decoration: line-through;
      opacity: 0.7;
    }
  `]
})
export class ChallengeDetailComponent implements OnInit {
  challenge: Challenge | null = null;
  loading = true;
  error: string | null = null;
  videoUrl: string | null = null;
  thumbnailUrl: string | null = null;
  backgroundMusicUrl: string | null = null;
  instructionalAudioUrl: string | null = null;
  
  // Modal
  showModal = false;
  enrolling = false;
  enrollmentStartDate = '';
  intensityMultiplier = 1.0;
  enrollmentNotes = '';
  
  today = new Date().toISOString().split('T')[0];
  
  // Expose enum for template
  EnrollmentStatus = EnrollmentStatus;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private challengeService: ChallengeService,
    private authService: AuthService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadChallenge(id);
    } else {
      this.error = 'Invalid challenge ID';
      this.loading = false;
    }
    
    // Set default start date to today
    this.enrollmentStartDate = this.today;
  }

  loadChallenge(id: number): void {
    console.log('🚀 LOAD CHALLENGE STARTED with ID:', id);
    this.challengeService.getChallengeDetails(id).subscribe({
      next: (response) => {
        if (response.status === 'success' && response.data) {
          this.challenge = response.data;
          console.log('Challenge loaded:', this.challenge);
          console.log('Media:', this.challenge?.media);
          console.log('Intro video URL:', this.challenge?.media?.introVideo?.url);
          console.log('🔍 RAW CHALLENGE OBJECT:', JSON.stringify(this.challenge, null, 2));
          
          // Use streaming endpoint for better video playback
          if (this.challenge?.id) {
            this.videoUrl = this.challengeService.getChallengeIntroVideoStreamUrlWithBase(this.challenge.id);
            console.log('Streaming video URL set:', this.videoUrl);
            console.log('Challenge ID:', this.challenge.id);
            console.log('Original video URL:', this.challenge?.media?.introVideo?.url || 'No original URL');
            
            // Use streaming endpoint for thumbnail image
            console.log('🔍 DEBUG - Challenge object:', this.challenge);
            console.log('🔍 DEBUG - Challenge thumbnailUrl from API:', this.challenge?.thumbnailUrl);
            console.log('🔍 DEBUG - Challenge ID:', this.challenge?.id);
            
            this.thumbnailUrl = this.challengeService.getChallengeThumbnailStreamUrlWithBase(this.challenge.id);
            console.log('🖼️ Streaming thumbnail URL set:', this.thumbnailUrl);
            console.log('🖼️ Original thumbnail URL:', this.challenge?.thumbnailUrl || 'No original thumbnail URL');
            
            // Force a test to see if the URL is valid
            console.log('🧪 Testing thumbnail URL:', this.thumbnailUrl);
            
            // Set audio streaming URLs if audio exists
            if (this.challenge?.media?.backgroundMusic?.url) {
              this.backgroundMusicUrl = this.challengeService.getChallengeBackgroundMusicStreamUrlWithBase(this.challenge.id);
              console.log('🎵 Streaming background music URL set:', this.backgroundMusicUrl);
              console.log('🎵 Original background music URL:', this.challenge?.media?.backgroundMusic?.url);
            } else {
              console.log('🎵 No background music URL found');
            }
            
            if (this.challenge?.media?.instructionalAudio?.url) {
              this.instructionalAudioUrl = this.challengeService.getChallengeInstructionalAudioStreamUrlWithBase(this.challenge.id);
              console.log('🎙️ Streaming instructional audio URL set:', this.instructionalAudioUrl);
              console.log('🎙️ Original instructional audio URL:', this.challenge?.media?.instructionalAudio?.url);
            } else {
              console.log('🎙️ No instructional audio URL found');
            }
            
            // Debug: Show final audio URLs
            console.log('🔍 Final backgroundMusicUrl:', this.backgroundMusicUrl);
            console.log('🔍 Final instructionalAudioUrl:', this.instructionalAudioUrl);
            
            // FORCE TEST: Always set audio URLs for testing (remove this later)
            console.log('🎯 REACHED FORCE TEST SECTION!');
            console.log('🧪 FORCE TEST: Setting audio URLs regardless of data');
            console.log('🧪 FORCE TEST: Challenge ID is:', this.challenge.id);
            this.backgroundMusicUrl = this.challengeService.getChallengeBackgroundMusicStreamUrlWithBase(this.challenge.id);
            this.instructionalAudioUrl = this.challengeService.getChallengeInstructionalAudioStreamUrlWithBase(this.challenge.id);
            console.log('🧪 FORCE TEST - backgroundMusicUrl:', this.backgroundMusicUrl);
            console.log('🧪 FORCE TEST - instructionalAudioUrl:', this.instructionalAudioUrl);
            console.log('🧪 FORCE TEST - Component properties set successfully!');
            
            // Show alert to confirm code execution
            setTimeout(() => {
              alert(`Audio URLs set!\nBackground: ${this.backgroundMusicUrl}\nInstructional: ${this.instructionalAudioUrl}`);
            }, 1000);
          } else {
            console.log('❌ No challenge ID available for streaming');
          }
        } else {
          this.error = 'Failed to load challenge details. Please try again.';
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load challenge details. Please try again.';
        this.loading = false;
        console.error('Error loading challenge:', error);
      }
    });
  }

  showEnrollmentModal(): void {
    this.showModal = true;
  }

  closeEnrollmentModal(): void {
    this.showModal = false;
  }

  enrollInChallenge(): void {
    if (!this.challenge?.id) return;
    
    this.enrolling = true;
    
    const enrollment: EnrollmentRequest = {
      startDate: this.enrollmentStartDate,
      customIntensityMultiplier: this.intensityMultiplier,
      notes: this.enrollmentNotes.trim() || undefined
    };

    this.challengeService.enrollInChallenge(this.challenge.id, enrollment).subscribe({
      next: (response) => {
        this.challenge!.userEnrollmentStatus = EnrollmentStatus.ENROLLED;
        this.closeEnrollmentModal();
        alert('Successfully enrolled in challenge!');
        this.enrolling = false;
      },
      error: (error) => {
        console.error('Error enrolling in challenge:', error);
        alert('Failed to enroll in challenge. Please try again.');
        this.enrolling = false;
      }
    });
  }

  deleteChallenge(): void {
    if (!this.challenge?.id) return;
    
    if (confirm('Are you sure you want to delete this challenge? This action cannot be undone. All associated tasks and sessions will be permanently removed.')) {
      this.challengeService.deleteChallenge(this.challenge.id).subscribe({
        next: (response) => {
          if (response.status === 'success') {
            alert('Challenge deleted successfully.');
            this.router.navigate(['/challenges']);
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

  canEditOrDelete(): boolean {
    const currentUser = this.authService.getCurrentUser();
    console.log('🔍 Debug - User ID:', currentUser?.id, 'Creator ID:', this.challenge?.createdBy?.id);
    return currentUser && this.challenge?.createdBy?.id === currentUser.id;
  }

  getDefaultThumbnail(): string {
    // Return a placeholder image URL for hero background
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwMCIgaGVpZ2h0PSI0MDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImdyYWQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojNjc3NGZmO3N0b3Atb3BhY2l0eToxIiAvPgogICAgICA8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiM0ZjQ2ZTU7c3RvcC1vcGFjaXR5OjEiIC8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogIDwvZGVmcz4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyYWQpIi8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIzNiIgZmlsbD0iI2ZmZmZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iIG9wYWNpdHk9IjAuOCI+Q2hhbGxlbmdlIEhlcm88L3RleHQ+Cjwvc3ZnPg==';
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

  getTaskTypeClass(taskType?: string): string {
    switch (taskType) {
      case 'EXERCISE': return 'bg-success';
      case 'HABIT': return 'bg-primary';
      case 'REFLECTION': return 'bg-info';
      case 'MEASUREMENT': return 'bg-warning';
      case 'OTHER': return 'bg-secondary';
      default: return 'bg-secondary';
    }
  }

  isEnrolledUser(): boolean {
    return this.challenge?.userEnrollmentStatus === EnrollmentStatus.ENROLLED || 
           this.challenge?.userEnrollmentStatus === EnrollmentStatus.IN_PROGRESS;
  }

  goToSession(): void {
    if (this.challenge?.id) {
      // Navigate to challenge session component (using challenge ID instead of daily-tasks API)
      this.router.navigate(['/challenges', this.challenge.id, 'sessions']);
    }
  }

  viewProgress(): void {
    if (this.challenge?.id) {
      // Navigate to progress view
      this.router.navigate(['/challenges', this.challenge.id, 'progress']);
    }
  }

  viewAllChallengeSessions(): void {
    if (this.challenge?.id) {
      // Navigate to challenge sessions view using challenge API
      this.router.navigate(['/challenges', this.challenge.id, 'sessions']);
    }
  }

  formatDuration(seconds: number): string {
    if (!seconds) return '0:00';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }
  }

  formatFileSize(bytes: number): string {
    if (!bytes) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  // Video event handlers
  onVideoError(event: any): void {
    console.error('Video error:', event);
    // You can add error handling UI here if needed
  }

  onVideoLoadStart(): void {
    console.log('Video loading started');
  }

  onVideoCanPlay(): void {
    console.log('Video can play');
  }

  onVideoLoadedMetadata(event: any): void {
    console.log('Video metadata loaded:', event);
    console.log('Video element:', event.target);
    console.log('Video duration:', event.target.duration);
    console.log('Video dimensions:', event.target.videoWidth, 'x', event.target.videoHeight);
  }

  // Audio event handlers
  onAudioLoadStart(type: string): void {
    console.log(`🎵 ${type} audio loading started`);
  }

  onAudioError(type: string, event: any): void {
    console.error(`🎵 ${type} audio error:`, event);
    console.error(`🎵 ${type} audio error details:`, event.target.error);
  }

  onAudioCanPlay(type: string): void {
    console.log(`🎵 ${type} audio can play`);
  }


  getVideoUrl(): string {
    return this.videoUrl || '';
  }

  getThumbnailUrl(): string {
    console.log('🔍 getThumbnailUrl() called, returning:', this.thumbnailUrl || '');
    return this.thumbnailUrl || '';
  }

  // Test method to manually trigger thumbnail loading
  testThumbnailUrl(): void {
    if (this.challenge?.id) {
      const testUrl = this.challengeService.getChallengeThumbnailStreamUrlWithBase(this.challenge.id);
      console.log('🧪 Manual test - Thumbnail URL:', testUrl);
      
      // Create an image element to test the URL
      const img = new Image();
      img.onload = () => {
        console.log('✅ Thumbnail image loaded successfully!');
        this.thumbnailUrl = testUrl;
      };
      img.onerror = (error) => {
        console.error('❌ Thumbnail image failed to load:', error);
        console.log('❌ Failed URL:', testUrl);
      };
      img.src = testUrl;
    }
  }
}

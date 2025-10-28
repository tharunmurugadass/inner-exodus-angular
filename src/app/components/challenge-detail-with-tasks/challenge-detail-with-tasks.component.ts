import { Component, OnInit, Injector } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ChallengeService } from '../../services/challenge.service';
import { DailyTaskItemComponent } from '../daily-task-item/daily-task-item.component';
import { ChallengeIntroVideoComponent } from '../challenge-intro-video/challenge-intro-video.component';
import { Challenge, EnrollmentStatus } from '../../models/challenge.model';
import { ChallengeTask, DailySession, DailyTaskProgress } from '../../models/daily-task.model';
import { ChallengeSessionDay } from '../../models/session.model';

@Component({
  selector: 'app-challenge-detail-with-tasks',
  standalone: true,
  imports: [CommonModule, DailyTaskItemComponent, ChallengeIntroVideoComponent],
  template: `
    <div class="container mt-4" *ngIf="challenge">
      <!-- Page Header -->
      <div class="page-header mb-4">
        <div class="d-flex align-items-center justify-content-between">
          <div>
            <button class="btn btn-outline-secondary me-3" (click)="goBack()">
              <i class="fas fa-arrow-left me-2"></i>Back to Challenges
            </button>
          </div>
          <div *ngIf="challenge?.id">
            <button class="btn btn-outline-primary me-2" (click)="editChallenge()">
              <i class="fas fa-edit me-2"></i>Edit Challenge
            </button>
          </div>
        </div>
      </div>

      <!-- Challenge Details -->
      <div class="row">
        <div class="col-12">
          <h1 class="challenge-title mb-3">{{ challenge.title }}</h1>
          <p class="challenge-subtitle text-muted mb-4">{{ challenge.description }}</p>
        </div>
      </div>

      <!-- Thumbnail Image Section -->
      <div class="row mb-4" *ngIf="challenge?.id && thumbnailUrl">
        <div class="col-12">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="fas fa-image me-2"></i>Challenge Thumbnail
              </h5>
            </div>
            <div class="card-body p-0">
              <img 
                [src]="thumbnailUrl" 
                class="img-fluid w-100" 
                [alt]="challenge.title + ' thumbnail'"
                style="max-height: 400px; object-fit: cover;"
                (error)="onThumbnailError($event)"
                (load)="onThumbnailLoad()">
              <div class="p-3">
                <small class="text-muted">
                  <i class="fas fa-link me-1"></i>
                  Thumbnail URL: {{ thumbnailUrl }}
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
                [src]="backgroundMusicUrl">
                Your browser does not support the audio element.
              </audio>
              <div class="mt-3" *ngIf="challenge?.media?.backgroundMusic?.duration">
                <small class="text-muted">
                  <i class="fas fa-clock me-1"></i>
                  Duration: {{ formatDuration(challenge.media!.backgroundMusic!.duration!) }}
                </small>
                <span class="mx-2">|</span>
                <small class="text-muted" *ngIf="challenge?.media?.backgroundMusic?.fileSize">
                  <i class="fas fa-file me-1"></i>
                  Size: {{ formatFileSize(challenge.media!.backgroundMusic!.fileSize!) }}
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
                [src]="instructionalAudioUrl">
                Your browser does not support the audio element.
              </audio>
              <div class="mt-3" *ngIf="challenge?.media?.instructionalAudio?.duration">
                <small class="text-muted">
                  <i class="fas fa-clock me-1"></i>
                  Duration: {{ formatDuration(challenge.media!.instructionalAudio!.duration!) }}
                </small>
                <span class="mx-2">|</span>
                <small class="text-muted" *ngIf="challenge?.media?.instructionalAudio?.fileSize">
                  <i class="fas fa-file me-1"></i>
                  Size: {{ formatFileSize(challenge.media!.instructionalAudio!.fileSize!) }}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Intro Video Section -->
      <div class="row mb-4" *ngIf="challenge?.id && challenge.media?.introVideo?.url">
        <div class="col-12">
          <app-challenge-intro-video 
            [challengeId]="challenge!.id!"
            [introVideoUrl]="challenge.media?.introVideo?.url"
            [introVideoDuration]="challenge.media?.introVideo?.duration">
          </app-challenge-intro-video>
        </div>
      </div>

      <!-- About This Challenge -->
      <div class="section-card mb-4">
        <h3 class="section-title">
          <i class="fas fa-info-circle me-2"></i>
          About This Challenge
        </h3>
        <div class="section-content">
          <p class="detailed-description">{{ challenge.detailedDescription || challenge.description }}</p>
          
          <div class="row mt-4" *ngIf="challenge.benefits || challenge.requirements || challenge.tags">
            <div class="col-md-4" *ngIf="challenge.benefits && challenge.benefits.length > 0">
              <h5 class="fw-bold">Benefits</h5>
              <ul class="benefit-list">
                <li *ngFor="let benefit of challenge.benefits">{{ benefit }}</li>
              </ul>
            </div>
            <div class="col-md-4" *ngIf="challenge.requirements && challenge.requirements.length > 0">
              <h5 class="fw-bold">Requirements</h5>
              <ul class="requirement-list">
                <li *ngFor="let requirement of challenge.requirements">{{ requirement }}</li>
              </ul>
            </div>
            <div class="col-md-4" *ngIf="challenge.tags && challenge.tags.length > 0">
              <h5 class="fw-bold">Tags</h5>
              <div class="tags">
                <span class="badge bg-light text-dark me-1 mb-1" *ngFor="let tag of challenge.tags">
                  {{ tag }}
                </span>
              </div>
            </div>
          </div>

          <!-- Challenge Info -->
          <div class="challenge-info mt-4 p-3 bg-light rounded">
            <div class="row text-center">
              <div class="col-md-3">
                <div class="info-item">
                  <i class="fas fa-calendar-alt text-primary fa-2x mb-2"></i>
                  <h6 class="fw-bold">Duration</h6>
                  <p class="mb-0">{{ challenge.durationDays }} days</p>
                </div>
              </div>
              <div class="col-md-3">
                <div class="info-item">
                  <i class="fas fa-layer-group text-info fa-2x mb-2"></i>
                  <h6 class="fw-bold">Difficulty</h6>
                  <p class="mb-0">{{ challenge.difficultyLevel }}</p>
                </div>
              </div>
              <div class="col-md-3">
                <div class="info-item">
                  <i class="fas fa-trophy text-warning fa-2x mb-2"></i>
                  <h6 class="fw-bold">Points</h6>
                  <p class="mb-0">{{ challenge.pointsPerCompletion }} per day</p>
                </div>
              </div>
              <div class="col-md-3">
                <div class="info-item">
                  <i class="fas fa-heart text-danger fa-2x mb-2"></i>
                  <h6 class="fw-bold">Category</h6>
                  <p class="mb-0">{{ challenge.category }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Daily Tasks -->
      <div class="section-card mb-4">
        <h3 class="section-title">
          <i class="fas fa-list-check me-2"></i>
          Daily Tasks
        </h3>
        <div class="section-content">
          <div *ngIf="challengeTasks.length > 0; else noTasks">
            <p class="text-muted mb-4">Complete these tasks every day for {{ challenge.durationDays }} days:</p>
            <div class="tasks-list">
              <div class="task-item" *ngFor="let task of challengeTasks; let i = index">
                <div class="task-number">
                  {{ i + 1 }}
                </div>
                <div class="task-content">
                  <h6 class="task-name mb-2">{{ task.taskName }}</h6>
                  <p class="task-description mb-2" *ngIf="task.taskDescription">
                    {{ task.taskDescription }}
                  </p>
                  <span class="badge" [class]="getTaskTypeBadgeClass(task.taskType)">
                    {{ task.taskType }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <ng-template #noTasks>
            <div class="no-tasks text-center py-5">
              <i class="fas fa-tasks fa-3x text-muted mb-3"></i>
              <h5 class="text-muted">No Daily Tasks</h5>
              <p class="text-muted">No daily tasks have been set up for this challenge yet.</p>
            </div>
          </ng-template>
        </div>
      </div>

      <!-- Today's Session (Mobile Style) -->
      <div class="section-card mb-4" *ngIf="getTodaysChallengeSession()">
        <h3 class="section-title">
          <i class="fas fa-calendar-day me-2"></i>
          Today's Session
        </h3>
        <div class="section-content">
          <div class="today-session-card" *ngIf="getTodaysChallengeSession() as todaysSession">
            <div class="session-header">
              <span class="session-day">Day {{ todaysSession.dayNumber || 1 }}</span>
              <span class="session-date">Due Today</span>
            </div>
            
            <div class="session-steps-list" *ngIf="todaysSession.steps && todaysSession.steps.length > 0">
              <div class="session-step-item" *ngFor="let step of todaysSession.steps">
                <div class="step-bullet">•</div>
                <div class="step-text">{{ step.stepContent }}</div>
              </div>
            </div>

            <button class="start-session-btn" (click)="startTodaysSession()">
              <i class="fas fa-play me-2"></i>
              Start Today's Session
            </button>
          </div>
          
          <!-- Manage Sessions Link -->
          <div class="manage-sessions-link mt-3 text-center">
            <button class="btn btn-outline-primary btn-sm" (click)="manageSessionGuide()" *ngIf="challenge?.id">
              <i class="fas fa-cog me-2"></i>Manage All Sessions
            </button>
          </div>
        </div>
      </div>

      <!-- Session Guide (Full View) -->
      <div class="section-card mb-4" *ngIf="challenge?.challengeSessions && !getTodaysChallengeSession()">
        <div class="section-header d-flex justify-content-between align-items-center">
          <h3 class="section-title mb-0">
            <i class="fas fa-calendar-days me-2"></i>
            Session Guide
          </h3>
          <button class="btn btn-outline-primary btn-sm" (click)="manageSessionGuide()" *ngIf="challenge?.id">
            <i class="fas fa-cog me-2"></i>Manage
          </button>
        </div>
        <div class="section-content">
          <p class="text-muted mb-4">Step-by-step guidance for each day of your challenge:</p>
          
          <div class="session-days" *ngIf="getChallengeSessionDays().length > 0; else noSessions">
            <div class="session-accordion">
              <div class="session-day-card" *ngFor="let day of getChallengeSessionDays(); let i = index">
                <div class="session-day-header" (click)="toggleSessionDay(i)">
                  <span class="session-day-number me-3">{{ day.dayNumber }}</span>
                  <span class="session-day-title">Day {{ day.dayNumber }} Session</span>
                  <span class="badge bg-primary ms-auto me-3" *ngIf="day.steps && day.steps.length > 0">
                    {{ day.steps.length }} steps
                  </span>
                  <i class="fas fa-chevron-down expand-icon" 
                     [class.rotated]="expandedSessionDays[i]"></i>
                </div>
                <div class="session-day-content" [class.expanded]="expandedSessionDays[i]">
                  <div class="session-steps" *ngIf="day.steps && day.steps.length > 0; else noSteps">
                    <div class="step-item" *ngFor="let step of day.steps; let stepIndex = index">
                      <div class="step-number">
                        {{ step.stepOrder || (stepIndex + 1) }}
                      </div>
                      <div class="step-content">
                        <p class="mb-0">{{ step.stepContent }}</p>
                      </div>
                    </div>
                  </div>
                  <ng-template #noSteps>
                    <div class="text-center py-3">
                      <i class="fas fa-info-circle text-muted me-2"></i>
                      <span class="text-muted">No steps defined for this day</span>
                    </div>
                  </ng-template>
                </div>
              </div>
            </div>
          </div>
          
          <ng-template #noSessions>
            <div class="no-sessions text-center py-5">
              <i class="fas fa-calendar-days fa-3x text-muted mb-3"></i>
              <h5 class="text-muted">No Session Guide</h5>
              <p class="text-muted">No session guide has been set up for this challenge yet.</p>
              <div class="session-actions mt-3">
                <button class="btn btn-outline-primary me-2" (click)="createSessionGuide()" *ngIf="challenge?.id">
                  <i class="fas fa-plus me-2"></i>Create Session Guide
                </button>
                <button class="btn btn-primary" (click)="manageSessionGuide()" *ngIf="challenge?.id">
                  <i class="fas fa-cog me-2"></i>Manage Sessions
                </button>
              </div>
            </div>
          </ng-template>
        </div>
      </div>

      <!-- Loading States -->
      <div class="text-center py-5" *ngIf="loading">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-muted">Loading challenge details...</p>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      border-bottom: 1px solid #e9ecef;
      padding-bottom: 1rem;
    }

    .challenge-title {
      font-size: 2.5rem;
      font-weight: 700;
      color: #333;
    }

    .challenge-subtitle {
      font-size: 1.2rem;
      line-height: 1.6;
    }

    .section-card {
      background: white;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .section-title {
      background: #f8f9fa;
      padding: 1rem 1.5rem;
      margin: 0;
      font-size: 1.3rem;
      font-weight: 600;
      color: #333;
      border-bottom: 1px solid #e9ecef;
    }

    .section-header {
      background: #f8f9fa;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #e9ecef;
    }

    .section-header .section-title {
      background: none;
      padding: 0;
      border-bottom: none;
      margin: 0;
    }

    .section-content {
      padding: 1.5rem;
    }

    .detailed-description {
      font-size: 1rem;
      line-height: 1.6;
      color: #555;
      margin-bottom: 1rem;
    }

    .benefit-list, .requirement-list {
      padding-left: 1.2rem;
    }

    .benefit-list li, .requirement-list li {
      margin-bottom: 0.5rem;
      color: #666;
    }

    .challenge-info {
      border: 1px solid #e9ecef;
    }

    .info-item {
      padding: 1rem;
    }

    .tasks-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .task-item {
      display: flex;
      padding: 1rem;
      border: 1px solid #e9ecef;
      border-radius: 6px;
      background: #fafafa;
    }

    .task-number {
      width: 40px;
      height: 40px;
      background: #007bff;
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      margin-right: 1rem;
      flex-shrink: 0;
    }

    .task-content {
      flex: 1;
    }

    .task-name {
      font-weight: 600;
      color: #333;
    }

    .task-description {
      color: #666;
      margin-bottom: 0.5rem;
    }

    .task-type-badge .badge {
      font-size: 0.8rem;
    }

    .no-tasks, .no-sessions {
      color: #6c757d;
    }

    /* Today's Session Mobile Styles */
    .today-session-card {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 1.5rem;
      border: 1px solid #e9ecef;
    }

    .session-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }

    .session-day {
      font-weight: 600;
      color: #333;
      font-size: 1rem;
    }

    .session-date {
      color: #666;
      font-size: 0.85rem;
    }

    .session-steps-list {
      margin-bottom: 1.5rem;
    }

    .session-step-item {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
      font-size: 0.9rem;
    }

    .session-step-item:last-child {
      margin-bottom: 0;
    }

    .step-bullet {
      color: #007bff;
      font-weight: bold;
      font-size: 1.2rem;
      line-height: 1;
      margin-top: 0.1rem;
    }

    .step-text {
      flex: 1;
      color: #555;
      line-height: 1.4;
    }

    .start-session-btn {
      background: #00bcd4;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 25px;
      font-size: 0.95rem;
      font-weight: 500;
      cursor: pointer;
      width: 100%;
      transition: background-color 0.2s ease;
    }

    .start-session-btn:hover {
      background: #00acc1;
    }

    .manage-sessions-link {
      border-top: 1px solid #e9ecef;
      padding-top: 1rem;
    }

    /* Session Styles */
    .session-accordion {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .session-day-card {
      border: 1px solid #e9ecef;
      border-radius: 6px;
      overflow: hidden;
      background: white;
    }

    .session-day-header {
      padding: 1rem 1.25rem;
      background: #f8f9fa;
      border-bottom: 1px solid #e9ecef;
      cursor: pointer;
      display: flex;
      align-items: center;
      transition: background-color 0.2s ease;
    }

    .session-day-header:hover {
      background-color: #e9ecef;
    }

    .session-day-number {
      width: 30px;
      height: 30px;
      background: #007bff;
      color: white;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 0.9rem;
    }

    .session-day-title {
      font-weight: 600;
      color: #333;
    }

    .expand-icon {
      margin-left: 0.5rem;
      transition: transform 0.3s ease;
      color: #6c757d;
    }

    .expand-icon.rotated {
      transform: rotate(180deg);
    }

    .session-day-content {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.3s ease;
      background: white;
    }

    .session-day-content.expanded {
      max-height: 1000px;
      padding: 1rem 1.25rem;
    }

    .session-steps {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .step-item {
      display: flex;
      padding: 0.75rem;
      background: #f8f9fa;
      border-radius: 6px;
      border-left: 3px solid #007bff;
    }

    .step-number {
      width: 28px;
      height: 28px;
      background: #007bff;
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 0.8rem;
      margin-right: 0.75rem;
      flex-shrink: 0;
    }

    .step-content {
      flex: 1;
      color: #555;
      line-height: 1.5;
    }

    @media (max-width: 768px) {
      .challenge-title {
        font-size: 2rem;
      }
      
      .section-content {
        padding: 1rem;
      }
      
      .task-item {
        flex-direction: column;
        text-align: center;
      }
      
      .task-number {
        margin: 0 auto 1rem auto;
      }

      .session-day-header {
        padding: 0.75rem 1rem;
        font-size: 0.9rem;
      }

      .session-day-number {
        width: 25px;
        height: 25px;
        font-size: 0.8rem;
      }

      .step-item {
        flex-direction: column;
        text-align: center;
      }
      
      .step-number {
        margin: 0 auto 0.5rem auto;
      }
    }
  `]
})
export class ChallengeDetailWithTasksComponent implements OnInit {
  challenge: Challenge | null = null;
  challengeTasks: ChallengeTask[] = [];
  dailySession: DailySession | null = null;
  enrollmentId: number | null = null;
  loading = true;
  enrolling = false;
  expandedSessionDays: boolean[] = [];
  thumbnailUrl: string | null = null;
  backgroundMusicUrl: string | null = null;
  instructionalAudioUrl: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private challengeService: ChallengeService,
    private http: HttpClient,
    private injector: Injector
  ) {}

  ngOnInit() {
    const challengeId = Number(this.route.snapshot.paramMap.get('id'));
    if (challengeId) {
      this.loadChallengeData(challengeId);
    }
  }

  private loadChallengeData(challengeId: number) {
    this.loading = true;

    // Load challenge details (now includes dailyTasks, sessions, and todaysSession)
    this.challengeService.getChallengeDetails(challengeId).subscribe({
      next: (response) => {
        console.log('🔵 Full challenge details response:', response);
        if (response.status === 'success' && response.data) {
          this.challenge = response.data;
          console.log('🔵 Challenge sessions data:', this.challenge.challengeSessions);
          console.log('🔵 Sessions days:', this.challenge.challengeSessions?.days);
          
          // Use challengeTasks from challenge response - always included now
          this.challengeTasks = this.challenge?.challengeTasks || [];
          
          // Load thumbnail via HTTP client (includes JWT token)
          if (this.challenge?.id) {
            this.loadThumbnailImage(this.challenge.id);
            
            // Load audio files via HTTP client (includes JWT token)
            if (this.challenge?.media?.backgroundMusic?.url) {
              this.loadBackgroundMusicAudio(this.challenge.id);
            }
            
            if (this.challenge?.media?.instructionalAudio?.url) {
              this.loadInstructionalAudio(this.challenge.id);
            }
          }
          
          // todaysSession was removed from Challenge interface
          // Daily session data should be loaded separately if needed
          if (this.challenge?.enrollmentId) {
            this.enrollmentId = this.challenge.enrollmentId;
          }
          
          // Sessions are now included in challenge response
          // this.challenge.sessions contains the complete session structure
          
          // Initialize expanded state for challenge session days
          const challengeSessionDays = this.getChallengeSessionDays();
          if (challengeSessionDays.length > 0) {
            this.expandedSessionDays = new Array(challengeSessionDays.length).fill(false);
          } else {
            this.expandedSessionDays = [];
          }
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading challenge:', error);
        this.loading = false;
      }
    });
  }

  // Removed loadChallengeTasks and checkEnrollmentAndLoadSession methods
  // as they are no longer needed since tasks and sessions are included in challenge details

  // loadTodaysSession method removed - all data now comes from challenge API

  startChallenge() {
    if (!this.challenge?.id) return;
    
    this.enrolling = true;
    
    // Create enrollment request with default values
    const enrollmentRequest = {
      startDate: new Date().toISOString().split('T')[0], // Today
      customIntensityMultiplier: 1.0,
      notes: ''
    };
    
    // Import ChallengeService if not already imported
    this.challengeService.enrollInChallenge(this.challenge.id, enrollmentRequest).subscribe({
      next: (response) => {
        if (response.status === 'success' && response.data) {
          // Set enrollment data
          this.enrollmentId = response.data.enrollmentId;
          
          // Refresh challenge data to get today's session
          this.loadChallengeData(this.challenge!.id!);
          
          // Show success message
          this.showToast('🎉 Successfully enrolled! Welcome to the challenge!', 'success');
          
          this.enrolling = false;
        }
      },
      error: (error) => {
        console.error('Error enrolling in challenge:', error);
        this.showToast('Failed to enroll in challenge. Please try again.', 'error');
        this.enrolling = false;
      }
    });
  }

  onTaskUpdated(event: {id: number, isCompleted: boolean, actualValue?: string, notes?: string}) {
    // Task update functionality removed - daily-task API no longer exists
    // All task data now comes from challenge API in read-only mode
    console.log('Task update attempted:', event);
    this.showToast('Task updates are not available - daily-task API removed', 'info');
  }

  private updateSessionStats() {
    if (!this.dailySession) return;
    
    const completedTasks = this.dailySession.tasks.filter(t => t.isCompleted).length;
    const totalTasks = this.dailySession.tasks.length;
    const totalPoints = this.dailySession.tasks.reduce((sum, t) => sum + t.pointsEarned, 0);
    
    this.dailySession.completedTasks = completedTasks;
    this.dailySession.completionPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    this.dailySession.totalPointsEarned = totalPoints;
    this.dailySession.isSessionCompleted = completedTasks === totalTasks;
  }

  getTaskTypeBadgeClass(taskType: string): string {
    const classes: {[key: string]: string} = {
      'EXERCISE': 'bg-danger',
      'HABIT': 'bg-primary', 
      'REFLECTION': 'bg-info',
      'MEASUREMENT': 'bg-warning',
      'OTHER': 'bg-secondary'
    };
    return classes[taskType] || 'bg-secondary';
  }

  // View state helper methods
  isUserEnrolled(): boolean {
    return this.enrollmentId !== null && this.enrollmentId !== undefined && this.enrollmentId > 0;
  }

  getViewStateClass(): string {
    return this.isUserEnrolled() ? 'alert-success' : 'alert-info';
  }

  getViewStateIcon(): string {
    return this.isUserEnrolled() ? 'fa-check-circle me-2' : 'fa-info-circle me-2';
  }

  getViewStateTitle(): string {
    return this.isUserEnrolled() ? 'Challenge In Progress' : 'Challenge Preview';
  }

  getViewStateDescription(): string {
    if (this.isUserEnrolled()) {
      return `You're enrolled! Complete today's tasks below.`;
    }
    return 'Review the challenge details and daily tasks before starting.';
  }

  getViewStateButtonClass(): string {
    return 'btn-primary';
  }

  getViewStateButtonText(): string {
    return 'Start Challenge';
  }

  handleViewStateAction(): void {
    if (!this.isUserEnrolled()) {
      this.startChallenge();
    }
  }

  // Session saving and feedback methods
  private showSavingFeedback(): void {
    console.log('Saving task progress...');
  }

  private showSuccessFeedback(isCompleted: boolean): void {
    const message = isCompleted ? 'Task completed! ✅' : 'Task progress saved! 💾';
    this.showToast(message, 'success');
  }

  private showErrorFeedback(): void {
    this.showToast('Failed to save progress. Please try again.', 'error');
  }

  private showToast(message: string, type: 'success' | 'error' | 'info'): void {
    // Simple toast implementation
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 20px;
      border-radius: 6px;
      color: white;
      font-weight: 500;
      z-index: 1000;
      transition: all 0.3s ease;
      ${type === 'success' ? 'background-color: #28a745;' : 
        type === 'error' ? 'background-color: #dc3545;' : 
        'background-color: #17a2b8;'}
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 3000);
  }

  private onSessionCompleted(): void {
    this.showToast('🎉 Session completed! Great job!', 'success');
    this.triggerCelebration();
  }

  private triggerCelebration(): void {
    const celebrationEmojis = ['🎉', '🎊', '✨', '🎯', '👏'];
    const celebration = document.createElement('div');
    celebration.innerHTML = celebrationEmojis.join(' ');
    celebration.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 3rem;
      z-index: 1001;
      animation: celebrationBounce 2s ease-in-out;
      pointer-events: none;
    `;
    
    document.body.appendChild(celebration);
    setTimeout(() => document.body.removeChild(celebration), 2000);
  }

  saveSession(): void {
    if (!this.dailySession) return;
    this.showToast('Session saved! 💾', 'success');
  }

  refreshSession(): void {
    if (!this.challenge) return;
    
    // Reload challenge data (includes tasks and sessions)
    this.showToast('Refreshing session...', 'info');
    this.loadChallengeData(this.challenge.id!);
  }

  markAllTasksComplete(): void {
    if (!this.dailySession) return;
    
    const incompleteTasks = this.dailySession.tasks.filter(t => !t.isCompleted);
    
    if (incompleteTasks.length === 0) {
      this.showToast('All tasks are already completed!', 'info');
      return;
    }
    
    if (confirm(`Mark all ${incompleteTasks.length} remaining tasks as complete?`)) {
      incompleteTasks.forEach(task => {
        this.onTaskUpdated({
          id: task.id,
          isCompleted: true,
          actualValue: 'Completed',
          notes: 'Bulk completed'
        });
      });
    }
  }

  // New methods for the mobile-style interface
  goBack(): void {
    this.router.navigate(['/challenges']);
  }

  getCategoryDisplayName(category: string): string {
    switch (category) {
      case 'EMOTIONAL': return 'Emotional';
      case 'MENTAL': return 'Mental';
      case 'PHYSICAL': return 'Physical';
      default: return category;
    }
  }

  getProgressPercentage(): number {
    if (!this.dailySession || !this.challenge) return 0;
    // This would be calculated based on actual progress
    // For now, returning a sample percentage
    return 25; // 25% progress
  }

  getCompletedDays(): number {
    // This would be calculated based on actual enrollment data
    // For now, returning sample data
    return 1;
  }

  toggleSessionDay(dayIndex: number): void {
    if (this.expandedSessionDays && dayIndex >= 0 && dayIndex < this.expandedSessionDays.length) {
      this.expandedSessionDays[dayIndex] = !this.expandedSessionDays[dayIndex];
    }
  }

  getChallengeSessionDays(): ChallengeSessionDay[] {
    return this.challenge?.challengeSessions?.days || [];
  }

  getTodaysChallengeSession(): ChallengeSessionDay | null {
    // For now, return the first challenge session day as "today's session"
    // In a real app, this would be based on the user's enrollment progress
    const challengeSessionDays = this.getChallengeSessionDays();
    return challengeSessionDays.length > 0 ? challengeSessionDays[0] : null;
  }

  startTodaysSession(): void {
    // Navigate to session management or start the session
    console.log('Starting today\'s session...');
    if (this.challenge?.id) {
      this.router.navigate(['/challenges', this.challenge.id, 'sessions']);
    }
  }

  createSessionGuide(): void {
    if (!this.challenge?.id) return;

    console.log('🔵 Creating session guide for challenge:', this.challenge.id);
    
    // Import SessionService if not already imported
    import('../../services/session.service').then(({ SessionService }) => {
      // Get session service from injector
      const sessionService = this.injector.get(SessionService);
      
      // Create a basic session structure based on challenge duration
      const sessionRequest = {
        days: this.generateDefaultSessionDays()
      };

      sessionService.createSessionForChallenge(this.challenge!.id!, sessionRequest).subscribe({
        next: (response) => {
          console.log('✅ Session guide created:', response);
          if (response.status === 'success' && response.data) {
            // Update the challenge with the new session data
            if (this.challenge) {
              this.challenge.challengeSessions = response.data;
              
              // Reinitialize expanded state
              const challengeSessionDays = this.getChallengeSessionDays();
              this.expandedSessionDays = new Array(challengeSessionDays.length).fill(false);
              
              this.showToast('Session guide created successfully! 🎉', 'success');
            }
          }
        },
        error: (error) => {
          console.error('❌ Error creating session guide:', error);
          this.showToast('Failed to create session guide. Please try again.', 'error');
        }
      });
    });
  }

  private generateDefaultSessionDays(): any[] {
    const durationDays = this.challenge?.durationDays || 7;
    const days = [];
    
    for (let i = 1; i <= durationDays; i++) {
      days.push({
        dayNumber: i,
        steps: [
          `Welcome to Day ${i}!`,
          `Complete your daily tasks for Day ${i}`,
          `Reflect on your progress`
        ]
      });
    }
    
    return days;
  }

  manageSessionGuide(): void {
    if (!this.challenge?.id) return;
    this.router.navigate(['/challenges', this.challenge.id, 'sessions']);
  }

  editChallenge(): void {
    if (!this.challenge?.id) return;
    this.router.navigate(['/challenges/edit', this.challenge.id]);
  }

  // Thumbnail event handlers
  onThumbnailError(event: any): void {
    // Handle thumbnail load error silently
  }

  onThumbnailLoad(): void {
    // Handle thumbnail load success silently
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

  // Load thumbnail image via HTTP client (includes JWT token)
  private loadThumbnailImage(challengeId: number): void {
    const thumbnailStreamUrl = this.challengeService.getChallengeThumbnailStreamUrlWithBase(challengeId);
    
    this.http.get(thumbnailStreamUrl, { 
      responseType: 'blob' 
    }).subscribe({
      next: (blob) => {
        const blobUrl = URL.createObjectURL(blob);
        this.thumbnailUrl = blobUrl;
      },
      error: (error) => {
        this.thumbnailUrl = null;
      }
    });
  }

  // Load background music audio via HTTP client (includes JWT token)
  private loadBackgroundMusicAudio(challengeId: number): void {
    const audioStreamUrl = this.challengeService.getChallengeBackgroundMusicStreamUrlWithBase(challengeId);
    
    console.log('🎵 Loading background music from:', audioStreamUrl);
    
    this.http.get(audioStreamUrl, { 
      responseType: 'blob' 
    }).subscribe({
      next: (blob) => {
        const blobUrl = URL.createObjectURL(blob);
        this.backgroundMusicUrl = blobUrl;
        console.log('🎵 Background music blob URL created:', blobUrl);
      },
      error: (error) => {
        console.error('❌ Error loading background music:', error);
        this.backgroundMusicUrl = null;
      }
    });
  }

  // Load instructional audio via HTTP client (includes JWT token)
  private loadInstructionalAudio(challengeId: number): void {
    const audioStreamUrl = this.challengeService.getChallengeInstructionalAudioStreamUrlWithBase(challengeId);
    
    console.log('🎙️ Loading instructional audio from:', audioStreamUrl);
    
    this.http.get(audioStreamUrl, { 
      responseType: 'blob' 
    }).subscribe({
      next: (blob) => {
        const blobUrl = URL.createObjectURL(blob);
        this.instructionalAudioUrl = blobUrl;
        console.log('🎙️ Instructional audio blob URL created:', blobUrl);
      },
      error: (error) => {
        console.error('❌ Error loading instructional audio:', error);
        this.instructionalAudioUrl = null;
      }
    });
  }
}

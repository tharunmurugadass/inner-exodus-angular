import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ChallengeService } from '../../services/challenge.service';
import { Challenge, EnrollmentStatus } from '../../models/challenge.model';
import { ChallengeTask, DailySession } from '../../models/daily-task.model';
import { ChallengeSessionDay } from '../../models/session.model';

@Component({
  selector: 'app-challenge-session',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="challenge-session-container" *ngIf="challenge">
      <!-- Header -->
      <div class="header">
        <div class="header-top">
          <button class="back-btn" (click)="goBack()">
            <i class="fas fa-arrow-left"></i>
          </button>
          <div class="category-badge">
            {{ getCategoryDisplayName(challenge.category) }}
          </div>
          <button class="edit-btn" (click)="editChallenge()" *ngIf="challenge?.id">
            <i class="fas fa-edit"></i>
          </button>
        </div>
        
        <div class="challenge-info">
          <h1 class="challenge-title">{{ challenge.title }}</h1>
          <p class="challenge-subtitle">{{ challenge.description }}</p>
        </div>
      </div>

      <!-- Progress Section (if enrolled) -->
      <div class="progress-section" *ngIf="isUserEnrolled()">
        <div class="progress-header">
          <div class="progress-indicator">
            <i class="fas fa-clock"></i>
            <span>{{ challenge.durationDays }} days</span>
          </div>
          <div class="start-button-container">
            <button class="initiate-btn" (click)="startChallenge()" [disabled]="enrolling">
              {{ enrolling ? 'Initiating...' : 'Initiate' }}
            </button>
          </div>
          <div class="points-indicator">
            <i class="fas fa-trophy"></i>
            <span>{{ challenge.pointsPerCompletion || 15 }}</span>
          </div>
        </div>
        
        <div class="progress-bar-section">
          <div class="progress-label">
            <span>Progress</span>
            <span class="progress-days">Day 1 of {{ challenge.durationDays }}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="getProgressPercentage()"></div>
          </div>
        </div>
      </div>

      <!-- Enrollment Section (if not enrolled) -->
      <div class="enrollment-section" *ngIf="!isUserEnrolled()">
        <div class="enrollment-header">
          <div class="duration-info">
            <i class="fas fa-clock"></i>
            <span>{{ challenge.durationDays }} days</span>
          </div>
          <button class="initiate-btn" (click)="startChallenge()" [disabled]="enrolling">
            {{ enrolling ? 'Initiating...' : 'Initiate' }}
          </button>
          <div class="points-info">
            <i class="fas fa-trophy"></i>
            <span>{{ challenge.pointsPerCompletion || 15 }}</span>
          </div>
        </div>
      </div>

      <!-- About This Challenge -->
      <div class="section">
        <h3 class="section-title">About This Challenge</h3>
        <div class="section-content">
          <p class="challenge-description">
            {{ challenge.detailedDescription || challenge.description }}
          </p>
          <div class="challenge-stats">
            <span>Experienced by 15k+ and improve happiness by 25% and improve sleep quality.</span>
          </div>
        </div>
      </div>

      <!-- Daily Tasks -->
      <div class="section">
        <h3 class="section-title">Daily Tasks</h3>
        <div class="section-content">
          <div class="tasks-list" *ngIf="challengeTasks.length > 0; else noTasks">
            <div class="task-item" *ngFor="let task of challengeTasks">
              <div class="task-bullet">
                <i class="fas fa-circle"></i>
              </div>
              <div class="task-content">
                <div class="task-name">{{ task.taskName }}</div>
                <div class="task-description" *ngIf="task.taskDescription">
                  {{ task.taskDescription }}
                </div>
              </div>
            </div>
          </div>
          <ng-template #noTasks>
            <p class="text-muted">No daily tasks available.</p>
          </ng-template>
        </div>
      </div>

      <!-- Sessions -->
      <div class="section" *ngIf="challenge?.challengeSessions">
        <h3 class="section-title">Session</h3>
        <div class="section-content">
          <div class="sessions-list" *ngIf="getChallengeSessionDays().length > 0; else noSessions">
            <div class="session-day-item" *ngFor="let day of getChallengeSessionDays()">
              <div class="day-header">
                <h4 class="day-title">Day {{ day.dayNumber }}</h4>
              </div>
              <div class="day-steps" *ngIf="day.steps && day.steps.length > 0">
                <div class="step-item" *ngFor="let step of day.steps">
                  <div class="step-bullet">•</div>
                  <div class="step-content">{{ step.stepContent }}</div>
                </div>
              </div>
              <div class="no-steps" *ngIf="!day.steps || day.steps.length === 0">
                <span class="text-muted">No steps defined for this day</span>
              </div>
            </div>
          </div>
          
          <ng-template #noSessions>
            <div class="no-sessions-message">
              <i class="fas fa-calendar-times fa-2x text-muted mb-3"></i>
              <p class="text-muted">No session data available for this challenge.</p>
            </div>
          </ng-template>
        </div>
      </div>

      <!-- Loading State -->
      <div class="loading-container" *ngIf="loading">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3">Loading challenge details...</p>
      </div>
    </div>
  `,
  styles: [`
    .challenge-session-container {
      max-width: 600px;
      margin: 0 auto;
      background: #f8f9fa;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .header {
      background: white;
      padding: 20px;
      margin-bottom: 16px;
    }

    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .back-btn, .edit-btn {
      background: none;
      border: none;
      font-size: 18px;
      color: #333;
      cursor: pointer;
      padding: 8px;
      transition: background-color 0.2s ease;
    }

    .back-btn:hover, .edit-btn:hover {
      background-color: rgba(0, 0, 0, 0.1);
      border-radius: 4px;
    }

    .category-badge {
      background: #e3f2fd;
      color: #1976d2;
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
    }

    .challenge-info {
      text-align: center;
    }

    .challenge-title {
      font-size: 24px;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
    }

    .challenge-subtitle {
      color: #666;
      font-size: 14px;
      margin: 0;
    }

    .progress-section, .enrollment-section {
      background: white;
      padding: 20px;
      margin-bottom: 16px;
    }

    .progress-header, .enrollment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .progress-indicator, .duration-info, .points-indicator, .points-info {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      color: #666;
    }

    .initiate-btn {
      background: #007bff;
      color: white;
      border: none;
      padding: 10px 24px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
    }

    .initiate-btn:hover {
      background: #0056b3;
    }

    .initiate-btn:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .progress-bar-section {
      margin-top: 16px;
    }

    .progress-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      font-size: 14px;
    }

    .progress-days {
      color: #666;
    }

    .progress-bar {
      height: 8px;
      background: #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #4caf50, #66bb6a);
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .section {
      background: white;
      padding: 20px;
      margin-bottom: 16px;
    }

    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: #333;
      margin-bottom: 16px;
    }

    .section-content {
      color: #666;
    }

    .challenge-description {
      line-height: 1.5;
      margin-bottom: 12px;
    }

    .challenge-stats {
      font-size: 14px;
      color: #888;
    }

    .tasks-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .task-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }

    .task-bullet i {
      color: #007bff;
      font-size: 8px;
      margin-top: 6px;
    }

    .task-content {
      flex: 1;
    }

    .task-name {
      font-weight: 500;
      color: #333;
      margin-bottom: 4px;
    }

    .task-description {
      color: #666;
      font-size: 14px;
      line-height: 1.4;
    }

    .session-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      font-size: 14px;
    }

    .session-day {
      font-weight: 600;
      color: #333;
    }

    .session-date {
      color: #666;
    }

    .session-tasks {
      margin-bottom: 20px;
    }

    .session-task {
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .session-task:last-child {
      border-bottom: none;
    }

    .start-session-btn {
      background: #00bcd4;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 25px;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      width: 100%;
    }

    .start-session-btn:hover {
      background: #00acc1;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      color: #666;
    }

    /* Session Styles */
    .sessions-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .session-day-item {
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      padding: 1.25rem;
    }

    .day-header {
      margin-bottom: 1rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid #dee2e6;
    }

    .day-title {
      font-size: 1.1rem;
      font-weight: 600;
      color: #495057;
      margin: 0;
    }

    .day-steps {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .step-item {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.5rem 0;
    }

    .step-bullet {
      color: #007bff;
      font-weight: bold;
      font-size: 1.2rem;
      line-height: 1.2;
      margin-top: 0.1rem;
    }

    .step-content {
      flex: 1;
      color: #495057;
      line-height: 1.5;
      font-size: 0.95rem;
    }

    .no-steps {
      padding: 1rem;
      text-align: center;
      font-style: italic;
    }

    .no-sessions-message {
      text-align: center;
      padding: 2rem;
      color: #6c757d;
    }

    @media (max-width: 768px) {
      .challenge-session-container {
        max-width: 100%;
      }
      
      .header, .section, .progress-section, .enrollment-section {
        padding: 16px;
        margin-bottom: 12px;
      }
    }
  `]
})
export class ChallengeSessionComponent implements OnInit {
  challenge: Challenge | null = null;
  challengeTasks: ChallengeTask[] = [];
  dailySession: DailySession | null = null;
  enrollmentId: number | null = null;
  loading = true;
  enrolling = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private challengeService: ChallengeService
  ) {}

  ngOnInit() {
    const challengeId = Number(this.route.snapshot.paramMap.get('id'));
    if (challengeId) {
      this.loadChallengeData(challengeId);
    }
  }

  private loadChallengeData(challengeId: number) {
    this.loading = true;

    this.challengeService.getChallengeDetails(challengeId).subscribe({
      next: (response) => {
        if (response.status === 'success' && response.data) {
          this.challenge = response.data;
          
          // Use challengeTasks from challenge response - always included now
          this.challengeTasks = this.challenge.challengeTasks || [];
          
          // todaysSession was removed from Challenge interface
          // Daily session data should be loaded separately if needed
          if (this.challenge.enrollmentId) {
            this.enrollmentId = this.challenge.enrollmentId;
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

  // loadChallengeTasks method removed - all data now comes from challenge API

  startChallenge() {
    if (!this.challenge?.id) return;
    
    this.enrolling = true;
    
    const enrollmentRequest = {
      startDate: new Date().toISOString().split('T')[0],
      customIntensityMultiplier: 1.0,
      notes: ''
    };
    
    this.challengeService.enrollInChallenge(this.challenge.id, enrollmentRequest).subscribe({
      next: (response) => {
        if (response.status === 'success' && response.data) {
          this.enrollmentId = response.data.enrollmentId;
          this.loadChallengeData(this.challenge!.id!);
          this.enrolling = false;
        }
      },
      error: (error) => {
        console.error('Error enrolling in challenge:', error);
        this.enrolling = false;
      }
    });
  }

  startTodaysSession() {
    // Navigate to session management or handle session start
    console.log('Starting today\'s session...');
  }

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

  isUserEnrolled(): boolean {
    return this.enrollmentId !== null && this.enrollmentId !== undefined && this.enrollmentId > 0;
  }

  getProgressPercentage(): number {
    // Calculate based on actual progress
    return 25; // Sample 25% progress
  }

  getChallengeSessionDays(): ChallengeSessionDay[] {
    return this.challenge?.challengeSessions?.days || [];
  }

  editChallenge(): void {
    if (this.challenge?.id) {
      this.router.navigate(['/challenges/edit', this.challenge.id]);
    }
  }
}

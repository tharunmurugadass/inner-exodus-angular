import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ChallengeService } from '../../services/challenge.service';
import { SessionManagerComponent } from './session-manager.component';
import { Challenge } from '../../models/challenge.model';

@Component({
  selector: 'app-session-management',
  standalone: true,
  imports: [CommonModule, SessionManagerComponent],
  template: `
    <div class="session-management-container">
      <!-- Header -->
      <div class="header-section">
        <button class="btn btn-outline-secondary me-3" (click)="goBack()">
          <i class="fas fa-arrow-left me-2"></i>Back to Challenge
        </button>
        <div class="header-info" *ngIf="challenge">
          <h1 class="page-title">Session Management</h1>
          <p class="challenge-title">{{ challenge.title }}</p>
        </div>
      </div>

      <!-- Session Manager -->
      <div class="session-manager-section" *ngIf="challengeId">
        <app-session-manager 
          [challengeId]="challengeId">
        </app-session-manager>
      </div>

      <!-- Loading State -->
      <div class="loading-container" *ngIf="loading">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-muted">Loading session management...</p>
      </div>
    </div>
  `,
  styles: [`
    .session-management-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
      background: #f8f9fa;
      min-height: 100vh;
    }

    .header-section {
      display: flex;
      align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #e9ecef;
    }

    .header-info {
      flex: 1;
      margin-left: 1rem;
    }

    .page-title {
      font-size: 2rem;
      font-weight: 600;
      color: #333;
      margin-bottom: 0.5rem;
    }

    .challenge-title {
      color: #666;
      font-size: 1.1rem;
      margin: 0;
    }

    .session-manager-section {
      background: white;
      border-radius: 8px;
      padding: 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      color: #666;
    }

    @media (max-width: 768px) {
      .session-management-container {
        padding: 1rem;
      }
      
      .header-section {
        flex-direction: column;
        text-align: center;
      }
      
      .header-info {
        margin-left: 0;
        margin-top: 1rem;
      }
    }
  `]
})
export class SessionManagementComponent implements OnInit {
  challengeId!: number;
  challenge: Challenge | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private challengeService: ChallengeService
  ) {}

  ngOnInit(): void {
    this.challengeId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.challengeId) {
      this.loadChallengeInfo();
    }
  }

  private loadChallengeInfo(): void {
    this.loading = true;
    this.challengeService.getChallengeDetails(this.challengeId).subscribe({
      next: (response) => {
        if (response.status === 'success' && response.data) {
          this.challenge = response.data;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading challenge:', error);
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/challenges', this.challengeId]);
  }
}

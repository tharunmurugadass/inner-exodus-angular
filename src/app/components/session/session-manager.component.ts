import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionService } from '../../services/session.service';
import { ChallengeSession, ChallengeSessionDay, ChallengeSessionStep } from '../../models/session.model';
import { SessionStepManagerComponent } from './session-step-manager.component';

@Component({
  selector: 'app-session-manager',
  standalone: true,
  imports: [CommonModule, SessionStepManagerComponent],
  template: `
    <div class="session-manager">
      <div class="session-header mb-4">
        <h4 class="mb-0">
          <i class="fas fa-calendar-day me-2"></i>
          Session Management
        </h4>
        <small class="text-muted">Manage daily sessions and steps for this challenge</small>
      </div>

      <div class="session-content" *ngIf="session">
        <!-- Session Days -->
        <div class="session-days">
          <div class="session-day" *ngFor="let day of session.days; let dayIndex = index">
            <div class="card">
              <div class="card-header bg-primary text-white">
                <div class="d-flex justify-content-between align-items-center">
                  <h6 class="mb-0">
                    <i class="fas fa-calendar-day me-2"></i>
                    Day {{ day.dayNumber }}
                  </h6>
                  <div class="day-actions">
                    <button 
                      class="btn btn-outline-light btn-sm" 
                      (click)="deleteDay(day)"
                      title="Delete this day">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
              
              <div class="card-body">
                <!-- Steps Manager -->
                <app-session-step-manager
                  [steps]="day.steps"
                  [sessionId]="day.id || 0"
                  (stepsChanged)="onStepsChanged(dayIndex, $event)"
                  (stepAdded)="onStepAdded(dayIndex, $event)"
                  (stepUpdated)="onStepUpdated(dayIndex, $event)"
                  (stepDeleted)="onStepDeleted(dayIndex, $event)">
                </app-session-step-manager>
              </div>
            </div>
          </div>
        </div>

        <!-- Add Day Button -->
        <div class="add-day-section mt-4">
          <button class="btn btn-outline-primary" (click)="addDay()">
            <i class="fas fa-plus me-2"></i>Add Day
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div class="text-center py-5" *ngIf="loading">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading session...</span>
        </div>
        <p class="mt-3 text-muted">Loading session data...</p>
      </div>

      <!-- No Session State -->
      <div class="no-session text-center py-5" *ngIf="!loading && !session">
        <i class="fas fa-calendar-plus fa-3x text-muted mb-3"></i>
        <p class="text-muted">No session data found for this challenge.</p>
        <button class="btn btn-primary" (click)="createSession()">
          <i class="fas fa-plus me-2"></i>Create Session
        </button>
      </div>
    </div>
  `,
  styles: [`
    .session-manager {
      border: 1px solid #e9ecef;
      border-radius: 8px;
      padding: 1.5rem;
      background: white;
    }

    .session-header {
      border-bottom: 1px solid #e9ecef;
      padding-bottom: 1rem;
    }

    .session-day {
      margin-bottom: 1.5rem;
    }

    .session-day:last-child {
      margin-bottom: 0;
    }

    .card {
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      border: none;
    }

    .card-header {
      border-bottom: 1px solid rgba(255,255,255,0.2);
    }

    .day-actions .btn {
      opacity: 0.8;
    }

    .day-actions .btn:hover {
      opacity: 1;
    }

    .add-day-section {
      border-top: 1px dashed #dee2e6;
      padding-top: 1.5rem;
    }

    .no-session {
      color: #6c757d;
    }
  `]
})
export class SessionManagerComponent implements OnInit {
  @Input() challengeId!: number;
  
  session: ChallengeSession | null = null;
  loading = false;

  constructor(private sessionService: SessionService) {}

  ngOnInit(): void {
    if (this.challengeId) {
      this.loadSession();
    }
  }

  loadSession(): void {
    this.loading = true;
    this.sessionService.getSessionByChallengeId(this.challengeId).subscribe({
      next: (response) => {
        if (response.status === 'success' && response.data) {
          this.session = response.data;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading session:', error);
        this.loading = false;
      }
    });
  }

  createSession(): void {
    // Basic session creation - you might want to expand this
    const sessionRequest = {
      days: [
        {
          dayNumber: 1,
          steps: ['Welcome to Day 1!']
        }
      ]
    };

    this.sessionService.createSessionForChallenge(this.challengeId, sessionRequest).subscribe({
      next: (response) => {
        console.log('✅ Session creation response:', response);
        if (response.status === 'success' && response.data) {
          this.session = response.data;
        }
      },
      error: (error) => {
        console.error('❌ Error creating session:', error);
        console.error('❌ Error details:', error.error);
        alert('Failed to create session. Please try again.');
      }
    });
  }

  addDay(): void {
    if (!this.session) return;

    const nextDayNumber = this.session.days.length + 1;
    
    this.sessionService.addDayToSession(this.session.id, nextDayNumber).subscribe({
      next: (response) => {
        console.log('✅ Add day response:', response);
        if (response.status === 'success' && response.data) {
          this.session!.days.push(response.data);
        }
      },
      error: (error) => {
        console.error('❌ Error adding day:', error);
        console.error('❌ Error details:', error.error);
        alert('Failed to add day. Please try again.');
      }
    });
  }

  deleteDay(day: ChallengeSessionDay): void {
    if (!day.id) return;

    if (confirm(`Delete Day ${day.dayNumber}? This will also delete all steps in this day.`)) {
      this.sessionService.deleteDay(day.id).subscribe({
        next: (response) => {
          if (response.status === 'success') {
            // Remove from local array
            this.session!.days = this.session!.days.filter(d => d.id !== day.id);
            
            // Renumber remaining days
            this.session!.days.forEach((d, index) => {
              d.dayNumber = index + 1;
            });
          }
        },
        error: (error) => {
          console.error('Error deleting day:', error);
          alert('Failed to delete day. Please try again.');
        }
      });
    }
  }

  onStepsChanged(dayIndex: number, steps: ChallengeSessionStep[]): void {
    if (this.session && this.session.days[dayIndex]) {
      this.session.days[dayIndex].steps = steps;
    }
  }

  onStepAdded(dayIndex: number, step: ChallengeSessionStep): void {
    console.log(`Step added to day ${dayIndex + 1}:`, step);
  }

  onStepUpdated(dayIndex: number, step: ChallengeSessionStep): void {
    console.log(`Step updated in day ${dayIndex + 1}:`, step);
    // Here you might want to call an API to update the step
  }

  onStepDeleted(dayIndex: number, event: { stepId: number, isHard: boolean }): void {
    console.log(`Step ${event.isHard ? 'permanently deleted' : 'soft deleted'} from day ${dayIndex + 1}:`, event.stepId);
  }
}

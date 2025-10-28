import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Challenge } from '../../models/challenge.model';
import { ChallengeTask } from '../../models/daily-task.model';

@Component({
  selector: 'app-challenge-detail-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" (click)="onClose()" *ngIf="isOpen">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h5 class="modal-title">Details</h5>
          <button type="button" class="btn-close" (click)="onClose()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <!-- About This Challenge -->
          <div class="section mb-4">
            <h6 class="section-title">About This Challenge</h6>
            <p class="challenge-description">
              {{ challenge?.detailedDescription || challenge?.description }}
            </p>
            <div class="challenge-stats" *ngIf="challenge?.totalEnrollments">
              <small class="text-muted">
                Experienced by 15k+ and improve happiness by 25% and improve sleep quality.
              </small>
            </div>
          </div>

          <!-- Daily Tasks -->
          <div class="section">
            <h6 class="section-title">Daily Tasks</h6>
            <div class="tasks-list" *ngIf="tasks && tasks.length > 0; else noTasks">
              <div class="task-item" *ngFor="let task of tasks">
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
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1050;
      padding: 20px;
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      width: 100%;
      max-width: 500px;
      max-height: 80vh;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      border-bottom: 1px solid #e9ecef;
    }

    .modal-title {
      font-size: 18px;
      font-weight: 600;
      margin: 0;
      color: #333;
    }

    .btn-close {
      background: none;
      border: none;
      font-size: 16px;
      color: #666;
      cursor: pointer;
      padding: 5px;
      border-radius: 4px;
    }

    .btn-close:hover {
      background: #f8f9fa;
      color: #333;
    }

    .modal-body {
      padding: 20px;
      max-height: calc(80vh - 80px);
      overflow-y: auto;
    }

    .section {
      margin-bottom: 1.5rem;
    }

    .section:last-child {
      margin-bottom: 0;
    }

    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #333;
      margin-bottom: 12px;
    }

    .challenge-description {
      color: #666;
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

    .task-bullet {
      margin-top: 6px;
    }

    .task-bullet i {
      color: #007bff;
      font-size: 8px;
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

    @media (max-width: 768px) {
      .modal-content {
        margin: 10px;
        max-height: 90vh;
      }
      
      .modal-header {
        padding: 15px;
      }
      
      .modal-body {
        padding: 15px;
        max-height: calc(90vh - 70px);
      }
    }
  `]
})
export class ChallengeDetailModalComponent {
  @Input() isOpen = false;
  @Input() challenge: Challenge | null = null;
  @Input() tasks: ChallengeTask[] = [];
  @Output() close = new EventEmitter<void>();

  onClose(): void {
    this.close.emit();
  }
}

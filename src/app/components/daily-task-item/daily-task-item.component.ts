import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DailyTaskProgress, TaskType } from '../../models/daily-task.model';

@Component({
  selector: 'app-daily-task-item',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="task-item" [class.completed]="task.isCompleted">
      <div class="task-header">
        <div class="task-checkbox">
          <input 
            type="checkbox" 
            [checked]="task.isCompleted"
            (change)="onTaskToggle($event)"
            class="form-check-input"
            [id]="'task-' + task.id">
          <label [for]="'task-' + task.id" class="form-check-label">
            <span class="task-name">{{ task.taskName }}</span>
          </label>
        </div>
        <div class="task-status">
          <span class="status-badge" [class]="task.isCompleted ? 'completed' : 'pending'">
            {{ task.isCompleted ? 'Done' : 'Not Done' }}
          </span>
          <span class="points" *ngIf="task.isCompleted">
            +{{ task.pointsEarned }} pts
          </span>
        </div>
      </div>

      <div class="task-description" *ngIf="task.taskDescription">
        <small class="text-muted">{{ task.taskDescription }}</small>
      </div>

      <!-- Expanded input for completed tasks -->
      <div class="task-details" *ngIf="task.isCompleted || showDetails">
        <div class="row mt-2">
          <div class="col-md-6" *ngIf="needsActualValue()">
            <label class="form-label">What you achieved:</label>
            <input 
              type="text" 
              class="form-control form-control-sm"
              [(ngModel)]="actualValueInput"
              [placeholder]="getActualValuePlaceholder()"
              (blur)="onActualValueChange()">
          </div>
          <div class="col-md-6" *ngIf="task.isCompleted && task.completionTime">
            <label class="form-label">Completed at:</label>
            <input 
              type="time" 
              class="form-control form-control-sm"
              [value]="task.completionTime"
              readonly>
          </div>
        </div>
        <div class="mt-2" *ngIf="task.isCompleted">
          <label class="form-label">Notes (optional):</label>
          <textarea 
            class="form-control form-control-sm"
            rows="2"
            [(ngModel)]="notesInput"
            placeholder="How did it go? Any thoughts..."
            (blur)="onNotesChange()"></textarea>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .task-item {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
      background: white;
      transition: all 0.3s ease;
    }

    .task-item.completed {
      background: #f8f9fa;
      border-color: #28a745;
    }

    .task-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .task-checkbox {
      display: flex;
      align-items: center;
      flex: 1;
    }

    .task-checkbox input[type="checkbox"] {
      margin-right: 12px;
      transform: scale(1.2);
    }

    .task-name {
      font-weight: 500;
      color: #333;
    }

    .task-target {
      color: #666;
      font-size: 0.9em;
      margin-left: 8px;
    }

    .task-status {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .status-badge {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 0.8em;
      font-weight: 500;
    }

    .status-badge.completed {
      background: #d4edda;
      color: #155724;
    }

    .status-badge.pending {
      background: #fff3cd;
      color: #856404;
    }

    .points {
      color: #28a745;
      font-weight: 500;
      font-size: 0.9em;
    }

    .task-description {
      margin-top: 8px;
      padding-left: 32px;
    }

    .task-details {
      margin-top: 12px;
      padding: 12px;
      background: #f8f9fa;
      border-radius: 6px;
      border-left: 3px solid #28a745;
    }

    .form-label {
      font-size: 0.8em;
      font-weight: 500;
      color: #666;
      margin-bottom: 4px;
    }

    .form-control-sm {
      font-size: 0.9em;
    }
  `]
})
export class DailyTaskItemComponent {
  @Input() task!: DailyTaskProgress;
  @Output() taskUpdated = new EventEmitter<{id: number, isCompleted: boolean, actualValue?: string, notes?: string}>();

  actualValueInput: string = '';
  notesInput: string = '';
  showDetails: boolean = false;

  ngOnInit() {
    this.actualValueInput = this.task.actualValue || '';
    this.notesInput = this.task.notes || '';
  }

  onTaskToggle(event: any) {
    const isCompleted = event.target.checked;
    this.showDetails = isCompleted;
    
    this.taskUpdated.emit({
      id: this.task.id,
      isCompleted: isCompleted,
      actualValue: isCompleted ? this.actualValueInput : undefined,
      notes: isCompleted ? this.notesInput : undefined
    });
  }

  onActualValueChange() {
    if (this.task.isCompleted) {
      this.taskUpdated.emit({
        id: this.task.id,
        isCompleted: true,
        actualValue: this.actualValueInput,
        notes: this.notesInput
      });
    }
  }

  onNotesChange() {
    if (this.task.isCompleted) {
      this.taskUpdated.emit({
        id: this.task.id,
        isCompleted: true,
        actualValue: this.actualValueInput,
        notes: this.notesInput
      });
    }
  }

  needsActualValue(): boolean {
    // Always show actual value input for task tracking
    return true;
  }

  getActualValuePlaceholder(): string {
    return 'What did you achieve?';
  }
}

import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChallengeSessionStep } from '../../models/session.model';
import { SessionService } from '../../services/session.service';

@Component({
  selector: 'app-session-step-manager',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="session-step-manager">
      <div class="step-list">
        <div class="step-item" *ngFor="let step of steps; let i = index">
          <div class="step-content" [class.editing]="editingStepId === step.id">
            <div class="step-header">
              <span class="step-order">{{ step.stepOrder }}</span>
              <span class="step-text" *ngIf="editingStepId !== step.id">{{ step.stepContent }}</span>
              <input 
                type="text" 
                class="form-control step-input" 
                [(ngModel)]="editingStepContent" 
                *ngIf="editingStepId === step.id"
                (keyup.enter)="saveStepEdit()"
                (keyup.escape)="cancelStepEdit()"
                #stepInput>
            </div>
            
            <div class="step-actions">
              <!-- Edit Actions -->
              <button 
                class="btn btn-sm btn-outline-primary" 
                *ngIf="editingStepId !== step.id"
                (click)="startStepEdit(step)"
                title="Edit step">
                <i class="fas fa-edit"></i>
              </button>
              
              <button 
                class="btn btn-sm btn-success" 
                *ngIf="editingStepId === step.id"
                (click)="saveStepEdit()"
                title="Save changes">
                <i class="fas fa-check"></i>
              </button>
              
              <button 
                class="btn btn-sm btn-secondary" 
                *ngIf="editingStepId === step.id"
                (click)="cancelStepEdit()"
                title="Cancel editing">
                <i class="fas fa-times"></i>
              </button>
              
              <!-- Delete Actions -->
              <div class="dropdown" *ngIf="editingStepId !== step.id">
                <button 
                  class="btn btn-sm btn-outline-danger dropdown-toggle" 
                  type="button" 
                  [id]="'dropdownMenuButton' + step.id" 
                  data-bs-toggle="dropdown" 
                  aria-expanded="false"
                  title="Delete options">
                  <i class="fas fa-trash"></i>
                </button>
                <ul class="dropdown-menu" [attr.aria-labelledby]="'dropdownMenuButton' + step.id">
                  <li>
                    <a class="dropdown-item" href="#" (click)="softDeleteStep(step, $event)">
                      <i class="fas fa-eye-slash me-2"></i>Hide Step (Soft Delete)
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item text-danger" href="#" (click)="hardDeleteStep(step, $event)">
                      <i class="fas fa-trash me-2"></i>Delete Permanently
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        <div class="add-step-section" *ngIf="!addingStep">
          <button class="btn btn-outline-primary" (click)="startAddStep()">
            <i class="fas fa-plus me-2"></i>Add Step
          </button>
        </div>
        
        <div class="add-step-form" *ngIf="addingStep">
          <div class="input-group">
            <input 
              type="text" 
              class="form-control" 
              [(ngModel)]="newStepContent" 
              placeholder="Enter step description"
              (keyup.enter)="addStep()"
              (keyup.escape)="cancelAddStep()"
              #newStepInput>
            <button class="btn btn-success" (click)="addStep()" [disabled]="!newStepContent.trim()">
              <i class="fas fa-check"></i>
            </button>
            <button class="btn btn-secondary" (click)="cancelAddStep()">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
      </div>
      
      <div class="step-stats mt-3" *ngIf="steps.length > 0">
        <small class="text-muted">
          <i class="fas fa-info-circle me-1"></i>
          {{ steps.length }} step{{ steps.length !== 1 ? 's' : '' }} in this session
        </small>
      </div>
    </div>
  `,
  styles: [`
    .session-step-manager {
      border: 1px solid #e9ecef;
      border-radius: 8px;
      padding: 1rem;
      background: #f8f9fa;
    }
    
    .step-item {
      background: white;
      border: 1px solid #dee2e6;
      border-radius: 6px;
      margin-bottom: 0.5rem;
      padding: 0.75rem;
      transition: all 0.2s ease;
    }
    
    .step-item:hover {
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .step-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .step-content.editing {
      flex-direction: column;
      align-items: stretch;
    }
    
    .step-header {
      display: flex;
      align-items: center;
      flex: 1;
    }
    
    .step-order {
      background: #007bff;
      color: white;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: bold;
      margin-right: 0.75rem;
      flex-shrink: 0;
    }
    
    .step-text {
      flex: 1;
      font-size: 0.9rem;
    }
    
    .step-input {
      flex: 1;
      margin-left: 0.75rem;
    }
    
    .step-actions {
      display: flex;
      gap: 0.25rem;
      margin-left: 0.5rem;
    }
    
    .editing .step-actions {
      margin-top: 0.5rem;
      margin-left: 0;
      justify-content: flex-end;
    }
    
    .add-step-section, .add-step-form {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px dashed #dee2e6;
    }
    
    .step-stats {
      padding-top: 0.5rem;
      border-top: 1px solid #e9ecef;
    }
    
    .dropdown-menu {
      min-width: 200px;
    }
    
    .dropdown-item {
      font-size: 0.875rem;
    }
    
    .dropdown-item:hover {
      background-color: #f8f9fa;
    }
    
    .text-danger:hover {
      background-color: #f8d7da !important;
      color: #721c24 !important;
    }
  `]
})
export class SessionStepManagerComponent {
  @Input() steps: ChallengeSessionStep[] = [];
  @Input() sessionId!: number;
  @Output() stepsChanged = new EventEmitter<ChallengeSessionStep[]>();
  @Output() stepAdded = new EventEmitter<ChallengeSessionStep>();
  @Output() stepUpdated = new EventEmitter<ChallengeSessionStep>();
  @Output() stepDeleted = new EventEmitter<{ stepId: number, isHard: boolean }>();

  // Editing state
  editingStepId: number | null = null;
  editingStepContent: string = '';
  
  // Adding state
  addingStep: boolean = false;
  newStepContent: string = '';

  constructor(private sessionService: SessionService) {}

  startStepEdit(step: ChallengeSessionStep): void {
    this.editingStepId = step.id!;
    this.editingStepContent = step.stepContent;
    
    // Focus the input after the view updates
    setTimeout(() => {
      const input = document.querySelector('.step-input') as HTMLInputElement;
      if (input) {
        input.focus();
        input.select();
      }
    }, 0);
  }

  saveStepEdit(): void {
    if (!this.editingStepId || !this.editingStepContent.trim()) {
      return;
    }

    // Find the step and update it
    const step = this.steps.find(s => s.id === this.editingStepId);
    if (step) {
      step.stepContent = this.editingStepContent.trim();
      this.stepUpdated.emit(step);
    }

    this.cancelStepEdit();
  }

  cancelStepEdit(): void {
    this.editingStepId = null;
    this.editingStepContent = '';
  }

  startAddStep(): void {
    this.addingStep = true;
    this.newStepContent = '';
    
    // Focus the input after the view updates
    setTimeout(() => {
      const input = document.querySelector('#newStepInput') as HTMLInputElement;
      if (input) {
        input.focus();
      }
    }, 0);
  }

  addStep(): void {
    if (!this.newStepContent.trim()) {
      return;
    }

    this.sessionService.addStepToDay(this.sessionId, this.newStepContent.trim()).subscribe({
      next: (response) => {
        console.log('✅ Add step response:', response);
        if (response.status === 'success' && response.data) {
          this.stepAdded.emit(response.data);
          this.steps.push(response.data);
          this.stepsChanged.emit(this.steps);
        }
        this.cancelAddStep();
      },
      error: (error) => {
        console.error('❌ Error adding step:', error);
        console.error('❌ Error details:', error.error);
        alert('Failed to add step. Please try again.');
      }
    });
  }

  cancelAddStep(): void {
    this.addingStep = false;
    this.newStepContent = '';
  }

  softDeleteStep(step: ChallengeSessionStep, event: Event): void {
    event.preventDefault();
    
    if (!step.id) return;
    
    if (confirm(`Hide "${step.stepContent}"? This step will be hidden but can be restored later.`)) {
      this.sessionService.softDeleteStep(step.id).subscribe({
        next: (response) => {
          if (response.status === 'success') {
            // Remove from local array
            this.steps = this.steps.filter(s => s.id !== step.id);
            this.stepsChanged.emit(this.steps);
            this.stepDeleted.emit({ stepId: step.id!, isHard: false });
          }
        },
        error: (error) => {
          console.error('Error soft deleting step:', error);
          alert('Failed to hide step. Please try again.');
        }
      });
    }
  }

  hardDeleteStep(step: ChallengeSessionStep, event: Event): void {
    event.preventDefault();
    
    if (!step.id) return;
    
    if (confirm(`Permanently delete "${step.stepContent}"? This action cannot be undone.`)) {
      this.sessionService.hardDeleteStep(step.id).subscribe({
        next: (response) => {
          if (response.status === 'success') {
            // Remove from local array
            this.steps = this.steps.filter(s => s.id !== step.id);
            this.stepsChanged.emit(this.steps);
            this.stepDeleted.emit({ stepId: step.id!, isHard: true });
          }
        },
        error: (error) => {
          console.error('Error hard deleting step:', error);
          alert('Failed to delete step. Please try again.');
        }
      });
    }
  }
}

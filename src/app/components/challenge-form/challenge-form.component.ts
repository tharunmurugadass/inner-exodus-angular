import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ChallengeService } from '../../services/challenge.service';
import { VideoUploadService, VideoUploadResponse } from '../../services/video-upload.service';
import { Challenge, ChallengeCategory, DifficultyLevel, CreateChallengeTaskRequest, CreateChallengeWithSessionRequest } from '../../models/challenge.model';
import { TaskType } from '../../models/daily-task.model';
import { CreateChallengeSessionRequest, ChallengeSessionDay } from '../../models/session.model';
import { VideoUploadComponent } from '../video-upload/video-upload.component';

@Component({
  selector: 'app-challenge-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, VideoUploadComponent],
  template: `
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div class="card">
            <div class="card-header">
              <h2 class="mb-0">
                <i class="fas fa-plus-circle me-2"></i>
                {{isEditMode ? 'Edit Challenge' : 'Create New Challenge'}}
              </h2>
            </div>
            <div class="card-body">
              <form [formGroup]="challengeForm" (ngSubmit)="onSubmit()">
                
                <!-- Basic Information -->
                <div class="row mb-3">
                  <div class="col-12">
                    <h5 class="text-primary">
                      <i class="fas fa-info-circle me-2"></i>Basic Information
                    </h5>
                    <hr>
                  </div>
                </div>

                <div class="row mb-3">
                  <div class="col-md-8">
                    <label class="form-label fw-bold">Title *</label>
                    <input type="text" 
                           class="form-control" 
                           formControlName="title"
                           placeholder="Enter challenge title">
                    <div class="text-danger small mt-1" 
                         *ngIf="challengeForm.get('title')?.touched && challengeForm.get('title')?.errors?.['required']">
                      Title is required
                    </div>
                  </div>
                  <div class="col-md-4">
                    <label class="form-label fw-bold">Category *</label>
                    <select class="form-select" formControlName="category">
                      <option value="">Select Category</option>
                      <option value="EMOTIONAL">Emotional</option>
                      <option value="MENTAL">Mental</option>
                      <option value="PHYSICAL">Physical</option>
                    </select>
                    <div class="text-danger small mt-1" 
                         *ngIf="challengeForm.get('category')?.touched && challengeForm.get('category')?.errors?.['required']">
                      Category is required
                    </div>
                  </div>
                </div>

                <div class="row mb-3">
                  <div class="col-12">
                    <label class="form-label fw-bold">Description *</label>
                    <textarea class="form-control" 
                              rows="3" 
                              formControlName="description"
                              placeholder="Enter challenge description"></textarea>
                    <div class="text-danger small mt-1" 
                         *ngIf="challengeForm.get('description')?.touched && challengeForm.get('description')?.errors?.['required']">
                      Description is required
                    </div>
                  </div>
                </div>

                <div class="row mb-3">
                  <div class="col-12">
                    <label class="form-label fw-bold">Detailed Description</label>
                    <textarea class="form-control" 
                              rows="5" 
                              formControlName="detailedDescription"
                              placeholder="Enter detailed description (optional)"></textarea>
                  </div>
                </div>

                <!-- Challenge Settings -->
                <div class="row mb-3">
                  <div class="col-12">
                    <h5 class="text-primary">
                      <i class="fas fa-cogs me-2"></i>Challenge Settings
                    </h5>
                    <hr>
                  </div>
                </div>

                <div class="row mb-3">
                  <div class="col-md-4">
                    <label class="form-label fw-bold">Difficulty Level *</label>
                    <select class="form-select" formControlName="difficultyLevel">
                      <option value="">Select Difficulty</option>
                      <option value="BEGINNER">Beginner</option>
                      <option value="INTERMEDIATE">Intermediate</option>
                      <option value="ADVANCED">Advanced</option>
                    </select>
                    <div class="text-danger small mt-1" 
                         *ngIf="challengeForm.get('difficultyLevel')?.touched && challengeForm.get('difficultyLevel')?.errors?.['required']">
                      Difficulty level is required
                    </div>
                  </div>
                  <div class="col-md-4">
                    <label class="form-label fw-bold">Duration (Days)</label>
                    <input type="number" 
                           class="form-control" 
                           formControlName="durationDays"
                           min="1"
                           max="365"
                           placeholder="21">
                  </div>
                  <div class="col-md-4">
                    <div class="form-check form-switch mt-4">
                      <input class="form-check-input" 
                             type="checkbox" 
                             formControlName="isPremium"
                             id="premiumSwitch">
                      <label class="form-check-label" for="premiumSwitch">
                        <i class="fas fa-crown text-warning me-1"></i>Premium Challenge
                      </label>
                    </div>
                  </div>
                </div>

                <div class="row mb-3">
                  <div class="col-md-6">
                    <label class="form-label fw-bold">Min Duration (Minutes)</label>
                    <input type="number" 
                           class="form-control" 
                           formControlName="minDurationMinutes"
                           min="1"
                           placeholder="5">
                  </div>
                  <div class="col-md-6">
                    <label class="form-label fw-bold">Max Duration (Minutes)</label>
                    <input type="number" 
                           class="form-control" 
                           formControlName="maxDurationMinutes"
                           min="1"
                           placeholder="30">
                  </div>
                </div>

                <div class="row mb-3">
                  <div class="col-md-6">
                    <label class="form-label fw-bold">Points Per Completion</label>
                    <input type="number" 
                           class="form-control" 
                           formControlName="pointsPerCompletion"
                           min="0"
                           placeholder="10">
                  </div>
                  <div class="col-md-6">
                    <label class="form-label fw-bold">Bonus Points</label>
                    <input type="number" 
                           class="form-control" 
                           formControlName="bonusPoints"
                           min="0"
                           placeholder="5">
                  </div>
                </div>

                <div class="row mb-3">
                  <div class="col-12">
                    <label class="form-label fw-bold">Thumbnail URL</label>
                    <input type="url" 
                           class="form-control" 
                           formControlName="thumbnailUrl"
                           placeholder="https://example.com/image.jpg">
                  </div>
                </div>

                <!-- Tags -->
                <div class="row mb-3">
                  <div class="col-12">
                    <h5 class="text-primary">
                      <i class="fas fa-tags me-2"></i>Tags & Metadata
                    </h5>
                    <hr>
                  </div>
                </div>

                <div class="row mb-3">
                  <div class="col-12">
                    <label class="form-label fw-bold">Tags</label>
                    <div formArrayName="tags">
                      <div class="input-group mb-2" 
                           *ngFor="let tag of tagsArray.controls; let i = index">
                        <input type="text" 
                               class="form-control" 
                               [formControlName]="i"
                               placeholder="Enter tag">
                        <button type="button" 
                                class="btn btn-outline-danger" 
                                (click)="removeTag(i)">
                          <i class="fas fa-times"></i>
                        </button>
                      </div>
                    </div>
                    <button type="button" 
                            class="btn btn-outline-primary btn-sm" 
                            (click)="addTag()">
                      <i class="fas fa-plus me-1"></i>Add Tag
                    </button>
                  </div>
                </div>

                <!-- Benefits -->
                <div class="row mb-3">
                  <div class="col-12">
                    <label class="form-label fw-bold">Benefits</label>
                    <div formArrayName="benefits">
                      <div class="input-group mb-2" 
                           *ngFor="let benefit of benefitsArray.controls; let i = index">
                        <input type="text" 
                               class="form-control" 
                               [formControlName]="i"
                               placeholder="Enter benefit">
                        <button type="button" 
                                class="btn btn-outline-danger" 
                                (click)="removeBenefit(i)">
                          <i class="fas fa-times"></i>
                        </button>
                      </div>
                    </div>
                    <button type="button" 
                            class="btn btn-outline-success btn-sm" 
                            (click)="addBenefit()">
                      <i class="fas fa-plus me-1"></i>Add Benefit
                    </button>
                  </div>
                </div>

                <!-- Requirements -->
                <div class="row mb-3">
                  <div class="col-12">
                    <label class="form-label fw-bold">Requirements</label>
                    <div formArrayName="requirements">
                      <div class="input-group mb-2" 
                           *ngFor="let requirement of requirementsArray.controls; let i = index">
                        <input type="text" 
                               class="form-control" 
                               [formControlName]="i"
                               placeholder="Enter requirement">
                        <button type="button" 
                                class="btn btn-outline-danger" 
                                (click)="removeRequirement(i)">
                          <i class="fas fa-times"></i>
                        </button>
                      </div>
                    </div>
                    <button type="button" 
                            class="btn btn-outline-info btn-sm" 
                            (click)="addRequirement()">
                      <i class="fas fa-plus me-1"></i>Add Requirement
                    </button>
                  </div>
                </div>

                <!-- Media -->
                <div class="row mb-3">
                  <div class="col-12">
                    <h5 class="text-primary">
                      <i class="fas fa-video me-2"></i>Media Content
                    </h5>
                    <hr>
                  </div>
                </div>

                <!-- Video Upload Section -->
                <div class="row mb-3">
                  <div class="col-12">
                    <label class="form-label fw-bold">Intro Video</label>
                    <div class="video-upload-section">
                      <!-- Video Upload Component -->
                      <app-video-upload
                        purpose="CHALLENGE_CONTENT"
                        [initialVideoUrl]="challengeForm.get('introVideoUrl')?.value"
                        (videoUploaded)="onVideoUploaded($event)"
                        (videoRemoved)="onVideoRemoved()"
                        (videoUrlChanged)="onVideoUrlChanged($event)">
                      </app-video-upload>
                      
                      <!-- Alternative: Manual URL Input -->
                      <div class="mt-3">
                        <div class="form-check">
                          <input class="form-check-input" 
                                 type="checkbox" 
                                 [(ngModel)]="useManualVideoUrl"
                                 [ngModelOptions]="{standalone: true}"
                                 id="manualVideoUrl">
                          <label class="form-check-label" for="manualVideoUrl">
                            Or enter video URL manually
                          </label>
                        </div>
                      </div>
                      
                      <div class="mt-2" *ngIf="useManualVideoUrl">
                        <input type="url" 
                               class="form-control" 
                               formControlName="introVideoUrl"
                               placeholder="https://example.com/video.mp4">
                      </div>
                    </div>
                  </div>
                </div>

                <div class="row mb-3">
                  <div class="col-md-6">
                    <label class="form-label fw-bold">Background Music URL</label>
                    <input type="url" 
                           class="form-control" 
                           formControlName="backgroundMusicUrl"
                           placeholder="https://example.com/music.mp3">
                  </div>
                  <div class="col-md-6">
                    <label class="form-label fw-bold">Instructional Audio URL</label>
                    <input type="url" 
                           class="form-control" 
                           formControlName="instructionalAudioUrl"
                           placeholder="https://example.com/audio.mp3">
                  </div>
                </div>

                <!-- Daily Tasks -->
                <div class="row mb-3">
                  <div class="col-12">
                    <h5 class="text-primary">
                      <i class="fas fa-tasks me-2"></i>Daily Tasks
                    </h5>
                    <hr>
                  </div>
                </div>

                <div class="row mb-3">
                  <div class="col-12">
                    <div formArrayName="challengeTasks">
                      <div class="card mb-3 task-card" 
                           *ngFor="let task of challengeTasksArray.controls; let i = index"
                           [formGroupName]="i">
                        <div class="card-header bg-light d-flex justify-content-between align-items-center">
                          <h6 class="mb-0">
                            <i class="fas fa-check-circle me-2 text-success"></i>
                            Task {{i + 1}}
                          </h6>
                          <button type="button" 
                                  class="btn btn-outline-danger btn-sm" 
                                  (click)="removeChallengeTask(i)">
                            <i class="fas fa-trash"></i>
                          </button>
                        </div>
                        <div class="card-body">
                          <div class="row">
                            <div class="col-md-8">
                              <label class="form-label fw-bold">Task Name *</label>
                              <input type="text" 
                                     class="form-control" 
                                     formControlName="taskName"
                                     placeholder="e.g., Do 25 pushups">
                            </div>
                            <div class="col-md-4">
                              <label class="form-label fw-bold">Task Type</label>
                              <select class="form-select" formControlName="taskType">
                                <option value="HABIT">Habit</option>
                                <option value="EXERCISE">Exercise</option>
                                <option value="REFLECTION">Reflection</option>
                                <option value="MEASUREMENT">Measurement</option>
                                <option value="OTHER">Other</option>
                              </select>
                            </div>
                          </div>
                          
                          <div class="row mt-3">
                            <div class="col-12">
                              <label class="form-label fw-bold">Task Description</label>
                              <textarea class="form-control" 
                                        rows="2" 
                                        formControlName="taskDescription"
                                        placeholder="Describe what needs to be done"></textarea>
                            </div>
                          </div>
                          
                        </div>
                      </div>
                    </div>
                    
                    <button type="button" 
                            class="btn btn-outline-primary" 
                            (click)="addChallengeTask()">
                      <i class="fas fa-plus me-2"></i>Add Daily Task
                    </button>
                    
                    <div class="alert alert-info mt-3" *ngIf="challengeTasksArray.length === 0">
                      <i class="fas fa-info-circle me-2"></i>
                      Add daily tasks that users will complete during this challenge. You can add up to 20 tasks.
                    </div>
                  </div>
                </div>

                <!-- Session Management -->
                <div class="row mb-3">
                  <div class="col-12">
                    <h5 class="text-primary">
                      <i class="fas fa-calendar-day me-2"></i>Session Plan
                      <small class="text-muted">(Optional)</small>
                    </h5>
                    <p class="text-muted mb-3">
                      <i class="fas fa-info-circle me-1"></i>
                      Create a daily session plan with steps that guide users through each day of the challenge.
                      This helps users stay focused and follow a structured approach.
                    </p>
                    <hr>
                  </div>
                </div>

                <div class="row mb-3">
                  <div class="col-12">
                    <div class="session-management">
                      <div class="d-flex justify-content-between align-items-center mb-3">
                        <div>
                          <button type="button" 
                                  class="btn btn-success" 
                                  (click)="addChallengeSessionDay()">
                            <i class="fas fa-plus me-2"></i>Add Day
                          </button>
                          <span class="ms-3 text-muted" *ngIf="challengeSessionDays.length > 0">
                            {{challengeSessionDays.length}} day{{challengeSessionDays.length !== 1 ? 's' : ''}} planned
                          </span>
                        </div>
                      </div>
                      
                      <div class="session-days">
                        <div class="card mb-3 session-day-card" 
                             *ngFor="let day of challengeSessionDays; let dayIndex = index">
                          <div class="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                            <h6 class="mb-0">
                              <i class="fas fa-calendar-day me-2"></i>
                              Day {{day.dayNumber}}
                            </h6>
                            <button type="button" 
                                    class="btn btn-outline-light btn-sm" 
                                    (click)="removeChallengeSessionDay(dayIndex)">
                              <i class="fas fa-trash"></i>
                            </button>
                          </div>
                          <div class="card-body">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                              <h6 class="mb-0">Steps</h6>
                              <button type="button" 
                                      class="btn btn-outline-primary btn-sm" 
                                      (click)="addChallengeSessionStep(dayIndex)">
                                <i class="fas fa-plus me-1"></i>Add Step
                              </button>
                            </div>
                            
                            <div class="session-steps">
                              <div class="input-group mb-2" 
                                   *ngFor="let step of day.steps; let stepIndex = index">
                                <input type="text" 
                                       class="form-control" 
                                       [(ngModel)]="step.stepContent"
                                       [ngModelOptions]="{standalone: true}"
                                       placeholder="Enter step description"
                                       [name]="'step_' + dayIndex + '_' + stepIndex">
                                <button type="button" 
                                        class="btn btn-outline-danger" 
                                        (click)="removeChallengeSessionStep(dayIndex, stepIndex)">
                                  <i class="fas fa-times"></i>
                                </button>
                              </div>
                            </div>
                            
                            <div class="alert alert-info mt-3" *ngIf="day.steps.length === 0">
                              <i class="fas fa-info-circle me-2"></i>
                              Add steps that users will follow on day {{day.dayNumber}} of the challenge.
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div class="alert alert-info mt-3" *ngIf="challengeSessionDays.length === 0">
                        <i class="fas fa-info-circle me-2"></i>
                        Create session days with steps that guide users through each day of the challenge.
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Form Actions -->
                <div class="row mt-4">
                  <div class="col-12">
                    <div class="d-flex justify-content-end gap-2">
                      <button type="button" 
                              class="btn btn-secondary" 
                              (click)="goBack()">
                        <i class="fas fa-arrow-left me-2"></i>Cancel
                      </button>
                      <button type="submit" 
                              class="btn btn-primary" 
                              [disabled]="challengeForm.invalid || submitting">
                        <i class="fas fa-save me-2"></i>
                        <span *ngIf="!submitting">{{isEditMode ? 'Update' : 'Create'}} Challenge</span>
                        <span *ngIf="submitting">
                          <span class="loading-spinner me-2"></span>
                          {{isEditMode ? 'Updating...' : 'Creating...'}}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-label {
      color: #495057;
    }
    
    .card {
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .text-primary {
      color: #007bff !important;
    }
    
    .input-group .btn {
      z-index: 0;
    }
    
    hr {
      margin: 0.5rem 0 1rem 0;
    }
    
    .form-check-input:checked {
      background-color: #ffc107;
      border-color: #ffc107;
    }
    
    .task-card {
      transition: all 0.2s ease-in-out;
    }
    
    .task-card:hover {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    
    .btn-outline-primary:hover {
      transform: translateY(-1px);
    }
    
    .alert-info {
      border-left: 4px solid #17a2b8;
    }
  `]
})
export class ChallengeFormComponent implements OnInit {
  challengeForm!: FormGroup;
  isEditMode = false;
  challengeId: number | null = null;
  submitting = false;
  
  // Challenge session management
  challengeSessionDays: ChallengeSessionDay[] = [];
  
  // Video upload properties
  useManualVideoUrl: boolean = false;
  uploadedVideoData: VideoUploadResponse['data'] | null = null;

  constructor(
    private fb: FormBuilder,
    private challengeService: ChallengeService,
    private videoUploadService: VideoUploadService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.challengeId = Number(this.route.snapshot.paramMap.get('id'));
    this.isEditMode = !!this.challengeId;

    if (this.isEditMode) {
      this.loadChallenge();
    }
  }

  initializeForm(): void {
    this.challengeForm = this.fb.group({
      title: ['', [Validators.required]],
      description: ['', [Validators.required]],
      detailedDescription: [''],
      category: ['', [Validators.required]],
      difficultyLevel: ['', [Validators.required]],
      durationDays: [21, [Validators.min(1), Validators.max(365)]],
      minDurationMinutes: [5, [Validators.min(1)]],
      maxDurationMinutes: [30, [Validators.min(1)]],
      pointsPerCompletion: [10, [Validators.min(0)]],
      bonusPoints: [0, [Validators.min(0)]],
      thumbnailUrl: [''],
      isPremium: [false],
      tags: this.fb.array([]),
      benefits: this.fb.array([]),
      requirements: this.fb.array([]),
      challengeTasks: this.fb.array([]),
      introVideoUrl: [''],
      backgroundMusicUrl: [''],
      instructionalAudioUrl: ['']
    });
  }

  get tagsArray(): FormArray {
    return this.challengeForm.get('tags') as FormArray;
  }

  get benefitsArray(): FormArray {
    return this.challengeForm.get('benefits') as FormArray;
  }

  get requirementsArray(): FormArray {
    return this.challengeForm.get('requirements') as FormArray;
  }

  get challengeTasksArray(): FormArray {
    return this.challengeForm.get('challengeTasks') as FormArray;
  }

  addTag(): void {
    this.tagsArray.push(this.fb.control(''));
  }

  removeTag(index: number): void {
    this.tagsArray.removeAt(index);
  }

  addBenefit(): void {
    this.benefitsArray.push(this.fb.control(''));
  }

  removeBenefit(index: number): void {
    this.benefitsArray.removeAt(index);
  }

  addRequirement(): void {
    this.requirementsArray.push(this.fb.control(''));
  }

  removeRequirement(index: number): void {
    this.requirementsArray.removeAt(index);
  }

  addChallengeTask(): void {
    if (this.challengeTasksArray.length < 20) {
      const taskForm = this.fb.group({
        taskName: ['', [Validators.required]],
        taskDescription: [''],
        taskType: ['HABIT']
      });
      this.challengeTasksArray.push(taskForm);
    } else {
      alert('Maximum 20 challenge tasks allowed per challenge.');
    }
  }

  removeChallengeTask(index: number): void {
    this.challengeTasksArray.removeAt(index);
  }

  // Challenge session management methods
  addChallengeSessionDay(): void {
    const nextDayNumber = this.challengeSessionDays.length + 1;
    const newDay: ChallengeSessionDay = {
      dayNumber: nextDayNumber,
      steps: []
    };
    this.challengeSessionDays.push(newDay);
    console.log('✅ Added new challenge session day:', nextDayNumber);
  }


  removeChallengeSessionDay(dayIndex: number): void {
    this.challengeSessionDays.splice(dayIndex, 1);
    // Renumber the remaining days
    this.challengeSessionDays.forEach((day, index) => {
      day.dayNumber = index + 1;
    });
  }

  addChallengeSessionStep(dayIndex: number): void {
    const newStep = {
      stepContent: '',
      stepOrder: this.challengeSessionDays[dayIndex].steps.length + 1
    };
    this.challengeSessionDays[dayIndex].steps.push(newStep);
    console.log('✅ Added new step to challenge session day', dayIndex + 1);
  }

  removeChallengeSessionStep(dayIndex: number, stepIndex: number): void {
    this.challengeSessionDays[dayIndex].steps.splice(stepIndex, 1);
    // Renumber the remaining steps
    this.challengeSessionDays[dayIndex].steps.forEach((step, index) => {
      step.stepOrder = index + 1;
    });
  }

  loadChallenge(): void {
    if (this.challengeId) {
      this.challengeService.getChallengeDetails(this.challengeId).subscribe({
        next: (response) => {
          if (response.status === 'success' && response.data) {
            this.populateForm(response.data);
          } else {
            console.error('Failed to load challenge:', response.message || 'Unknown error');
            alert('Failed to load challenge details.');
            this.goBack();
          }
        },
        error: (error) => {
          console.error('Error loading challenge:', error);
          alert('Failed to load challenge details.');
          this.goBack();
        }
      });
    }
  }

  populateForm(challenge: Challenge): void {
    // Helper function to extract enum string value from object or return as-is
    const extractEnumValue = (value: any): string => {
      if (typeof value === 'object' && value !== null) {
        return value.name || value.value || String(value);
      }
      return String(value || '');
    };

    const categoryValue = extractEnumValue(challenge.category);
    const difficultyValue = extractEnumValue(challenge.difficultyLevel);

    this.challengeForm.patchValue({
      title: challenge.title,
      description: challenge.description,
      detailedDescription: challenge.detailedDescription,
      category: categoryValue,
      difficultyLevel: difficultyValue,
      durationDays: challenge.durationDays,
      minDurationMinutes: challenge.minDurationMinutes,
      maxDurationMinutes: challenge.maxDurationMinutes,
      pointsPerCompletion: challenge.pointsPerCompletion,
      bonusPoints: challenge.bonusPoints,
      thumbnailUrl: challenge.thumbnailUrl,
      isPremium: challenge.isPremium,
      introVideoUrl: challenge.media?.introVideo?.url,
      backgroundMusicUrl: challenge.media?.backgroundMusic?.url,
      instructionalAudioUrl: challenge.media?.instructionalAudio?.url
    });

    // Populate arrays
    if (challenge.tags) {
      challenge.tags.forEach(tag => this.tagsArray.push(this.fb.control(tag)));
    }
    if (challenge.benefits) {
      challenge.benefits.forEach(benefit => this.benefitsArray.push(this.fb.control(benefit)));
    }
    if (challenge.requirements) {
      challenge.requirements.forEach(requirement => this.requirementsArray.push(this.fb.control(requirement)));
    }
    if (challenge.challengeTasks) {
      challenge.challengeTasks.forEach(task => {
        const taskTypeValue = extractEnumValue(task.taskType) || 'HABIT';

        const taskForm = this.fb.group({
          taskName: [task.taskName, [Validators.required]],
          taskDescription: [task.taskDescription || ''],
          taskType: [taskTypeValue]
        });
        this.challengeTasksArray.push(taskForm);
      });
    }

    // Populate session data
    if (challenge.challengeSessions && challenge.challengeSessions.days) {
      this.challengeSessionDays = challenge.challengeSessions.days.map(day => ({
        dayNumber: day.dayNumber,
        steps: day.steps ? day.steps.map(step => ({
          stepContent: step.stepContent,
          stepOrder: step.stepOrder
        })) : []
      }));
    } else {
      this.challengeSessionDays = [];
    }
  }

  onSubmit(): void {
    if (this.challengeForm.valid) {
      this.submitting = true;
      
      const formValue = this.challengeForm.value;
      
      // Prepare challenge session data with detailed logging
      console.log('🔵 Raw challengeSessionDays before processing:', this.challengeSessionDays);
      console.log('🔵 Total challenge session days:', this.challengeSessionDays.length);
      
      // Log each day and its steps in detail
      this.challengeSessionDays.forEach((day, index) => {
        console.log(`🔵 Day ${day.dayNumber} (index ${index}):`);
        console.log(`🔵   - Total steps: ${day.steps.length}`);
        day.steps.forEach((step, stepIndex) => {
          console.log(`🔵   - Step ${stepIndex + 1}: "${step.stepContent}" (length: ${step.stepContent?.length || 0})`);
          console.log(`🔵   - Step trimmed: "${step.stepContent?.trim()}" (has content: ${!!(step.stepContent && step.stepContent.trim())})`);
        });
      });
      
      const challengeSessionData: CreateChallengeSessionRequest | undefined = this.challengeSessionDays.length > 0 ? {
        days: this.challengeSessionDays
          .filter(day => {
            const hasValidSteps = day.steps.some(step => step.stepContent && step.stepContent.trim());
            console.log(`🔵 Day ${day.dayNumber} has valid steps:`, hasValidSteps);
            return hasValidSteps;
          })
          .map(day => {
            const processedSteps = day.steps
              .filter(step => {
                const isValid = step.stepContent && step.stepContent.trim();
                console.log(`🔵   Step "${step.stepContent}" is valid:`, isValid);
                return isValid;
              })
              .map(step => step.stepContent.trim());
            console.log(`🔵 Day ${day.dayNumber} processed steps:`, processedSteps);
            return {
              dayNumber: day.dayNumber,
              steps: processedSteps
            };
          })
      } : undefined;
      
      console.log('🔵 Final challengeSessionData:', challengeSessionData);
      
      // Only include challenge session if it has valid days with steps, otherwise undefined
      const finalChallengeSessionData = (challengeSessionData && challengeSessionData.days && challengeSessionData.days.length > 0) ? challengeSessionData : undefined;
      console.log('🔵 Final challenge session data to send:', finalChallengeSessionData);
      console.log('🔵 Will challenge session be included in payload?', finalChallengeSessionData !== undefined);
      
      const challenge: CreateChallengeWithSessionRequest = {
        ...formValue,
        tags: formValue.tags.filter((tag: string) => tag.trim()),
        benefits: formValue.benefits.filter((benefit: string) => benefit.trim()),
        requirements: formValue.requirements.filter((requirement: string) => requirement.trim()),
        challengeTasks: formValue.challengeTasks.filter((task: any) => task.taskName && task.taskName.trim()),
        media: {
          introVideo: formValue.introVideoUrl ? { url: formValue.introVideoUrl } : undefined,
          backgroundMusic: formValue.backgroundMusicUrl ? { url: formValue.backgroundMusicUrl } : undefined,
          instructionalAudio: formValue.instructionalAudioUrl ? { url: formValue.instructionalAudioUrl } : undefined
        },
        // Also set flat fields for backend compatibility
        introVideoUrl: formValue.introVideoUrl,
        backgroundMusicUrl: formValue.backgroundMusicUrl,
        instructionalAudioUrl: formValue.instructionalAudioUrl
      };

      // Add challenge session only if it has data
      if (finalChallengeSessionData) {
        challenge.challengeSessions = finalChallengeSessionData;
      }

      console.log('🔵 Final challenge object:', challenge);
      console.log('🔵 Category type:', typeof challenge.category, 'Value:', challenge.category);
      console.log('🔵 DifficultyLevel type:', typeof challenge.difficultyLevel, 'Value:', challenge.difficultyLevel);

      const operation = this.isEditMode
        ? this.challengeService.updateChallenge(this.challengeId!, challenge)
        : this.challengeService.createChallenge(challenge);

      operation.subscribe({
        next: (response) => {
          if (response.status === 'success') {
            const message = response.message || (this.isEditMode ? 'Challenge updated successfully!' : 'Challenge created successfully!');
            alert(message);
            this.router.navigate(['/challenges']);
          } else {
            const errorMessage = response.message || (this.isEditMode ? 'Failed to update challenge.' : 'Failed to create challenge.');
            alert(errorMessage);
            this.submitting = false;
          }
        },
        error: (error) => {
          console.error('Error saving challenge:', error);
          const message = this.isEditMode ? 'Failed to update challenge.' : 'Failed to create challenge.';
          alert(message);
          this.submitting = false;
        }
      });
    } else {
      // Mark all fields as touched to show validation errors
      this.markFormGroupTouched(this.challengeForm);
    }
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(field => {
      const control = formGroup.get(field);
      control?.markAsTouched({ onlySelf: true });
      
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      } else if (control instanceof FormArray) {
        control.controls.forEach(arrayControl => {
          if (arrayControl instanceof FormGroup) {
            this.markFormGroupTouched(arrayControl);
          } else {
            arrayControl.markAsTouched({ onlySelf: true });
          }
        });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/challenges']);
  }

  // Video upload event handlers
  onVideoUploaded(response: VideoUploadResponse): void {
    this.uploadedVideoData = response.data;
    
    // Update form with video data
    this.challengeForm.patchValue({
      introVideoUrl: response.data.urls.original,
      introVideoThumbnailUrl: response.data.urls.thumbnail,
      introVideoDuration: response.data.metadata?.duration,
      introVideoFileSize: response.data.fileSize
    });
    
    console.log('✅ Video uploaded successfully:', response.data);
  }

  onVideoRemoved(): void {
    this.uploadedVideoData = null;
    
    // Clear video data from form
    this.challengeForm.patchValue({
      introVideoUrl: '',
      introVideoThumbnailUrl: '',
      introVideoDuration: undefined,
      introVideoFileSize: undefined
    });
    
    console.log('✅ Video removed');
  }

  onVideoUrlChanged(url: string): void {
    this.challengeForm.patchValue({
      introVideoUrl: url
    });
  }

}

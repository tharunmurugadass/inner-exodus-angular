import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VideoUploadService, VideoUploadProgress, VideoUploadResponse } from '../../services/video-upload.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-video-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="video-upload-container">
      <!-- Upload Area -->
      <div class="upload-area" 
           [class.dragover]="isDragOver"
           [class.uploading]="isUploading"
           (dragover)="onDragOver($event)"
           (dragleave)="onDragLeave($event)"
           (drop)="onDrop($event)"
           (click)="fileInput.click()">
        
        <input #fileInput 
               type="file" 
               accept="video/*" 
               (change)="onFileSelected($event)"
               style="display: none;">
        
        <div class="upload-content" *ngIf="!selectedFile && !isUploading">
          <i class="fas fa-cloud-upload-alt upload-icon"></i>
          <h5>Upload Video</h5>
          <p>Drag and drop your video file here, or click to browse</p>
          <div class="supported-formats">
            <small class="text-muted">
              Supported formats: MP4, MOV, AVI, WebM, MKV, FLV
            </small>
          </div>
        </div>
        
        <!-- File Selected -->
        <div class="file-selected" *ngIf="selectedFile && !isUploading">
          <div class="file-info">
            <i class="fas fa-video text-primary"></i>
            <div class="file-details">
              <h6>{{ selectedFile.name }}</h6>
              <p class="text-muted">{{ formatFileSize(selectedFile.size) }}</p>
            </div>
          </div>
          <button type="button" class="btn btn-outline-danger btn-sm" (click)="removeFile()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <!-- Upload Progress -->
        <div class="upload-progress" *ngIf="isUploading">
          <div class="progress-info">
            <i class="fas fa-upload text-primary"></i>
            <div class="progress-details">
              <h6>Uploading...</h6>
              <p>{{ uploadProgress?.fileName }}</p>
            </div>
          </div>
          <div class="progress">
            <div class="progress-bar" 
                 [style.width.%]="uploadProgress?.progress || 0"
                 [class.bg-success]="uploadProgress?.status === 'completed'"
                 [class.bg-danger]="uploadProgress?.status === 'error'">
            </div>
          </div>
          <div class="progress-text">
            <span *ngIf="uploadProgress?.status === 'uploading'">
              {{ uploadProgress?.progress || 0 }}%
            </span>
            <span *ngIf="uploadProgress?.status === 'processing'" class="text-warning">
              <i class="fas fa-cog fa-spin me-1"></i>Processing...
            </span>
            <span *ngIf="uploadProgress?.status === 'completed'" class="text-success">
              <i class="fas fa-check me-1"></i>Upload Complete
            </span>
            <span *ngIf="uploadProgress?.status === 'error'" class="text-danger">
              <i class="fas fa-exclamation-triangle me-1"></i>Upload Failed
            </span>
          </div>
        </div>
      </div>
      
      <!-- Upload Options -->
      <div class="upload-options" *ngIf="selectedFile && !isUploading">
        <div class="row">
          <div class="col-md-6">
            <label class="form-label">Description (Optional)</label>
            <textarea class="form-control" 
                      rows="2" 
                      [(ngModel)]="uploadDescription"
                      placeholder="Describe your video..."></textarea>
          </div>
          <div class="col-md-6">
            <label class="form-label">Tags (Optional)</label>
            <input type="text" 
                   class="form-control" 
                   [(ngModel)]="uploadTags"
                   placeholder="Enter tags separated by commas">
          </div>
        </div>
        
        <div class="row mt-3">
          <div class="col-12">
            <div class="form-check">
              <input class="form-check-input" 
                     type="checkbox" 
                     [(ngModel)]="isPublic"
                     id="publicCheck">
              <label class="form-check-label" for="publicCheck">
                Make video public (visible to all users)
              </label>
            </div>
          </div>
        </div>
        
        <div class="upload-actions mt-3">
          <button type="button" 
                  class="btn btn-primary" 
                  (click)="startUpload()"
                  [disabled]="!selectedFile">
            <i class="fas fa-upload me-2"></i>Upload Video
          </button>
          <button type="button" 
                  class="btn btn-secondary ms-2" 
                  (click)="removeFile()">
            <i class="fas fa-times me-2"></i>Cancel
          </button>
        </div>
      </div>
      
      <!-- Uploaded Video Preview -->
      <div class="uploaded-video" *ngIf="uploadedVideo">
        <div class="video-preview">
          <div class="video-thumbnail" *ngIf="uploadedVideo.urls?.thumbnail">
            <img [src]="uploadedVideo.urls.thumbnail" 
                 [alt]="uploadedVideo.originalFilename"
                 class="img-fluid">
            <div class="play-overlay">
              <i class="fas fa-play"></i>
            </div>
          </div>
          <div class="video-info">
            <h6>{{ uploadedVideo.originalFilename }}</h6>
            <p class="text-muted">
              {{ formatFileSize(uploadedVideo.fileSize) }}
              <span *ngIf="uploadedVideo.metadata?.duration">
                • {{ formatDuration(uploadedVideo.metadata!.duration!) }}
              </span>
            </p>
            <div class="video-actions">
              <button type="button" 
                      class="btn btn-outline-primary btn-sm" 
                      (click)="previewVideo()">
                <i class="fas fa-play me-1"></i>Preview
              </button>
              <button type="button" 
                      class="btn btn-outline-secondary btn-sm ms-2" 
                      (click)="removeUploadedVideo()">
                <i class="fas fa-trash me-1"></i>Remove
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Error Message -->
      <div class="alert alert-danger mt-3" *ngIf="errorMessage">
        <i class="fas fa-exclamation-triangle me-2"></i>
        {{ errorMessage }}
        <button type="button" 
                class="btn-close" 
                (click)="errorMessage = ''">
        </button>
      </div>
    </div>
  `,
  styles: [`
    .video-upload-container {
      width: 100%;
    }
    
    .upload-area {
      border: 2px dashed #dee2e6;
      border-radius: 8px;
      padding: 2rem;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      background: #f8f9fa;
      min-height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .upload-area:hover {
      border-color: #007bff;
      background: #e3f2fd;
    }
    
    .upload-area.dragover {
      border-color: #007bff;
      background: #e3f2fd;
      transform: scale(1.02);
    }
    
    .upload-area.uploading {
      border-color: #28a745;
      background: #d4edda;
    }
    
    .upload-content {
      color: #6c757d;
    }
    
    .upload-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
      color: #007bff;
    }
    
    .upload-content h5 {
      margin-bottom: 0.5rem;
      color: #495057;
    }
    
    .supported-formats {
      margin-top: 1rem;
    }
    
    .file-selected {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 1rem;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .file-info {
      display: flex;
      align-items: center;
    }
    
    .file-info i {
      font-size: 2rem;
      margin-right: 1rem;
    }
    
    .file-details h6 {
      margin-bottom: 0.25rem;
      color: #495057;
    }
    
    .upload-progress {
      width: 100%;
      padding: 1rem;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .progress-info {
      display: flex;
      align-items: center;
      margin-bottom: 1rem;
    }
    
    .progress-info i {
      font-size: 1.5rem;
      margin-right: 1rem;
    }
    
    .progress-details h6 {
      margin-bottom: 0.25rem;
      color: #495057;
    }
    
    .progress {
      height: 8px;
      background: #e9ecef;
      border-radius: 4px;
      overflow: hidden;
      margin-bottom: 0.5rem;
    }
    
    .progress-bar {
      height: 100%;
      background: #007bff;
      transition: width 0.3s ease;
    }
    
    .progress-text {
      font-size: 0.9rem;
      font-weight: 500;
    }
    
    .upload-options {
      margin-top: 1rem;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 8px;
    }
    
    .upload-actions {
      display: flex;
      gap: 0.5rem;
    }
    
    .uploaded-video {
      margin-top: 1rem;
    }
    
    .video-preview {
      display: flex;
      align-items: center;
      padding: 1rem;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .video-thumbnail {
      position: relative;
      width: 120px;
      height: 80px;
      margin-right: 1rem;
      border-radius: 4px;
      overflow: hidden;
    }
    
    .video-thumbnail img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .play-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1.5rem;
    }
    
    .video-info {
      flex: 1;
    }
    
    .video-info h6 {
      margin-bottom: 0.25rem;
      color: #495057;
    }
    
    .video-actions {
      margin-top: 0.5rem;
    }
    
    @media (max-width: 768px) {
      .upload-area {
        padding: 1rem;
        min-height: 150px;
      }
      
      .upload-icon {
        font-size: 2rem;
      }
      
      .file-selected,
      .upload-progress {
        padding: 0.75rem;
      }
      
      .video-preview {
        flex-direction: column;
        text-align: center;
      }
      
      .video-thumbnail {
        margin-right: 0;
        margin-bottom: 1rem;
      }
    }
  `]
})
export class VideoUploadComponent implements OnInit, OnDestroy {
  @Input() purpose: 'CHALLENGE_CONTENT' | 'USER_CONTENT' = 'CHALLENGE_CONTENT';
  @Input() initialVideoUrl?: string;
  @Input() disabled: boolean = false;
  
  @Output() videoUploaded = new EventEmitter<VideoUploadResponse>();
  @Output() videoRemoved = new EventEmitter<void>();
  @Output() videoUrlChanged = new EventEmitter<string>();
  
  // File selection
  selectedFile: File | null = null;
  isDragOver: boolean = false;
  
  // Upload state
  isUploading: boolean = false;
  uploadProgress: VideoUploadProgress | null = null;
  uploadedVideo: VideoUploadResponse['data'] | null = null;
  
  // Upload options
  uploadDescription: string = '';
  uploadTags: string = '';
  isPublic: boolean = false;
  
  // Error handling
  errorMessage: string = '';
  
  private destroy$ = new Subject<void>();
  
  constructor(private videoUploadService: VideoUploadService) {}
  
  ngOnInit(): void {
    // Subscribe to upload progress
    this.videoUploadService.uploadProgress$
      .pipe(takeUntil(this.destroy$))
      .subscribe(progressList => {
        if (progressList.length > 0) {
          this.uploadProgress = progressList[progressList.length - 1];
          this.isUploading = this.uploadProgress.status === 'uploading' || 
                           this.uploadProgress.status === 'processing';
        }
      });
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }
  
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }
  
  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }
  
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }
  
  private handleFile(file: File): void {
    if (this.disabled) return;
    
    // Validate file type
    if (!this.videoUploadService.isValidVideoFile(file)) {
      this.errorMessage = 'Please select a valid video file (MP4, MOV, AVI, WebM, MKV, FLV)';
      return;
    }
    
    // Validate file size (500MB limit)
    const maxSize = 500 * 1024 * 1024; // 500MB
    if (file.size > maxSize) {
      this.errorMessage = 'File size must be less than 500MB';
      return;
    }
    
    this.selectedFile = file;
    this.errorMessage = '';
  }
  
  removeFile(): void {
    this.selectedFile = null;
    this.uploadDescription = '';
    this.uploadTags = '';
    this.isPublic = false;
    this.errorMessage = '';
    this.isUploading = false;
    this.uploadProgress = null;
  }
  
  startUpload(): void {
    if (!this.selectedFile) return;
    
    this.isUploading = true;
    this.errorMessage = '';
    
    const tags = this.uploadTags 
      ? this.uploadTags.split(',').map(tag => tag.trim()).filter(tag => tag)
      : [];
    
    this.videoUploadService.uploadVideo(
      this.selectedFile,
      this.purpose,
      this.uploadDescription || undefined,
      tags.length > 0 ? tags : undefined,
      this.isPublic
    ).pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (response) => {
        this.uploadedVideo = response.data;
        this.isUploading = false;
        this.videoUploaded.emit(response);
        this.videoUrlChanged.emit(response.data.urls.original);
        
        // Clear the selected file
        this.selectedFile = null;
        this.uploadDescription = '';
        this.uploadTags = '';
      },
      error: (error) => {
        this.isUploading = false;
        this.errorMessage = error.message || 'Upload failed. Please try again.';
      }
    });
  }
  
  removeUploadedVideo(): void {
    this.uploadedVideo = null;
    this.videoRemoved.emit();
    this.videoUrlChanged.emit('');
  }
  
  previewVideo(): void {
    if (this.uploadedVideo?.urls.original) {
      window.open(this.uploadedVideo.urls.original, '_blank');
    }
  }
  
  formatFileSize(bytes: number): string {
    return this.videoUploadService.formatFileSize(bytes);
  }
  
  formatDuration(seconds: number): string {
    return this.videoUploadService.formatDuration(seconds);
  }
}

import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { HttpClient, HttpEvent, HttpEventType, HttpRequest } from '@angular/common/http';
import { ApiService } from './api.service';

export interface VideoUploadProgress {
  fileId: number | null;
  fileName: string;
  progress: number;
  status: 'uploading' | 'processing' | 'completed' | 'error';
  error?: string;
  uploadedUrl?: string;
  thumbnailUrl?: string;
  duration?: number;
  fileSize?: number;
}

export interface VideoUploadResponse {
  success: boolean;
  data: {
    fileId: number;
    originalFilename: string;
    storedFilename: string;
    fileType: string;
    mimeType: string;
    fileSize: number;
    fileSizeFormatted: string;
    isProcessed: boolean;
    processingStatus: string;
    uploadedBy: number;
    purpose: string;
    category: string;
    description?: string;
    tags: string[];
    isPublic: boolean;
    downloadCount: number;
    urls: {
      original: string;
      preview?: string;
      thumbnail?: string;
      streaming?: {
        hls?: string;
        dash?: string;
      };
    };
    metadata?: {
      duration?: number;
      durationFormatted?: string;
      resolution?: string;
      bitrate?: string;
      codec?: string;
      frameRate?: string;
      aspectRatio?: string;
      hasSubtitles?: boolean;
      language?: string;
    };
    security: {
      accessLevel: string;
      allowedUsers: number[];
      expiresAt?: string;
      downloadLimit?: number;
      watermark?: boolean;
    };
    createdAt: string;
    updatedAt: string;
  };
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class VideoUploadService {
  private uploadProgressSubject = new BehaviorSubject<VideoUploadProgress[]>([]);
  public uploadProgress$ = this.uploadProgressSubject.asObservable();

  constructor(
    private http: HttpClient,
    private apiService: ApiService
  ) {}

  /**
   * Upload video file to S3 via backend
   */
  uploadVideo(
    file: File,
    purpose: 'CHALLENGE_CONTENT' | 'USER_CONTENT' = 'CHALLENGE_CONTENT',
    description?: string,
    tags?: string[],
    isPublic: boolean = false
  ): Observable<VideoUploadResponse> {
    
    // Create form data
    const formData = new FormData();
    formData.append('file', file);
    formData.append('purpose', purpose);
    formData.append('category', 'VIDEO');
    formData.append('isPublic', isPublic.toString());
    
    if (description) {
      formData.append('description', description);
    }
    
    if (tags && tags.length > 0) {
      tags.forEach(tag => formData.append('tags', tag));
    }

    // Initialize upload progress
    const uploadProgress: VideoUploadProgress = {
      fileId: null,
      fileName: file.name,
      progress: 0,
      status: 'uploading'
    };
    
    this.addUploadProgress(uploadProgress);

    // Create HTTP request with progress tracking
    const req = new HttpRequest('POST', `${this.apiService.getBaseUrl()}/files/upload`, formData, {
      reportProgress: true
    });

    return new Observable(observer => {
      this.http.request(req).subscribe({
        next: (event: HttpEvent<any>) => {
          if (event.type === HttpEventType.UploadProgress) {
            const progress = Math.round(100 * event.loaded / (event.total || 1));
            this.updateUploadProgress(file.name, { progress });
          } else if (event.type === HttpEventType.Response) {
            const response = event.body as VideoUploadResponse;
            if (response.success) {
              this.updateUploadProgress(file.name, {
                fileId: response.data.fileId,
                progress: 100,
                status: 'completed',
                uploadedUrl: response.data.urls.original,
                thumbnailUrl: response.data.urls.thumbnail,
                duration: response.data.metadata?.duration,
                fileSize: response.data.fileSize
              });
              observer.next(response);
              observer.complete();
            } else {
              this.updateUploadProgress(file.name, {
                status: 'error',
                error: response.message || 'Upload failed'
              });
              observer.error(new Error(response.message || 'Upload failed'));
            }
          }
        },
        error: (error) => {
          this.updateUploadProgress(file.name, {
            status: 'error',
            error: error.message || 'Upload failed'
          });
          observer.error(error);
        }
      });
    });
  }


  /**
   * Check if file is a valid video
   */
  isValidVideoFile(file: File): boolean {
    const validTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/webm', 'video/mkv', 'video/flv'];
    return validTypes.includes(file.type);
  }

  /**
   * Get file size in human readable format
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Get video duration in human readable format
   */
  formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }
  }

  /**
   * Add upload progress tracking
   */
  private addUploadProgress(progress: VideoUploadProgress): void {
    const current = this.uploadProgressSubject.value;
    this.uploadProgressSubject.next([...current, progress]);
  }

  /**
   * Update upload progress
   */
  private updateUploadProgress(fileName: string, updates: Partial<VideoUploadProgress>): void {
    const current = this.uploadProgressSubject.value;
    const updated = current.map(progress => 
      progress.fileName === fileName 
        ? { ...progress, ...updates }
        : progress
    );
    this.uploadProgressSubject.next(updated);
  }

  /**
   * Remove upload progress
   */
  removeUploadProgress(fileName: string): void {
    const current = this.uploadProgressSubject.value;
    const updated = current.filter(progress => progress.fileName !== fileName);
    this.uploadProgressSubject.next(updated);
  }

  /**
   * Clear all upload progress
   */
  clearAllUploadProgress(): void {
    this.uploadProgressSubject.next([]);
  }

  /**
   * Get current upload progress for a file
   */
  getUploadProgress(fileName: string): VideoUploadProgress | undefined {
    return this.uploadProgressSubject.value.find(progress => progress.fileName === fileName);
  }
}

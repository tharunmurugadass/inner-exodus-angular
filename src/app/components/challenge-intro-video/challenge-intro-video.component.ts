import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VideoStreamingService } from '../../services/video-streaming.service';
import { Subject, takeUntil } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-challenge-intro-video',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="intro-video-container" *ngIf="challengeId">
      <div class="video-wrapper" #videoWrapper>
        <video 
          #videoElement
          class="intro-video"
          [class.loading]="isLoading"
          [class.error]="hasError"
          [src]="videoUrl"
          (click)="togglePlayPause()"
          (dblclick)="toggleFullscreen()"
          (loadstart)="onLoadStart()"
          (loadeddata)="onLoadedData()"
          (canplay)="onCanPlay()"
          (play)="onPlay()"
          (pause)="onPause()"
          (timeupdate)="onTimeUpdate()"
          (ended)="onEnded()"
          (error)="onError($event)"
          (volumechange)="onVolumeChange()"
          preload="metadata"
          controls>
          Your browser does not support the video tag.
        </video>
        
        <!-- Loading Overlay -->
        <div class="loading-overlay" *ngIf="isLoading">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
        
        <!-- Error Overlay -->
        <div class="error-overlay" *ngIf="hasError">
          <div class="error-content">
            <i class="fas fa-exclamation-triangle text-warning mb-3"></i>
            <h5>Video Error</h5>
            <p>{{ errorMessage }}</p>
            <button class="btn btn-primary" (click)="retryLoad()">
              <i class="fas fa-redo me-2"></i>Retry
            </button>
          </div>
        </div>
        
        <!-- Custom Play Button Overlay -->
        <div class="play-overlay" *ngIf="!isPlaying && !isLoading && !hasError && videoMetadata" (click)="play()">
          <button class="btn btn-play">
            <i class="fas fa-play"></i>
          </button>
          <p class="play-text">Click to play intro video</p>
        </div>
      </div>
      
      <!-- Video Info -->
      <div class="video-info" *ngIf="videoMetadata && !isLoading && !hasError">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <h6 class="mb-1">
              <i class="fas fa-video me-2"></i>Introduction Video
            </h6>
            <small class="text-muted" *ngIf="videoMetadata.duration">
              Duration: {{ formatTime(videoMetadata.duration) }}
            </small>
          </div>
          <div class="video-controls">
            <button class="btn btn-sm btn-outline-secondary me-2" (click)="toggleMute()">
              <i class="fas" [class.fa-volume-up]="!isMuted" [class.fa-volume-mute]="isMuted"></i>
            </button>
            <button class="btn btn-sm btn-outline-secondary" (click)="toggleFullscreen()">
              <i class="fas fa-expand"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- No Video Message -->
    <div class="no-video-message" *ngIf="challengeId && hasError && !isLoading">
      <div class="text-center py-4">
        <i class="fas fa-video-slash text-muted mb-3" style="font-size: 2rem;"></i>
        <p class="text-muted mb-0">{{ errorMessage || 'No introduction video available for this challenge.' }}</p>
      </div>
    </div>
  `,
  styles: [`
    .intro-video-container {
      margin-bottom: 2rem;
    }
    
    .video-wrapper {
      position: relative;
      width: 100%;
      height: 0;
      padding-bottom: 56.25%; /* 16:9 aspect ratio */
      background: #000;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    .intro-video {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      cursor: pointer;
    }
    
    .intro-video.loading {
      opacity: 0.7;
    }
    
    .intro-video.error {
      opacity: 0.5;
    }
    
    .loading-overlay,
    .error-overlay,
    .play-overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      z-index: 10;
    }
    
    .loading-overlay {
      background: rgba(0, 0, 0, 0.5);
    }
    
    .error-content {
      text-align: center;
      padding: 2rem;
    }
    
    .error-content i {
      font-size: 3rem;
    }
    
    .play-overlay {
      flex-direction: column;
      background: rgba(0, 0, 0, 0.6);
      cursor: pointer;
      transition: background 0.3s ease;
    }
    
    .play-overlay:hover {
      background: rgba(0, 0, 0, 0.7);
    }
    
    .btn-play {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.9);
      border: none;
      font-size: 2rem;
      color: #000;
      transition: all 0.3s ease;
      margin-bottom: 1rem;
    }
    
    .btn-play:hover {
      background: white;
      transform: scale(1.1);
    }
    
    .play-text {
      font-size: 1.1rem;
      margin: 0;
    }
    
    .video-info {
      margin-top: 1rem;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #e9ecef;
    }
    
    .video-controls {
      display: flex;
      gap: 0.5rem;
    }
    
    .no-video-message {
      margin-bottom: 2rem;
      padding: 2rem;
      background: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #e9ecef;
    }
    
    @media (max-width: 768px) {
      .btn-play {
        width: 60px;
        height: 60px;
        font-size: 1.5rem;
      }
      
      .play-text {
        font-size: 1rem;
      }
      
      .video-info {
        padding: 0.75rem;
      }
    }
  `]
})
export class ChallengeIntroVideoComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() challengeId!: number;
  @Input() introVideoUrl?: string;
  @Input() introVideoDuration?: number;
  
  videoUrl: string = '';
  
  @ViewChild('videoElement') videoElementRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('videoWrapper') videoWrapperRef!: ElementRef<HTMLDivElement>;
  
  // Video state
  isLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';
  hasIntroVideo: boolean = false;
  
  // Player state
  isPlaying: boolean = false;
  currentTime: number = 0;
  duration: number = 0;
  volume: number = 1;
  isMuted: boolean = false;
  
  // Video metadata
  videoMetadata: any = null;
  
  private destroy$ = new Subject<void>();
  
  constructor(
    private videoStreamingService: VideoStreamingService,
    private http: HttpClient
  ) {}
  
  ngOnInit(): void {
    // Show video section if we have a challengeId (we'll get the video via streaming API)
    this.hasIntroVideo = !!(this.challengeId);
    
    if (this.hasIntroVideo && this.challengeId) {
      this.loadVideo();
    }
  }
  
  ngAfterViewInit(): void {
    if (this.hasIntroVideo) {
      const video = this.videoElementRef.nativeElement;
      video.volume = 0.8; // Default volume
    }
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    
    // Clean up object URLs
    if (this.videoElementRef?.nativeElement?.src) {
      URL.revokeObjectURL(this.videoElementRef.nativeElement.src);
    }
  }
  
  private loadVideo(): void {
    if (!this.challengeId) return;
    
    console.log('🎥 Starting video load for challenge:', this.challengeId);
    this.isLoading = true;
    this.hasError = false;
    
    // First check if challenge has video data
    this.checkChallengeVideoData();
  }
  
  private checkChallengeVideoData(): void {
    const token = localStorage.getItem('access_token');
    if (!token) {
      this.hasError = true;
      this.errorMessage = 'Authentication required';
      this.isLoading = false;
      return;
    }
    
    console.log('🎥 Checking challenge data for video URL...');
    fetch(`http://localhost:8080/api/challenges/${this.challengeId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(response => response.json())
    .then(data => {
      console.log('🎥 Challenge data:', data);
      
      if (data?.data?.media?.introVideo?.url) {
        console.log('🎥 Found intro video URL:', data.data.media.introVideo.url);
        this.loadVideoWithRegularStreaming();
      } else {
        console.log('🎥 No intro video URL found in challenge data');
        this.hasError = true;
        this.errorMessage = 'No intro video available for this challenge';
        this.isLoading = false;
      }
    })
    .catch(error => {
      console.error('🎥 Failed to get challenge data:', error);
      this.hasError = true;
      this.errorMessage = 'Failed to load challenge data';
      this.isLoading = false;
    });
  }

  private loadVideoWithHLS(): void {
    const video = this.videoElementRef?.nativeElement;
    if (!video) return;

    // Set video properties for HLS
    video.preload = 'metadata';
    video.controls = true;
    video.muted = false;
    video.autoplay = false;
    video.playsInline = true;

    this.videoStreamingService.initializeHLSPlayer(video, this.challengeId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (success) => {
          if (success) {
            console.log('🎥 HLS player initialized successfully');
            this.isLoading = false;
            this.hasError = false;
            
            // Set up event listeners
            video.addEventListener('loadedmetadata', () => {
              console.log('🎥 HLS video metadata loaded');
              this.videoMetadata = {
                duration: video.duration || this.introVideoDuration,
                hasVideo: true,
                streamingType: 'HLS'
              };
            }, { once: true });
          }
        },
        error: (error) => {
          console.error('🎥 HLS initialization failed:', error);
          // Fallback to regular streaming
          this.loadVideoWithRegularStreaming();
        }
      });
  }

  private loadVideoWithRegularStreaming(): void {
    // Use Angular HTTP client with auth interceptor (simpler than fetch)
    const streamUrl = `http://localhost:8080/api/challenges/${this.challengeId}/intro-video/stream`;
    console.log('🎥 Using Angular HTTP client for authenticated streaming');
    
    this.http.get(streamUrl, { responseType: 'blob' })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (blob) => {
          console.log('🎥 Got video blob via HTTP client:', blob.size);
          const blobUrl = URL.createObjectURL(blob);
          this.videoUrl = blobUrl;
          
          const video = this.videoElementRef?.nativeElement;
          if (video) {
            video.preload = 'metadata';
            video.controls = true;
            video.autoplay = false;
            video.playsInline = true;
            
            video.addEventListener('canplay', () => {
              console.log('🎥 Video ready to play');
              this.isLoading = false;
              this.hasError = false;
            }, { once: true });
            
            video.addEventListener('error', (e) => {
              console.error('🎥 Video playback error:', e);
              this.hasError = true;
              this.errorMessage = 'Video playback failed';
              this.isLoading = false;
            }, { once: true });
            
            video.load();
          }
        },
        error: (error) => {
          console.error('🎥 HTTP request failed:', error);
          this.hasError = true;
          this.errorMessage = 'Failed to load video';
          this.isLoading = false;
        }
      });
  }
  
  
  // Video event handlers
  onLoadStart(): void {
    console.log('🎥 Video load started');
    this.isLoading = true;
    this.hasError = false;
  }
  
  onLoadedData(): void {
    console.log('🎥 Video data loaded');
    this.isLoading = false;
    this.hasError = false;
  }
  
  onCanPlay(): void {
    console.log('🎥 Video can play');
    this.isLoading = false;
    this.hasError = false;
  }
  
  onPlay(): void {
    console.log('🎥 Video started playing');
    this.isPlaying = true;
  }
  
  onPause(): void {
    console.log('🎥 Video paused');
    this.isPlaying = false;
  }
  
  onTimeUpdate(): void {
    this.currentTime = this.videoElementRef.nativeElement.currentTime;
  }
  
  onEnded(): void {
    this.isPlaying = false;
  }
  
  onError(event: any): void {
    this.hasError = true;
    this.errorMessage = 'Video playback error';
    this.isLoading = false;
    console.error('Video error:', event);
  }
  
  onVolumeChange(): void {
    const video = this.videoElementRef.nativeElement;
    this.volume = video.volume;
    this.isMuted = video.muted;
  }
  
  // Control methods
  play(): void {
    const video = this.videoElementRef.nativeElement;
    if (video && video.readyState >= 2) { // HAVE_CURRENT_DATA
      video.play().catch(error => {
        console.error('🎥 Play error:', error);
        // Don't show error for AbortError as it's usually harmless
        if (error.name !== 'AbortError') {
          this.hasError = true;
          this.errorMessage = 'Failed to play video';
        }
      });
    }
  }
  
  pause(): void {
    const video = this.videoElementRef.nativeElement;
    if (video) {
      video.pause();
    }
  }
  
  togglePlayPause(): void {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }
  
  toggleMute(): void {
    const video = this.videoElementRef.nativeElement;
    video.muted = !video.muted;
  }
  
  toggleFullscreen(): void {
    if (!document.fullscreenElement) {
      this.videoWrapperRef.nativeElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }
  
  retryLoad(): void {
    this.hasError = false;
    this.isLoading = true;
    this.loadVideo();
  }
  
  formatTime(seconds: number): string {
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
}


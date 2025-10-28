import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VideoStreamingService } from '../../services/video-streaming.service';
import { Subject, takeUntil } from 'rxjs';

declare global {
  interface Window {
    Hls: any;
  }
}

@Component({
  selector: 'app-enhanced-video-player',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="enhanced-video-container" *ngIf="videoId">
      <div class="video-wrapper" #videoWrapper>
        <video 
          #videoElement
          class="enhanced-video"
          [class.loading]="isLoading"
          [class.error]="hasError"
          [class.hls-enabled]="isHLSEnabled"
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
          <p class="loading-text">{{ loadingMessage }}</p>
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
        <div class="play-overlay" *ngIf="!isPlaying && !isLoading && !hasError" (click)="play()">
          <button class="btn btn-play">
            <i class="fas fa-play"></i>
          </button>
          <p class="play-text">Click to play video</p>
        </div>

        <!-- Quality Selector -->
        <div class="quality-selector" *ngIf="isHLSEnabled && availableQualities.length > 1 && !isLoading && !hasError">
          <div class="dropdown">
            <button class="btn btn-sm btn-outline-light dropdown-toggle" type="button" 
                    data-bs-toggle="dropdown" aria-expanded="false">
              <i class="fas fa-cog me-1"></i>{{ currentQuality }}
            </button>
            <ul class="dropdown-menu">
              <li *ngFor="let quality of availableQualities">
                <a class="dropdown-item" href="#" (click)="changeQuality(quality); $event.preventDefault()">
                  {{ quality }}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <!-- Streaming Type Indicator -->
        <div class="streaming-indicator" *ngIf="streamingType && !isLoading && !hasError">
          <span class="badge" [class.bg-success]="streamingType === 'HLS'" 
                [class.bg-info]="streamingType === 'Regular'">
            {{ streamingType }}
          </span>
        </div>
      </div>
      
      <!-- Video Info -->
      <div class="video-info" *ngIf="videoMetadata && !isLoading && !hasError">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <h6 class="mb-1">
              <i class="fas fa-video me-2"></i>{{ videoTitle || 'Video Player' }}
            </h6>
            <small class="text-muted" *ngIf="videoMetadata.duration">
              Duration: {{ formatTime(videoMetadata.duration) }}
              <span *ngIf="streamingType" class="ms-2">
                • {{ streamingType }} Streaming
              </span>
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
    <div class="no-video-message" *ngIf="videoId && hasError && !isLoading">
      <div class="text-center py-4">
        <i class="fas fa-video-slash text-muted mb-3" style="font-size: 2rem;"></i>
        <p class="text-muted mb-0">{{ errorMessage || 'No video available.' }}</p>
      </div>
    </div>
  `,
  styles: [`
    .enhanced-video-container {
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
    
    .enhanced-video {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      cursor: pointer;
    }
    
    .enhanced-video.loading {
      opacity: 0.7;
    }
    
    .enhanced-video.error {
      opacity: 0.5;
    }
    
    .enhanced-video.hls-enabled {
      border: 2px solid #28a745;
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
      flex-direction: column;
    }
    
    .loading-text {
      margin-top: 1rem;
      font-size: 1.1rem;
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
    
    .quality-selector {
      position: absolute;
      top: 10px;
      right: 10px;
      z-index: 15;
    }
    
    .streaming-indicator {
      position: absolute;
      top: 10px;
      left: 10px;
      z-index: 15;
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
      
      .quality-selector {
        top: 5px;
        right: 5px;
      }
      
      .streaming-indicator {
        top: 5px;
        left: 5px;
      }
    }
  `]
})
export class EnhancedVideoPlayerComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() videoId!: string;
  @Input() videoTitle?: string;
  @Input() videoUrl?: string;
  @Input() preferHLS: boolean = true;
  
  @ViewChild('videoElement') videoElementRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('videoWrapper') videoWrapperRef!: ElementRef<HTMLDivElement>;
  
  // Video state
  isLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';
  loadingMessage: string = 'Loading video...';
  
  // Player state
  isPlaying: boolean = false;
  currentTime: number = 0;
  duration: number = 0;
  volume: number = 1;
  isMuted: boolean = false;
  
  // HLS state
  isHLSEnabled: boolean = false;
  streamingType: string = '';
  availableQualities: string[] = [];
  currentQuality: string = 'Auto';
  hlsInstance: any = null;
  
  // Video metadata
  videoMetadata: any = null;
  
  private destroy$ = new Subject<void>();
  
  constructor(private videoStreamingService: VideoStreamingService) {}
  
  ngOnInit(): void {
    if (this.videoId) {
      this.loadVideo();
    }
  }
  
  ngAfterViewInit(): void {
    if (this.videoId) {
      const video = this.videoElementRef.nativeElement;
      video.volume = 0.8; // Default volume
    }
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    
    // Clean up HLS instance
    if (this.hlsInstance) {
      this.hlsInstance.destroy();
    }
    
    // Clean up object URLs
    if (this.videoElementRef?.nativeElement?.src) {
      URL.revokeObjectURL(this.videoElementRef.nativeElement.src);
    }
  }
  
  private loadVideo(): void {
    if (!this.videoId) return;
    
    console.log('Loading enhanced video for ID:', this.videoId);
    this.isLoading = true;
    this.hasError = false;
    this.loadingMessage = 'Loading video...';
    
    // Try HLS streaming first if preferred and supported
    if (this.preferHLS && this.videoStreamingService.isHLSSupported()) {
      console.log('🎥 HLS supported, trying HLS streaming');
      this.loadVideoWithHLS();
    } else {
      console.log('🎥 Using regular streaming');
      this.loadVideoWithRegularStreaming();
    }
  }

  private loadVideoWithHLS(): void {
    const video = this.videoElementRef?.nativeElement;
    if (!video) return;

    this.loadingMessage = 'Initializing HLS streaming...';

    // Set video properties for HLS
    video.preload = 'metadata';
    video.controls = true;
    video.muted = false;
    video.autoplay = false;
    video.playsInline = true;

    this.videoStreamingService.initializeHLSPlayer(video, parseInt(this.videoId))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (success) => {
          if (success) {
            console.log('🎥 HLS player initialized successfully');
            this.isHLSEnabled = true;
            this.streamingType = 'HLS';
            this.isLoading = false;
            this.hasError = false;
            
            // Get available qualities
            this.getAvailableQualities();
            
            // Set up event listeners
            video.addEventListener('loadedmetadata', () => {
              console.log('🎥 HLS video metadata loaded');
              this.videoMetadata = {
                duration: video.duration,
                hasVideo: true,
                streamingType: 'HLS'
              };
            }, { once: true });
          }
        },
        error: (error) => {
          console.error('🎥 HLS initialization failed:', error);
          this.loadingMessage = 'HLS failed, trying regular streaming...';
          // Fallback to regular streaming
          setTimeout(() => {
            this.loadVideoWithRegularStreaming();
          }, 1000);
        }
      });
  }

  private loadVideoWithRegularStreaming(): void {
    this.loadingMessage = 'Loading regular stream...';
    
    // For now, use the existing challenge streaming endpoint
    // In a full implementation, you would have a generic video streaming endpoint
    this.videoStreamingService.getChallengeIntroVideoStreamUrl(parseInt(this.videoId))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (videoUrl) => {
          console.log('Got regular video URL:', videoUrl);
          const video = this.videoElementRef?.nativeElement;
          if (video) {
            // Clean up previous URL
            if (video.src) {
              URL.revokeObjectURL(video.src);
            }
            
            // Set video properties
            video.preload = 'metadata';
            video.controls = true;
            video.muted = false;
            video.autoplay = false;
            video.playsInline = true;
            
            video.src = videoUrl;
            
            // Set up event listeners
            video.addEventListener('loadedmetadata', () => {
              console.log('🎥 Regular video metadata loaded');
              this.videoMetadata = {
                duration: video.duration,
                hasVideo: true,
                streamingType: 'Regular'
              };
              this.streamingType = 'Regular';
              this.isLoading = false;
              this.hasError = false;
            }, { once: true });
            
            video.addEventListener('canplay', () => {
              console.log('🎥 Regular video can play');
              this.isLoading = false;
              this.hasError = false;
            }, { once: true });
            
            video.addEventListener('error', (e) => {
              console.error('🎥 Regular video load error:', e);
              this.hasError = true;
              this.errorMessage = 'Failed to load video';
              this.isLoading = false;
            }, { once: true });
            
            video.load();
          }
        },
        error: (error) => {
          console.error('Error loading regular video:', error);
          this.hasError = true;
          this.errorMessage = error.message || 'Failed to load video';
          this.isLoading = false;
        }
      });
  }

  private getAvailableQualities(): void {
    this.videoStreamingService.getHLSStreamingInfo(parseInt(this.videoId))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (info) => {
          if (info && info.availableQualities) {
            this.availableQualities = ['Auto', ...info.availableQualities];
            this.currentQuality = info.recommendedQuality || 'Auto';
          }
        },
        error: (error) => {
          console.error('Failed to get HLS info:', error);
          this.availableQualities = ['Auto'];
        }
      });
  }

  changeQuality(quality: string): void {
    if (quality === this.currentQuality) return;
    
    console.log('Changing quality to:', quality);
    this.currentQuality = quality;
    
    if (this.hlsInstance && quality !== 'Auto') {
      // Find the level index for the selected quality
      const levels = this.hlsInstance.levels;
      const levelIndex = levels.findIndex((level: any) => 
        level.height === parseInt(quality.replace('p', ''))
      );
      
      if (levelIndex !== -1) {
        this.hlsInstance.currentLevel = levelIndex;
      }
    } else if (this.hlsInstance && quality === 'Auto') {
      this.hlsInstance.currentLevel = -1; // Auto quality
    }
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
    if (video && video.readyState >= 2) {
      video.play().catch(error => {
        console.error('🎥 Play error:', error);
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


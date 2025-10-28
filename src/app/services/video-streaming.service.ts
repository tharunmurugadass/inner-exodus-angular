import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';


export interface VideoPlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  playbackRate: number;
  buffered: TimeRanges | null;
  readyState: number;
  networkState: number;
  error: MediaError | null;
}

@Injectable({
  providedIn: 'root'
})
export class VideoStreamingService {
  private playerStateSubject = new BehaviorSubject<VideoPlayerState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    muted: false,
    playbackRate: 1,
    buffered: null,
    readyState: 0,
    networkState: 0,
    error: null
  });

  public playerState$ = this.playerStateSubject.asObservable();

  constructor(private http: HttpClient) {}


  /**
   * Get challenge intro video streaming URL
   */
  getChallengeIntroVideoStreamUrl(challengeId: number): Observable<string> {
    return new Observable(observer => {
      // Use the streaming endpoint which handles CORS properly
      const streamUrl = `${environment.apiUrl}/challenges/${challengeId}/intro-video/stream`;
      console.log('🎥 Using video streaming endpoint:', streamUrl);
      
      const headers = this.getAuthHeaders();
      
      // Don't set crossOrigin for our own streaming endpoint
      observer.next(streamUrl);
      observer.complete();
    });
  }

  /**
   * Get HLS streaming URL for challenge intro video
   */
  getHLSStreamingUrl(challengeId: number): Observable<string> {
    return new Observable(observer => {
      const hlsUrl = `${environment.apiUrl}/videos/${challengeId}/hls/master.m3u8`;
      console.log('🎥 Using HLS streaming endpoint:', hlsUrl);
      
      observer.next(hlsUrl);
      observer.complete();
    });
  }

  /**
   * Get HLS streaming info for a video
   */
  getHLSStreamingInfo(challengeId: number): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get(`${environment.apiUrl}/videos/${challengeId}/hls/info`, { headers });
  }

  /**
   * Check if HLS is supported by the browser
   */
  isHLSSupported(): boolean {
    const video = document.createElement('video');
    return video.canPlayType('application/vnd.apple.mpegurl') !== '' || 
           (window as any).Hls && (window as any).Hls.isSupported();
  }

  /**
   * Initialize HLS player for a video element
   */
  initializeHLSPlayer(videoElement: HTMLVideoElement, challengeId: number): Observable<boolean> {
    return new Observable(observer => {
      if (this.isHLSSupported()) {
        this.getHLSStreamingUrl(challengeId).subscribe({
          next: (hlsUrl) => {
            try {
              // Check if Hls.js is available
              if ((window as any).Hls && (window as any).Hls.isSupported()) {
                const hls = new (window as any).Hls({
                  enableWorker: true,
                  lowLatencyMode: true,
                  backBufferLength: 90,
                  maxBufferLength: 30,
                  maxMaxBufferLength: 60,
                  liveSyncDurationCount: 3,
                  liveMaxLatencyDurationCount: 5
                });
                
                hls.loadSource(hlsUrl);
                hls.attachMedia(videoElement);
                
                hls.on((window as any).Hls.Events.MANIFEST_PARSED, () => {
                  console.log('🎥 HLS manifest parsed successfully');
                  observer.next(true);
                  observer.complete();
                });
                
                hls.on((window as any).Hls.Events.ERROR, (event: any, data: any) => {
                  console.error('🎥 HLS error:', data);
                  if (data.fatal) {
                    observer.error(new Error('HLS fatal error: ' + data.details));
                  }
                });
              } else if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
                // Native HLS support (Safari)
                videoElement.src = hlsUrl;
                videoElement.addEventListener('loadedmetadata', () => {
                  console.log('🎥 Native HLS loaded successfully');
                  observer.next(true);
                  observer.complete();
                }, { once: true });
              } else {
                observer.error(new Error('HLS not supported'));
              }
            } catch (error) {
              console.error('🎥 HLS initialization error:', error);
              observer.error(error);
            }
          },
          error: (error) => {
            console.error('🎥 Failed to get HLS URL:', error);
            observer.error(error);
          }
        });
      } else {
        observer.error(new Error('HLS not supported by browser'));
      }
    });
  }

  /**
   * Get challenge intro video streaming URL with range support
   */
  getChallengeIntroVideoStreamUrlWithRange(challengeId: number, range?: string): Observable<string> {
    return new Observable(observer => {
      const url = `${environment.apiUrl}/challenges/${challengeId}/intro-video/stream`;
      const headers = this.getAuthHeaders();
      
      if (range) {
        headers.set('Range', range);
      }

      this.http.get(url, { 
        responseType: 'blob',
        observe: 'response',
        headers
      }).subscribe({
        next: (response) => {
          if (response.body) {
            // Create object URL for the blob
            const videoUrl = URL.createObjectURL(response.body);
            observer.next(videoUrl);
            observer.complete();
          } else {
            observer.error(new Error('No video data received'));
          }
        },
        error: (error) => {
          observer.error(error);
        }
      });
    });
  }

  /**
   * Get direct video URL from challenge details (fallback method)
   */
  getDirectVideoUrl(challengeId: number): Observable<string> {
    return new Observable(observer => {
      const challengeUrl = `${environment.apiUrl}/challenges/${challengeId}`;
      const headers = this.getAuthHeaders();
      
      this.http.get(challengeUrl, { headers: headers }).subscribe({
        next: (response: any) => {
          if (response?.data?.media?.introVideo?.url) {
            observer.next(response.data.media.introVideo.url);
            observer.complete();
          } else {
            observer.error(new Error('No intro video URL found'));
          }
        },
        error: (error) => {
          observer.error(error);
        }
      });
    });
  }

  /**
   * Get auth headers for API requests
   */
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('authToken');
    let headers = new HttpHeaders();
    
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
  }



  /**
   * Update player state
   */
  updatePlayerState(updates: Partial<VideoPlayerState>): void {
    const current = this.playerStateSubject.value;
    this.playerStateSubject.next({ ...current, ...updates });
  }

  /**
   * Get current player state
   */
  getCurrentPlayerState(): VideoPlayerState {
    return this.playerStateSubject.value;
  }

  /**
   * Format time in seconds to HH:MM:SS
   */
  formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
  }

  /**
   * Get buffered percentage
   */
  getBufferedPercentage(video: HTMLVideoElement): number {
    if (video.buffered.length === 0) return 0;
    
    const bufferedEnd = video.buffered.end(video.buffered.length - 1);
    const duration = video.duration;
    
    if (duration === 0) return 0;
    
    return (bufferedEnd / duration) * 100;
  }


}

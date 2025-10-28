# Video Streaming Integration Guide

This guide explains how to use the video streaming system in your Angular application with AWS S3 backend integration.

## 🎯 Overview

The video streaming system provides:
- **Video Upload**: Upload videos to S3 via backend API
- **Video Streaming**: Stream videos with range request support
- **Video Player**: Custom video player with controls
- **Video Preview**: Display videos in challenge details
- **Multiple Formats**: Support for progressive, HLS, and DASH streaming

## 📁 Components Created

### 1. Services
- `VideoUploadService` - Handles video uploads to S3
- `VideoStreamingService` - Manages video streaming and playback

### 2. Components
- `VideoUploadComponent` - Upload interface with drag & drop
- `VideoPlayerComponent` - Custom video player with controls
- `VideoPreviewComponent` - Video display for challenge details

## 🚀 Usage Examples

### 1. Video Upload in Challenge Form

The challenge form now includes video upload functionality:

```typescript
// In challenge-form.component.ts
import { VideoUploadComponent } from '../video-upload/video-upload.component';

// Template usage
<app-video-upload
  purpose="CHALLENGE_CONTENT"
  [initialVideoUrl]="challengeForm.get('introVideoUrl')?.value"
  (videoUploaded)="onVideoUploaded($event)"
  (videoRemoved)="onVideoRemoved()"
  (videoUrlChanged)="onVideoUrlChanged($event)">
</app-video-upload>
```

### 2. Video Player in Challenge Details

```typescript
// In challenge-detail.component.ts
import { VideoPreviewComponent } from '../video-preview/video-preview.component';

// Template usage
<app-video-preview
  [fileId]="challenge.introVideoFileId"
  [videoUrl]="challenge.introVideoUrl"
  [title]="'Challenge Introduction'"
  [autoplay]="false"
  [showInfo]="true">
</app-video-preview>
```

### 3. Standalone Video Player

```typescript
// In any component
import { VideoPlayerComponent } from '../video-player/video-player.component';

// Template usage
<app-video-player
  [fileId]="123"
  [title]="'My Video'"
  [autoplay]="false"
  [controls]="true"
  [quality]="'720p'"
  [format]="'progressive'"
  (playEvent)="onVideoPlay()"
  (pauseEvent)="onVideoPause()"
  (endedEvent)="onVideoEnded()">
</app-video-player>
```

## 🔧 API Integration

### Backend Endpoints Used

1. **File Upload**: `POST /api/files/upload`
2. **Video Streaming**: `GET /api/files/{fileId}/video/stream`
3. **Video Metadata**: `GET /api/files/{fileId}/video/metadata`
4. **HLS Streaming**: `GET /api/files/{fileId}/video/hls`
5. **DASH Streaming**: `GET /api/files/{fileId}/video/dash`
6. **Presigned URL**: `GET /api/files/{fileId}/video/presigned-url`

### Service Usage

```typescript
// Video Upload
constructor(private videoUploadService: VideoUploadService) {}

uploadVideo(file: File) {
  this.videoUploadService.uploadVideo(
    file,
    'CHALLENGE_CONTENT',
    'Video description',
    ['tag1', 'tag2'],
    false // isPublic
  ).subscribe({
    next: (response) => {
      console.log('Video uploaded:', response.data);
    },
    error: (error) => {
      console.error('Upload failed:', error);
    }
  });
}

// Video Streaming
constructor(private videoStreamingService: VideoStreamingService) {}

getStreamingUrl(fileId: number) {
  this.videoStreamingService.getStreamingUrl(fileId, {
    quality: '720p',
    format: 'progressive'
  }).subscribe({
    next: (url) => {
      console.log('Streaming URL:', url);
    }
  });
}
```

## 🎨 Styling and Customization

### Video Player Styling

The video player component includes comprehensive CSS for:
- Responsive design
- Custom controls overlay
- Progress bar with buffering
- Quality selector
- Fullscreen support
- Mobile optimization

### Custom Themes

You can customize the video player appearance by overriding CSS variables:

```css
.video-player-container {
  --primary-color: #007bff;
  --control-bg: rgba(0, 0, 0, 0.8);
  --control-text: white;
}
```

## 📱 Mobile Support

The video components are fully responsive and include:
- Touch-friendly controls
- Mobile-optimized layouts
- Gesture support for seeking
- Adaptive quality selection

## 🔒 Security Features

- **Access Control**: Videos respect user permissions
- **Presigned URLs**: Time-limited direct S3 access
- **Range Requests**: Secure partial content delivery
- **File Validation**: Type and size validation

## 🚀 Performance Optimization

### Streaming Features
- **Range Requests**: Enables video seeking without full download
- **Chunked Streaming**: Configurable chunk sizes (default 1MB)
- **Caching**: HTTP cache headers for CDN optimization
- **Adaptive Bitrate**: Multiple quality levels

### Browser Support
- **Progressive**: Standard HTML5 video (all browsers)
- **HLS**: Apple devices and modern browsers
- **DASH**: Advanced browsers with dash.js

## 📊 Monitoring and Analytics

The video player emits events for analytics:

```typescript
<app-video-player
  (playEvent)="trackVideoPlay()"
  (pauseEvent)="trackVideoPause()"
  (timeUpdateEvent)="trackVideoProgress($event)"
  (endedEvent)="trackVideoComplete()">
</app-video-player>
```

## 🛠️ Configuration

### Application Properties (Backend)

```properties
# Video Streaming Configuration
video.streaming.chunk-size=1048576
video.streaming.cache-duration=3600
video.streaming.max-concurrent-streams=100
video.streaming.range-request-support=true
video.streaming.adaptive-bitrate=true
video.streaming.hls.enabled=true
video.streaming.dash.enabled=true
video.streaming.presigned-url-duration=3600

# Video Metadata Configuration
video.metadata.extract-on-upload=true
video.metadata.max-extraction-size=104857600
```

### Component Configuration

```typescript
// Video Player Options
interface VideoStreamingOptions {
  autoplay?: boolean;
  controls?: boolean;
  muted?: boolean;
  loop?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
  quality?: 'auto' | '360p' | '720p' | '1080p';
  format?: 'progressive' | 'hls' | 'dash';
}
```

## 🔧 Troubleshooting

### Common Issues

1. **Video not loading**
   - Check file permissions
   - Verify S3 bucket configuration
   - Ensure CORS is properly configured

2. **Range requests not working**
   - Verify S3 bucket supports range requests
   - Check backend streaming configuration

3. **Upload failures**
   - Check file size limits (500MB default)
   - Verify supported formats (MP4, MOV, AVI, WebM, MKV, FLV)
   - Ensure network connectivity

### Debug Mode

Enable debug logging in the services:

```typescript
// In video-streaming.service.ts
console.log('Streaming URL:', streamingUrl);
console.log('Video metadata:', metadata);
```

## 📈 Future Enhancements

1. **FFprobe Integration**: Real video metadata extraction
2. **Video Transcoding**: Automatic quality conversion
3. **Thumbnail Generation**: Automatic thumbnail creation
4. **Analytics Dashboard**: Streaming metrics and insights
5. **CDN Integration**: CloudFront or similar CDN support

## 🎯 Best Practices

1. **File Optimization**: Compress videos before upload
2. **Quality Selection**: Provide multiple quality options
3. **Loading States**: Show progress indicators during upload/streaming
4. **Error Handling**: Graceful fallbacks for streaming failures
5. **Mobile First**: Design for mobile devices first
6. **Accessibility**: Include proper ARIA labels and keyboard navigation

## 📚 Additional Resources

- [AWS S3 Video Streaming Documentation](./VIDEO_STREAMING_API.md)
- [Angular Video Components API](./components/README.md)
- [Backend Video Streaming API](./api-docs/video-streaming.md)

---

**Note**: This system requires proper AWS S3 configuration and backend API setup. Ensure your backend is running and S3 credentials are properly configured before testing video functionality.

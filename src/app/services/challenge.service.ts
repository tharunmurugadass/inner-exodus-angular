import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { 
  Challenge, 
  ChallengeListResponse, 
  ChallengeDetailResponse, 
  CategoriesResponse,
  EnrollmentRequest,
  EnrollmentResponse,
  ChallengeCategory,
  DifficultyLevel,
  CreateChallengeWithSessionRequest
} from '../models/challenge.model';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class ChallengeService {

  constructor(private apiService: ApiService) {}

  /**
   * Get all challenges with optional filtering
   */
  getAllChallenges(
    category?: ChallengeCategory,
    difficulty?: DifficultyLevel,
    subscription?: string,
    limit: number = 20,
    offset: number = 0,
    sortBy: string = 'popularity',
    sortOrder: string = 'desc'
  ): Observable<ChallengeListResponse> {
    const params: any = {
      limit: limit.toString(),
      offset: offset.toString(),
      sortBy,
      sortOrder
    };

    if (category) {
      params.category = category;
    }
    if (difficulty) {
      params.difficulty = difficulty;
    }
    if (subscription) {
      params.subscription = subscription;
    }

    return this.apiService.get<ChallengeListResponse>('/challenges', params);
  }

  /**
   * Get challenge categories
   */
  getCategories(): Observable<CategoriesResponse> {
    return this.apiService.get<CategoriesResponse>('/challenges/categories');
  }

  /**
   * Get challenge details by ID
   */
  getChallengeDetails(id: number): Observable<ChallengeDetailResponse> {
    return this.apiService.getById<ChallengeDetailResponse>('/challenges', id);
  }

  /**
   * Create a new challenge
   */
  createChallenge(challenge: CreateChallengeWithSessionRequest): Observable<ChallengeDetailResponse> {
    // Map frontend challenge object to backend DTO format
    const createRequest = {
      title: challenge.title,
      description: challenge.description,
      detailedDescription: challenge.detailedDescription,
      category: challenge.category,
      difficultyLevel: challenge.difficultyLevel,
      durationDays: challenge.durationDays,
      minDurationMinutes: challenge.minDurationMinutes,
      maxDurationMinutes: challenge.maxDurationMinutes,
      pointsPerCompletion: challenge.pointsPerCompletion,
      bonusPoints: challenge.bonusPoints,
      thumbnailUrl: challenge.thumbnailUrl,
      isPremium: challenge.isPremium,
      prerequisiteChallengeId: challenge.prerequisiteChallengeId,
      tags: challenge.tags,
      benefits: challenge.benefits,
      requirements: challenge.requirements,
      challengeTasks: challenge.challengeTasks || [],
      challengeSessions: challenge.challengeSessions, // Send challengeSessions to match backend DTO
      // Video and audio URL fields
      introVideoUrl: challenge.introVideoUrl,
      introVideoThumbnailUrl: challenge.introVideoThumbnailUrl,
      introVideoDuration: challenge.introVideoDuration,
      introVideoFileSize: challenge.introVideoFileSize,
      backgroundMusicUrl: challenge.backgroundMusicUrl,
      backgroundMusicDuration: challenge.backgroundMusicDuration,
      backgroundMusicFileSize: challenge.backgroundMusicFileSize,
      instructionalAudioUrl: challenge.instructionalAudioUrl,
      instructionalAudioDuration: challenge.instructionalAudioDuration,
      instructionalAudioFileSize: challenge.instructionalAudioFileSize
    };
    
    return this.apiService.post<ChallengeDetailResponse>('/challenges', createRequest);
  }

  /**
   * Update an existing challenge
   */
  updateChallenge(id: number, challenge: CreateChallengeWithSessionRequest): Observable<ChallengeDetailResponse> {
    // Map frontend challenge object to backend DTO format (same as create)
    const updateRequest = {
      title: challenge.title,
      description: challenge.description,
      detailedDescription: challenge.detailedDescription,
      category: challenge.category,
      difficultyLevel: challenge.difficultyLevel,
      durationDays: challenge.durationDays,
      minDurationMinutes: challenge.minDurationMinutes,
      maxDurationMinutes: challenge.maxDurationMinutes,
      pointsPerCompletion: challenge.pointsPerCompletion,
      bonusPoints: challenge.bonusPoints,
      thumbnailUrl: challenge.thumbnailUrl,
      isPremium: challenge.isPremium,
      prerequisiteChallengeId: challenge.prerequisiteChallengeId,
      tags: challenge.tags,
      benefits: challenge.benefits,
      requirements: challenge.requirements,
      challengeTasks: challenge.challengeTasks || [],
      challengeSessions: challenge.challengeSessions, // Send challengeSessions to match backend DTO
      // Video and audio URL fields
      introVideoUrl: challenge.introVideoUrl,
      introVideoThumbnailUrl: challenge.introVideoThumbnailUrl,
      introVideoDuration: challenge.introVideoDuration,
      introVideoFileSize: challenge.introVideoFileSize,
      backgroundMusicUrl: challenge.backgroundMusicUrl,
      backgroundMusicDuration: challenge.backgroundMusicDuration,
      backgroundMusicFileSize: challenge.backgroundMusicFileSize,
      instructionalAudioUrl: challenge.instructionalAudioUrl,
      instructionalAudioDuration: challenge.instructionalAudioDuration,
      instructionalAudioFileSize: challenge.instructionalAudioFileSize
    };
    
    return this.apiService.updateById<ChallengeDetailResponse>('/challenges', id, updateRequest);
  }

  /**
   * Delete a challenge
   */
  deleteChallenge(id: number): Observable<any> {
    return this.apiService.deleteById('/challenges', id);
  }

  /**
   * Enroll in a challenge
   */
  enrollInChallenge(challengeId: number, enrollment: EnrollmentRequest): Observable<EnrollmentResponse> {
    return this.apiService.post<EnrollmentResponse>(`/challenges/${challengeId}/enroll`, enrollment);
  }

  /**
   * Get enrolled challenges
   */
  getEnrolledChallenges(
    status?: string,
    limit: number = 20,
    offset: number = 0
  ): Observable<any> {
    const params: any = {
      limit: limit.toString(),
      offset: offset.toString()
    };

    if (status) {
      params.status = status;
    }

    return this.apiService.get<any>('/challenges/enrolled', params);
  }

  /**
   * Pause challenge enrollment
   */
  pauseEnrollment(enrollmentId: number, reason?: string): Observable<any> {
    const body = reason ? { reason } : {};
    return this.apiService.put<any>(`/challenges/enrollment/${enrollmentId}/pause`, body);
  }

  /**
   * Resume challenge enrollment
   */
  resumeEnrollment(enrollmentId: number): Observable<any> {
    return this.apiService.put<any>(`/challenges/enrollment/${enrollmentId}/resume`, {});
  }

  /**
   * Get challenge intro video streaming URL
   */
  getChallengeIntroVideoStreamUrl(challengeId: number): string {
    // Use the streaming endpoint for better video playback support
    return `/challenges/${challengeId}/intro-video/stream`;
  }

  /**
   * Get challenge intro video stream URL with proper base URL
   */
  getChallengeIntroVideoStreamUrlWithBase(challengeId: number): string {
    // Get the base URL from the API service and construct the full streaming URL
    const baseUrl = this.apiService.getBaseUrl();
    const streamUrl = `${baseUrl}/challenges/${challengeId}/intro-video/stream`;
    console.log('🎥 Challenge Service - Generated streaming URL:', streamUrl);
    console.log('🎥 Challenge Service - Base URL:', baseUrl);
    console.log('🎥 Challenge Service - Challenge ID:', challengeId);
    return streamUrl;
  }

  /**
   * Get challenge thumbnail streaming URL
   */
  getChallengeThumbnailStreamUrl(challengeId: number): string {
    // Use the streaming endpoint for better image delivery
    return `/challenges/${challengeId}/thumbnail/stream`;
  }

  /**
   * Get challenge thumbnail stream URL with proper base URL
   */
  getChallengeThumbnailStreamUrlWithBase(challengeId: number): string {
    // Get the base URL from the API service and construct the full streaming URL
    const baseUrl = this.apiService.getBaseUrl();
    const streamUrl = `${baseUrl}/challenges/${challengeId}/thumbnail/stream`;
    return streamUrl;
  }

  /**
   * Get challenge background music streaming URL
   */
  getChallengeBackgroundMusicStreamUrl(challengeId: number): string {
    // Use the streaming endpoint for better audio playback support
    return `/challenges/${challengeId}/background-music/stream`;
  }

  /**
   * Get challenge background music stream URL with proper base URL
   */
  getChallengeBackgroundMusicStreamUrlWithBase(challengeId: number): string {
    // Get the base URL from the API service and construct the full streaming URL
    const baseUrl = this.apiService.getBaseUrl();
    const streamUrl = `${baseUrl}/challenges/${challengeId}/background-music/stream`;
    console.log('🎵 Challenge Service - Generated background music URL:', streamUrl);
    console.log('🎵 Challenge Service - Base URL:', baseUrl);
    console.log('🎵 Challenge Service - Challenge ID:', challengeId);
    return streamUrl;
  }

  /**
   * Get challenge instructional audio streaming URL
   */
  getChallengeInstructionalAudioStreamUrl(challengeId: number): string {
    // Use the streaming endpoint for better audio playback support
    return `/challenges/${challengeId}/instructional-audio/stream`;
  }

  /**
   * Get challenge instructional audio stream URL with proper base URL
   */
  getChallengeInstructionalAudioStreamUrlWithBase(challengeId: number): string {
    // Get the base URL from the API service and construct the full streaming URL
    const baseUrl = this.apiService.getBaseUrl();
    const streamUrl = `${baseUrl}/challenges/${challengeId}/instructional-audio/stream`;
    console.log('🎙️ Challenge Service - Generated instructional audio URL:', streamUrl);
    console.log('🎙️ Challenge Service - Base URL:', baseUrl);
    console.log('🎙️ Challenge Service - Challenge ID:', challengeId);
    return streamUrl;
  }

}

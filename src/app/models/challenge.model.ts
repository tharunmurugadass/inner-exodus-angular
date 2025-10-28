import { ChallengeTask, DailySession } from './daily-task.model';
import { CreateChallengeSessionRequest, ChallengeSession } from './session.model';

export enum ChallengeCategory {
  EMOTIONAL = 'EMOTIONAL',
  MENTAL = 'MENTAL',
  PHYSICAL = 'PHYSICAL'
}

export enum DifficultyLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED'
}

export enum EnrollmentStatus {
  NOT_ENROLLED = 'NOT_ENROLLED',
  ENROLLED = 'ENROLLED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  PAUSED = 'PAUSED',
  ABANDONED = 'ABANDONED'
}

export interface CategoryInfo {
  id: number;
  name: string;
  displayName: string;
  description?: string;
  iconUrl?: string;
  colorCode?: string;
  displayOrder?: number;
  totalChallenges?: number;
  isActive?: boolean;
}

export interface VideoMedia {
  url: string;
  thumbnailUrl?: string;
  duration?: number;
  fileSize?: number;
}

export interface AudioMedia {
  url: string;
  duration?: number;
  fileSize?: number;
}

export interface ChallengeMedia {
  introVideo?: VideoMedia;
  backgroundMusic?: AudioMedia;
  instructionalAudio?: AudioMedia;
}

export interface CreatedBy {
  id: number;
  name: string;
  title?: string;
  imageUrl?: string;
}

export interface Challenge {
  id?: number;
  title: string;
  description: string;
  detailedDescription?: string;
  category: ChallengeCategory;
  difficultyLevel: DifficultyLevel;
  durationDays?: number;
  minDurationMinutes?: number;
  maxDurationMinutes?: number;
  pointsPerCompletion?: number;
  bonusPoints?: number;
  thumbnailUrl?: string;
  isPremium?: boolean;
  isActive?: boolean;
  prerequisiteChallengeId?: number;
  totalEnrollments?: number;
  averageCompletionRate?: number;
  tags?: string[];
  benefits?: string[];
  requirements?: string[];
  media?: ChallengeMedia;
  createdBy?: CreatedBy;
  createdAt?: Date;
  updatedAt?: Date;
  userEnrollmentStatus?: EnrollmentStatus;
  challengeTasks?: ChallengeTask[];
  enrollmentId?: number;
  challengeSessions?: ChallengeSession;
}

export interface CreateChallengeTaskRequest {
  taskName: string;
  taskDescription?: string;
  taskOrder?: number;
  pointsPerCompletion?: number;
  taskType?: 'EXERCISE' | 'HABIT' | 'REFLECTION' | 'MEASUREMENT' | 'OTHER';
  targetValue?: string;
  targetUnit?: string;
}

export interface ChallengeListResponse {
  status: string;
  data: {
    totalCount: number;
    currentPage: number;
    totalPages: number;
    challenges: Challenge[];
    categories: CategoryInfo[];
  };
}

export interface ChallengeDetailResponse {
  status: string;
  message: string;
  data?: Challenge;
  errorCode?: string;
}

export interface CategoriesResponse {
  status: string;
  data: {
    categories: CategoryInfo[];
  };
}

export interface EnrollmentRequest {
  startDate: string;
  customIntensityMultiplier?: number;
  notes?: string;
}

export interface EnrollmentResponse {
  status: string;
  message: string;
  data: {
    enrollmentId: number;
    challengeId: number;
    challengeTitle: string;
    enrollmentDate: string;
    startDate: string;
    expectedEndDate: string;
    status: EnrollmentStatus;
    currentDay: number;
    completionPercentage: number;
  };
}

export interface CreateChallengeWithSessionRequest extends Omit<Challenge, 'challengeSessions'> {
  challengeSessions?: CreateChallengeSessionRequest;
  // Video and audio URL fields for backend compatibility
  introVideoUrl?: string;
  introVideoThumbnailUrl?: string;
  introVideoDuration?: number;
  introVideoFileSize?: number;
  backgroundMusicUrl?: string;
  backgroundMusicDuration?: number;
  backgroundMusicFileSize?: number;
  instructionalAudioUrl?: string;
  instructionalAudioDuration?: number;
  instructionalAudioFileSize?: number;
}

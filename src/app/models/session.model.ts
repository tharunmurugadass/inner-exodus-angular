export interface ChallengeSession {
  id: number;
  challengeId: number;
  isActive: boolean;
  days: ChallengeSessionDay[];
}

export interface ChallengeSessionDay {
  id?: number;
  challengeSessionId?: number;
  dayNumber: number;
  isActive?: boolean;
  steps: ChallengeSessionStep[];
}

export interface ChallengeSessionStep {
  id?: number;
  challengeSessionDayId?: number;
  stepContent: string;
  stepOrder: number;
  isActive?: boolean;
}

export interface CreateChallengeSessionRequest {
  days: CreateChallengeSessionDayRequest[];
}

export interface CreateChallengeSessionDayRequest {
  dayNumber: number;
  steps: string[];
}

export interface ApiResponse<T> {
  status: string;
  message: string;
  data?: T;
  errorCode?: string;
}

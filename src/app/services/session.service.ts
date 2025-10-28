import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  ApiResponse, 
  ChallengeSession, 
  ChallengeSessionDay, 
  ChallengeSessionStep, 
  CreateChallengeSessionRequest 
} from '../models/session.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SessionService {
  private apiUrl = `${environment.apiUrl}/challenge-sessions`;

  constructor(private http: HttpClient) {}

  getSessionByChallengeId(challengeId: number): Observable<ApiResponse<ChallengeSession>> {
    return this.http.get<ApiResponse<ChallengeSession>>(`${this.apiUrl}/challenges/${challengeId}`);
  }

  createSessionForChallenge(challengeId: number, sessionData: CreateChallengeSessionRequest): Observable<ApiResponse<ChallengeSession>> {
    console.log('🔵 Creating session for challenge:', challengeId, 'with data:', sessionData);
    return this.http.post<ApiResponse<ChallengeSession>>(`${this.apiUrl}/challenges/${challengeId}`, sessionData);
  }

  addDayToSession(sessionId: number, dayNumber: number): Observable<ApiResponse<ChallengeSessionDay>> {
    const url = `${this.apiUrl}/${sessionId}/days?dayNumber=${dayNumber}`;
    console.log('🔵 Adding day to session:', sessionId, 'dayNumber:', dayNumber, 'URL:', url);
    return this.http.post<ApiResponse<ChallengeSessionDay>>(url, null);
  }

  addStepToDay(sessionDayId: number, stepContent: string): Observable<ApiResponse<ChallengeSessionStep>> {
    const url = `${this.apiUrl}/days/${sessionDayId}/steps?stepContent=${encodeURIComponent(stepContent)}`;
    console.log('🔵 Adding step to day:', sessionDayId, 'content:', stepContent, 'URL:', url);
    return this.http.post<ApiResponse<ChallengeSessionStep>>(url, null);
  }

  deleteStep(stepId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/steps/${stepId}`);
  }

  softDeleteStep(stepId: number): Observable<ApiResponse<void>> {
    // Backend only has one delete endpoint, so we use that for both soft and hard delete
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/steps/${stepId}`);
  }

  hardDeleteStep(stepId: number): Observable<ApiResponse<void>> {
    // Backend only has one delete endpoint, so we use that for both soft and hard delete
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/steps/${stepId}`);
  }

  deleteDay(dayId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/days/${dayId}`);
  }
}

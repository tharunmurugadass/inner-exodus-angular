import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { 
  ChallengeTask, 
  DailySession, 
  DailyTaskProgress, 
  UpdateTaskProgressRequest,
  CreateChallengeTaskRequest,
  ApiResponse 
} from '../models/daily-task.model';

@Injectable({
  providedIn: 'root'
})
export class DailyTaskService {
  private readonly API_BASE_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Get all tasks for a challenge
  getChallengeTasksByChallengeId(challengeId: number): Observable<ApiResponse<ChallengeTask[]>> {
    return this.http.get<ApiResponse<ChallengeTask[]>>(`${this.API_BASE_URL}/daily-tasks/challenges/${challengeId}`);
  }

  // Create a new task for a challenge
  createChallengeTask(challengeId: number, request: CreateChallengeTaskRequest): Observable<ApiResponse<ChallengeTask>> {
    return this.http.post<ApiResponse<ChallengeTask>>(`${this.API_BASE_URL}/daily-tasks/challenges/${challengeId}`, request);
  }

  // Get daily session for specific enrollment and day
  getDailySession(enrollmentId: number, dayNumber: number): Observable<ApiResponse<DailySession>> {
    return this.http.get<ApiResponse<DailySession>>(`${this.API_BASE_URL}/daily-tasks/enrollments/${enrollmentId}/day/${dayNumber}`);
  }

  // Update task progress
  updateTaskProgress(progressId: number, request: UpdateTaskProgressRequest): Observable<ApiResponse<DailyTaskProgress>> {
    return this.http.put<ApiResponse<DailyTaskProgress>>(`${this.API_BASE_URL}/daily-tasks/progress/${progressId}`, request);
  }

  // Mark task as completed
  markTaskCompleted(progressId: number, actualValue?: string, notes?: string): Observable<ApiResponse<DailyTaskProgress>> {
    const request: UpdateTaskProgressRequest = {
      isCompleted: true,
      actualValue: actualValue,
      completionTime: new Date().toTimeString().slice(0, 8), // HH:MM:SS format
      notes: notes
    };
    return this.updateTaskProgress(progressId, request);
  }

  // Mark task as not completed
  markTaskNotCompleted(progressId: number): Observable<ApiResponse<DailyTaskProgress>> {
    const request: UpdateTaskProgressRequest = {
      isCompleted: false
    };
    return this.updateTaskProgress(progressId, request);
  }
}

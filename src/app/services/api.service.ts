import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ApiResponse<T> {
  status: string;
  message: string;
  data?: T;
  errorCode?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly BASE_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Generic HTTP methods that automatically include auth headers via interceptor

  get<T>(endpoint: string, params?: any): Observable<T> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.append(key, params[key].toString());
        }
      });
    }

    return this.http.get<T>(`${this.BASE_URL}${endpoint}`, { params: httpParams });
  }

  post<T>(endpoint: string, data?: any): Observable<T> {
    return this.http.post<T>(`${this.BASE_URL}${endpoint}`, data);
  }

  put<T>(endpoint: string, data?: any): Observable<T> {
    return this.http.put<T>(`${this.BASE_URL}${endpoint}`, data);
  }

  patch<T>(endpoint: string, data?: any): Observable<T> {
    return this.http.patch<T>(`${this.BASE_URL}${endpoint}`, data);
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.BASE_URL}${endpoint}`);
  }

  // Convenience methods for common API patterns

  getById<T>(endpoint: string, id: number | string): Observable<T> {
    return this.get<T>(`${endpoint}/${id}`);
  }

  updateById<T>(endpoint: string, id: number | string, data: any): Observable<T> {
    return this.put<T>(`${endpoint}/${id}`, data);
  }

  deleteById<T>(endpoint: string, id: number | string): Observable<T> {
    return this.delete<T>(`${endpoint}/${id}`);
  }

  // File upload method
  uploadFile<T>(endpoint: string, file: File, additionalData?: any): Observable<T> {
    const formData = new FormData();
    formData.append('file', file);
    
    if (additionalData) {
      Object.keys(additionalData).forEach(key => {
        formData.append(key, additionalData[key]);
      });
    }

    // Note: Don't set Content-Type header for FormData, let browser set it
    return this.http.post<T>(`${this.BASE_URL}${endpoint}`, formData);
  }

  // Health check method
  healthCheck(): Observable<any> {
    return this.get('/health');
  }

  // Get API base URL for external use
  getBaseUrl(): string {
    return this.BASE_URL;
  }
}

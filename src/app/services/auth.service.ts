import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  age?: number;
  phone?: string;
}

export interface LoginResponse {
  status: string;
  message: string;
  data: {
    user: {
      id: number;
      username: string;
      email: string;
      firstName: string;
      lastName: string;
      profileImageUrl?: string;
      subscriptionType: string;
      totalPoints: number;
      currentStreak: number;
      isEmailVerified: boolean;
    };
    tokens: {
      accessToken: string;
      refreshToken?: string;
      expiresIn: number;
      tokenType: string;
    };
  };
}

export interface ApiResponse<T> {
  status: string;
  message: string;
  data?: T;
  errorCode?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_BASE_URL = environment.apiUrl;
  private readonly TOKEN_KEY = 'access_token';
  private readonly USER_KEY = 'user_data';

  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Check if user is already logged in on service initialization
    this.checkAuthStatus();
  }

  public checkAuthStatus(): void {
    const token = this.getToken();
    const userData = this.getUserData();
    
    console.log('🔍 CHECKING AUTH STATUS');
    console.log('🔍 Token exists:', !!token);
    console.log('🔍 User data exists:', !!userData);
    console.log('🔍 Token expired:', token ? this.isTokenExpired() : 'No token');
    console.log('🔍 Current auth state:', this.isAuthenticatedSubject.value);
    console.log('🔍 Current user state:', this.currentUserSubject.value);
    
    if (token && userData && !this.isTokenExpired()) {
      console.log('✅ Auth status valid - setting user data:', userData);
      this.currentUserSubject.next(userData);
      this.isAuthenticatedSubject.next(true);
    } else {
      console.log('❌ Auth status invalid - clearing data');
      // Only clear if we're not already authenticated (to avoid clearing during login)
      if (!this.isAuthenticatedSubject.value) {
        this.clearAuthData();
      }
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_BASE_URL}/auth/login`, credentials)
      .pipe(
        tap(response => {
          console.log('🔐 AUTH SERVICE: Raw login response:', response);
          console.log('🔐 AUTH SERVICE: Response status:', response.status);
          console.log('🔐 AUTH SERVICE: Response data:', response.data);
          
          if (response.status === 'success' && response.data) {
            console.log('🔐 AUTH SERVICE: Tokens:', response.data.tokens);
            console.log('🔐 AUTH SERVICE: User:', response.data.user);
            console.log('🔐 AUTH SERVICE: Access token:', response.data.tokens?.accessToken);
            
            this.setAuthData(response.data.tokens.accessToken, response.data.user);
            console.log('🔐 AUTH SERVICE: Auth data set successfully');
          } else {
            console.error('🔐 AUTH SERVICE: Invalid response format');
          }
        })
      );
  }

  register(userData: RegisterRequest): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API_BASE_URL}/auth/register`, userData);
  }

  logout(): Observable<ApiResponse<any>> {
    const logoutRequest = { refreshToken: null }; // Your backend expects this
    
    return this.http.post<ApiResponse<any>>(`${this.API_BASE_URL}/auth/logout`, logoutRequest)
      .pipe(
        tap(() => {
          this.clearAuthData();
          this.router.navigate(['/login']);
        })
      );
  }

  forgotPassword(email: string): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.API_BASE_URL}/auth/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.API_BASE_URL}/auth/reset-password`, {
      token,
      newPassword
    });
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }

  getUserData(): any {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem(this.USER_KEY);
      return userData ? JSON.parse(userData) : null;
    }
    return null;
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  private setAuthData(token: string, user: any): void {
    console.log('🔐 SET_AUTH_DATA: Setting token:', token);
    console.log('🔐 SET_AUTH_DATA: Setting user:', user);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.TOKEN_KEY, token);
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
      console.log('🔐 SET_AUTH_DATA: Stored in localStorage');
      
      // Verify storage was successful
      const storedUser = localStorage.getItem(this.USER_KEY);
      console.log('🔐 SET_AUTH_DATA: Verification - stored user:', storedUser);
    }
    
    // Update subjects immediately and ensure they're set in the correct order
    this.currentUserSubject.next(user);
    this.isAuthenticatedSubject.next(true);
    
    console.log('🔐 SET_AUTH_DATA: Updated subjects - Auth: true, User:', user?.firstName || 'null');
    console.log('🔐 SET_AUTH_DATA: Current subject values - Auth:', this.isAuthenticatedSubject.value, 'User:', this.currentUserSubject.value?.firstName || 'null');
  }

  private clearAuthData(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
    }
    
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  private isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp < currentTime;
    } catch (error) {
      return true;
    }
  }

  // Helper method to get authorization header
  getAuthHeaders(): { [key: string]: string } {
    const token = this.getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }
}

import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  // Skip adding JWT token for auth endpoints
  const isAuthEndpoint = req.url.includes('/auth/');
  const isHealthEndpoint = req.url.includes('/health/');
  
  console.log('🔍 AUTH INTERCEPTOR: Request to:', req.url);
  console.log('🔍 AUTH INTERCEPTOR: Is auth endpoint:', isAuthEndpoint);
  
  // Clone the request and add the authorization header if token exists and not auth endpoint
  let authReq = req;
  if (!isAuthEndpoint && !isHealthEndpoint) {
    const authToken = authService.getToken();
    console.log('🔍 AUTH INTERCEPTOR: Token available:', !!authToken);
    
    if (authToken) {
      authReq = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${authToken}`)
      });
      console.log('✅ AUTH INTERCEPTOR: Added Authorization header');
    } else {
      console.log('❌ AUTH INTERCEPTOR: No token available');
    }
  } else {
    console.log('⏭️ AUTH INTERCEPTOR: Skipping auth for public endpoint');
  }

  // Handle the request and catch errors
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      console.log('💥 AUTH INTERCEPTOR: HTTP Error:', error.status, error.message);
      
      // Handle 401 Unauthorized errors
      if (error.status === 401) {
        console.log('🚫 AUTH INTERCEPTOR: 401 Unauthorized - logging out');
        // Token is invalid or expired, logout user
        authService.logout().subscribe({
          next: () => {
            console.log('Logged out due to unauthorized access');
            router.navigate(['/login']);
          },
          error: (logoutError) => {
            // Even if logout fails, clear local data and redirect
            console.error('Logout failed:', logoutError);
            router.navigate(['/login']);
          }
        });
      }

      // Handle 403 Forbidden errors
      if (error.status === 403) {
        console.error('Access forbidden - insufficient permissions');
      }

      // Handle network errors
      if (error.status === 0) {
        console.error('Network error - check if backend is running');
      }

      return throwError(() => error);
    })
  );
};

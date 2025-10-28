import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/challenges', pathMatch: 'full' },
  { 
    path: 'login', 
    loadComponent: () => import('./components/auth/login.component').then(m => m.LoginComponent)
  },
  { 
    path: 'register', 
    loadComponent: () => import('./components/auth/register.component').then(m => m.RegisterComponent)
  },
  { 
    path: 'challenges', 
    loadComponent: () => import('./components/challenge-list/challenge-list.component').then(m => m.ChallengeListComponent)
  },
  { 
    path: 'challenges/create', 
    loadComponent: () => import('./components/challenge-form/challenge-form.component').then(m => m.ChallengeFormComponent),
    canActivate: [AuthGuard]
  },
  { 
    path: 'challenges/edit/:id', 
    loadComponent: () => import('./components/challenge-form/challenge-form.component').then(m => m.ChallengeFormComponent),
    canActivate: [AuthGuard]
  },
  { 
    path: 'challenges/:id', 
    loadComponent: () => import('./components/challenge-detail-with-tasks/challenge-detail-with-tasks.component').then(m => m.ChallengeDetailWithTasksComponent)
  },
  { 
    path: 'challenges/:id/start', 
    loadComponent: () => import('./components/challenge-session/challenge-session.component').then(m => m.ChallengeSessionComponent),
    canActivate: [AuthGuard]
  },
  { 
    path: 'challenges/:id/sessions', 
    loadComponent: () => import('./components/session/session-management.component').then(m => m.SessionManagementComponent),
    canActivate: [AuthGuard]
  },
  { 
    path: 'enrolled', 
    loadComponent: () => import('./components/enrolled-challenges/enrolled-challenges.component').then(m => m.EnrolledChallengesComponent),
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '/challenges' }
];

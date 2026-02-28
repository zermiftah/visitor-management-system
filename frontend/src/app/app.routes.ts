import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'dashboard-visitor',
    loadComponent: () => import('./features/dashboard/main-dashboard.component').then(m => m.MainDashboardComponent)
  },
  {
    path: 'visitor-list',
    loadComponent: () => import('./features/visitor-list/visitor-list.component').then(m => m.VisitorListComponent)
  },
  {
    path: 'visitor-request-form',
    loadComponent: () => import('./features/visitor-request-form/visitor-request-form.component').then(m => m.VisitorRequestFormComponent)
  },
  {
    path: 'visitor-request-form-security',
    loadComponent: () => import('./features/visitor-request-form/visitor-request-form.component').then(m => m.VisitorRequestFormComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];

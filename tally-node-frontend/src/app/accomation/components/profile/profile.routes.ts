import { Routes } from '@angular/router';

export const profileRoutes: Routes = [
  {
    path: 'my-profile',
    loadComponent: () => import('./my-profile/my-profile.component').then((m) => m.MyProfileComponent)
  },
  {
    path: 'my-plan',
    loadComponent: () => import('./my-plan/my-plan.component').then((m) => m.MyPlanComponent)
  },

  { path: '**', redirectTo: '/notfound' }
];

import { Routes } from '@angular/router';

export const authRoutes: Routes = [
  // {
  //   path: "error",
  //   loadChildren: () =>
  //     import("./error/error.module").then((m) => m.ErrorModule),
  // },
  // {
  //   path: "access",
  //   loadChildren: () =>
  //     import("./access/access.module").then((m) => m.AccessModule),
  // },
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'registration',
    loadComponent: () => import('./register/register.component').then((m) => m.RegisterComponent)
  },

  { path: '**', redirectTo: '/notfound' }
];

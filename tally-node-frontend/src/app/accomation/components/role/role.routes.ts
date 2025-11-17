import { Routes } from '@angular/router';

export const roleRoutes: Routes = [
  {
    path: 'add-role',
    loadComponent: () => import('./role-crud/add-edit-role/add-edit-role.component').then((m) => m.AddEditRoleComponent)
  },
  {
    path: 'roles',
    loadComponent: () => import('./role-crud/list-role/list-role.component').then((m) => m.ListRoleComponent)
  },
  {
    path: 'role-allocation',
    loadComponent: () => import('./role-allocation/role-allocation.component').then((m) => m.RoleAllocationComponent)
  },

  { path: '**', redirectTo: '/notfound' }
];

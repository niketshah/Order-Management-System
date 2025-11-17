import { Routes } from '@angular/router';
// import { AppLayout } from './app/layout/core/app.layout';
export const superAdminRoutes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

  { path: 'dashboard', loadComponent: () => import('./components/sa-dashboard/sa-dashboard.component').then((x) => x.SaDashboardComponent) },
  { path: 'plan', loadComponent: () => import('./components/sa-plan-crud/sa-plan-crud.component').then((x) => x.SaPlanCrudComponent) },
  { path: 'roles', loadComponent: () => import('./components/roles/roles.component').then((x) => x.RolesComponent) },
  { path: 'operations', loadComponent: () => import('./components/operations/operations.component').then((x) => x.OperationsComponent) },
  { path: 'modules', loadComponent: () => import('./components/modules/modules.component').then((x) => x.ModulesComponent) },
  { path: 'organizations', loadComponent: () => import('./components/manage-org-credit/manage-org-credit.component').then((x) => x.ManageOrgCreditComponent) },
  { path: 'users', loadComponent: () => import('./components/admin-users/admin-users.component').then((x) => x.AdminUsersComponent) },
  { path: 'agent-code', loadComponent: () => import('./components/agent-code/agent-code.component').then((x) => x.AgentCodeComponent) },
  { path: 'admin-roles', loadComponent: () => import('./components/admin-roles/admin-roles.component').then((x) => x.AdminRolesComponent) },
  { path: 'xml', loadComponent: () => import('./components/admin-xml/admin-xml.component').then((x) => x.AdminXmlComponent) },
  { path: 'leads', loadComponent: () => import('./components/leads/leads.component').then((x) => x.LeadsComponent) },
  {
    path: 'reports',
    loadChildren: () => import('./components/admin-reports/reports.routes').then((x) => x.reportsRoutes)
  }
];

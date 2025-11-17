import { Routes } from '@angular/router';

export const expenseApprovalRoutes: Routes = [
  {
    path: 'inbox',
    loadComponent: () => import('./inbox/inbox.component').then((m) => m.InboxComponent)
  },
  {
    path: 'category-management',
    loadComponent: () => import('./manage-category/manage-category.component').then((m) => m.ManageCategoryComponent)
  },
  {
    path: 'rule-management',
    loadComponent: () => import('./manage-rule/manage-rule.component').then((m) => m.ManageRuleComponent)
  },
  {
    path: 'rule-management-v2',
    loadComponent: () => import('./manage-rule-v2/manage-rule-v2.component').then((m) => m.ManageRuleV2Component)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./expense-approval-dashboard/expense-approval-dashboard.component').then((m) => m.ExpenseApprovalDashboardComponent)
  },
  { path: '**', redirectTo: '/notfound' }
];

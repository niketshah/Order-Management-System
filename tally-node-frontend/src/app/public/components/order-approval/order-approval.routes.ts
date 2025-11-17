import { Routes } from '@angular/router';

export const orderApprovalRoutes: Routes = [
  { path: '', redirectTo: 'list', pathMatch: 'full' },
  {
    path: 'list',
    loadComponent: () => import('./inbox/inbox.component').then((m) => m.InboxComponent)
  },
  {
    path: 'order-approval-transaction/:orderApprovalId',
    loadComponent: () => import('./edit-order-approval/edit-order-approval.component').then((m) => m.EditOrderApprovalComponent)
  },
  {
    path: 'order-approval-transaction',
    loadComponent: () => import('./add-order-approval/add-order-approval.component').then((m) => m.AddOrderApprovalComponent)
  },

  { path: '**', redirectTo: '/notfound' }
];

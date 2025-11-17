import { Routes } from '@angular/router';

export const salesRoutes: Routes = [
  {
    path: 'list/:type',
    loadComponent: () => import('./inbox-wrapper/inbox-wrapper.component').then((m) => m.InboxWrapperComponent)
  },
  {
    path: 'sales-transaction/:salesId',
    loadComponent: () => import('./edit-sale/edit-sale.component').then((m) => m.EditSaleComponent)
  },
  {
    path: 'sales-transaction',
    loadComponent: () => import('./add-sale/add-sale.component').then((m) => m.AddSaleComponent)
  },
  { path: '**', redirectTo: '/notfound' }
];

import { Routes } from '@angular/router';

export const quotationRoutes: Routes = [
  {
    path: 'list',
    loadComponent: () => import('./quotation-inbox/quotation-inbox.component').then((m) => m.QuotationInboxComponent)
  },
  {
    path: 'quotation-transaction/:quotationId',
    loadComponent: () => import('./edit-quotation/edit-quotation.component').then((m) => m.EditQuotationComponent)
  },
  {
    path: 'quotation-transaction',
    loadComponent: () => import('./add-quotation/add-quotation.component').then((m) => m.AddQuotationComponent)
  },
  { path: '**', redirectTo: '/notfound' }
];

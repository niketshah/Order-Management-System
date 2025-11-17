import { Routes } from '@angular/router';

export const invoiceRoutes: Routes = [
  {
    path: 'list',
    loadComponent: () => import('./inbox-wrapper/inbox-wrapper.component').then((m) => m.InboxWrapperComponent)
  },
  {
    path: 'invoice-transaction',
    loadComponent: () => import('./add-invoice/add-invoice.component').then((m) => m.AddInvoiceComponent)
  },
  {
    path: 'invoice-transaction/:id',
    loadComponent: () => import('./edit-invoice/edit-invoice.component').then((m) => m.EditInvoiceComponent)
    // children: [
    //   {
    //     path: 'e-way-bill',
    //     loadComponent: () => import('./invoice-sub-components/eway-bill/eway-bill.component').then((m) => m.EwayBillComponent)
    //   }
    // ]
  }
];

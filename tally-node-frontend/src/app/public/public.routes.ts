import { Routes } from '@angular/router';
import { authGuard } from '../accomation/guard/auth.guard';
export const publicRoutes: Routes = [
  { path: '', redirectTo: 'stock-list', pathMatch: 'full' },
  {
    path: 'stock-list',
    canActivate: [authGuard],
    loadComponent: () => import('./components/stock-list/stock-list.component').then((x) => x.StockListComponent)
  },
  { path: 'order-approval', canActivate: [authGuard], loadChildren: () => import('./components/order-approval/order-approval.routes').then((m) => m.orderApprovalRoutes) }
];

import { Routes } from '@angular/router';

export const expenseRoutes: Routes = [
  {
    path: 'list/:type',
    loadComponent: () => import('./inbox-wrapper/inbox-wrapper.component').then((m) => m.InboxWrapperComponent)
  },
  {
    path: 'expense-transaction/:expenseId',
    loadComponent: () => import('./edit-expense/edit-expense.component').then((m) => m.EditExpenseComponent)
  },
  {
    path: 'expense-transaction',
    loadComponent: () => import('./add-expense/add-expense.component').then((m) => m.AddExpenseComponent)
  },

  { path: '**', redirectTo: '/notfound' }
];

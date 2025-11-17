import { Routes } from '@angular/router';

export const bankRoutes: Routes = [
  {
    path: 'manage-bank',
    loadComponent: () => import('./manage-bank/manage-bank.component').then((m) => m.ManageBankComponent)
  },
  {
    path: 'manage-rule',
    loadComponent: () => import('./manage-rule/manage-rule.component').then((m) => m.ManageRuleComponent)
  },
  {
    path: ':type',
    loadComponent: () => import('./bank-inbox/bank-inbox.component').then((m) => m.BankInboxComponent)
  },

  { path: '**', redirectTo: '/notfound' }
];

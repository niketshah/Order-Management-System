import { Routes } from '@angular/router';
export const reportsRoutes: Routes = [
  { path: 'installations', loadComponent: () => import('./installation-report/installation-report.component').then((x) => x.InstallationReportComponent) },
  { path: 'company-info', loadComponent: () => import('./company-info-report/company-info-report.component').then((x) => x.CompanyInfoReportComponent) },
  { path: 'user-info', loadComponent: () => import('./user-info-report/user-info-report.component').then((x) => x.UserInfoReportComponent) },
  { path: 'subscriptions', loadComponent: () => import('./subscriptions-report/subscriptions-report.component').then((x) => x.SubscriptionsReportComponent) },
  { path: 'usage', loadComponent: () => import('./usage-report/usage-report.component').then((x) => x.UsageReportComponent) }
];

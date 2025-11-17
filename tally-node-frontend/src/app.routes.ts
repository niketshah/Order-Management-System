import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/core/app.layout';
import { authGuard } from './app/accomation/guard/auth.guard';
import { LoginComponent } from './app/accomation/components/auth/login/login.component';
import { loginGuard } from './app/accomation/guard/login.guard';
import { checkPlanGuard } from './app/accomation/guard/check-plan.guard';
import { selectCompanyGuard } from './app/accomation/guard/select-company.guard';
import { AppAdminLayout } from './app/layout/core/app.admin-layout';
import { adminAuthGuard } from './app/super-admin/guard/admin-auth.guard';
import { AppPublicLayout } from './app/layout/core/app.public-layout';
import { LedgerMasterAccessComponent } from './app/public/components/ledger-master-access/ledger-master-access.component';
// import { Notfound } from './app/pages/notfound/notfound';

export const appRoutes: Routes = [
  { path: '', component: LoginComponent, canActivate: [loginGuard] },
  {
    path: '',
    component: AppLayout,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: '/login', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./app/accomation/components/dashboard/dashboard.component').then((m) => m.DashboardComponent)
      },
      {
        path: 'invoice-upload',
        loadComponent: () => import('./app/accomation/components/invoice-upload/invoice-upload.component').then((m) => m.InvoiceUploadComponent)
      },
      {
        path: 'role',
        canActivate: [checkPlanGuard],
        loadChildren: () => import('./app/accomation/components/role/role.routes').then((m) => m.roleRoutes)
      },
      {
        path: 'company/manage-company',
        canActivate: [checkPlanGuard],
        loadComponent: () => import('./app/accomation/components/company/company-crud/company-crud.component').then((m) => m.CompanyCrudComponent)
      },
      {
        path: 'business/manage-business',
        canActivate: [checkPlanGuard],
        loadComponent: () => import('./app/accomation/components/business/business-crud/business-crud.component').then((m) => m.BusinessCrudComponent)
      },
      {
        path: 'accountant/allocations',
        canActivate: [checkPlanGuard],
        loadComponent: () => import('./app/accomation/components/accountant/accountant-crud/accountant-crud.component').then((m) => m.AccountantCrudComponent)
      },
      {
        path: 'manage-user/manage-users',
        canActivate: [checkPlanGuard],
        loadComponent: () => import('./app/accomation/components/manage-users/list-manage-users/list-manage-users.component').then((m) => m.ListManageUsersComponent)
      },
      {
        path: 'sales',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadChildren: () => import('./app/accomation/components/sales/sales.routes').then((m) => m.salesRoutes)
      },
      {
        path: 'expense',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadChildren: () => import('./app/accomation/components/expense/expense.routes').then((m) => m.expenseRoutes)
      },
      {
        path: 'expense-approval',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadChildren: () => import('./app/accomation/components/expense-approval/expense-approval.routes').then((m) => m.expenseApprovalRoutes)
      },
      {
        path: 'profile',
        loadChildren: () => import('./app/accomation/components/profile/profile.routes').then((m) => m.profileRoutes)
      },
      {
        path: 'plan/upgrade-plan',
        loadComponent: () => import('./app/accomation/components/plans/upgrade-plan/upgrade-plan.component').then((m) => m.UpgradePlanComponent)
      },
      {
        path: 'bank',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadChildren: () => import('./app/accomation/components/bank/bank.route').then((m) => m.bankRoutes)
      },
      {
        path: 'audit-log',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadComponent: () => import('./app/accomation/components/audit-logs-ex/audit-logs-ex.component').then((m) => m.AuditLogsExComponent)
      },
      {
        path: 'invoice',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadChildren: () => import('./app/accomation/components/invoice/invoice.routes').then((m) => m.invoiceRoutes)
      },
      {
        path: 'quotation',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadChildren: () => import('./app/accomation/components/quotation/quotation.routes').then((m) => m.quotationRoutes)
      },
      {
        path: 'my-documents',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadComponent: () => import('./app/accomation/components/my-documents/my-documents.component').then((m) => m.MyDocumentsComponent)
      },
      {
        path: 'master-data',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadChildren: () => import('./app/accomation/components/masterData/masterData.routes').then((m) => m.masterDataRoutes)
      },
      {
        path: 'sap',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadChildren: () => import('./app/accomation/components/sap/sap.routes').then((m) => m.sapRoutes)
      },
      {
        path: 'order-approval',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadChildren: () => import('./app/public/components/order-approval/order-approval.routes').then((m) => m.orderApprovalRoutes)
      },
      {
        path: 'order-stock-master',
        canActivate: [checkPlanGuard, selectCompanyGuard],
        loadComponent: () => import('./app/accomation/components/order-stock-master/order-stock-master.component').then((m) => m.OrderStockMasterComponent)
      }
    ]
  },
  {
    path: '',
    component: AppAdminLayout,
    canActivate: [adminAuthGuard],
    children: [{ path: 'super-admin', loadChildren: () => import('./app/super-admin/super-admin.routes').then((m) => m.superAdminRoutes) }]
  },
  {
    path: 'auth',
    loadChildren: () => import('./app/accomation/components/auth/auth.routes').then((m) => m.authRoutes)
  },
  {
    path: 'publicAuth',
    canActivate: [loginGuard],
    component: LedgerMasterAccessComponent
  },
  {
    path: 'public',
    component: AppPublicLayout,
    loadChildren: () => import('./app/public/public.routes').then((m) => m.publicRoutes)
  }
];

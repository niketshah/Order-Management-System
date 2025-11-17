import { Injectable } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ESalesListType } from '../../shared/models/sales.model';
import { EBankListType } from '../../shared/models/bank.model';
import { EExpenseListType } from '../../shared/models/expense.model';
import { ERoleModules } from '../../shared/models/common.model';

@Injectable({
  providedIn: 'root'
})
export class LayoutSidebarService {
  menuConfig: MenuItem[] = [
    {
      items: [
        {
          label: 'Dashboard',
          icon: 'pi pi-home',
          data: { breadcrumb: 'Dashboard' },
          routerLink: ['/dashboard'],
          permission: 'Dashboard',
          id: '1',
          items: [
            {
              label: 'User data/CA',
              icon: 'pi pi-chart-bar',
              data: { breadcrumb: 'User data/CA' },
              routerLink: ['/dashboard'],
              permission: 'User data/CA',
              id: '2'
            },
            {
              label: 'Invoice Upload',
              icon: 'pi pi-receipt',
              data: { breadcrumb: 'Invoice Upload' },
              routerLink: ['/invoice-upload'],
              permission: 'Dashboard Invoice Upload',
              id: '2.1'
            }
          ]
        },
        {
          label: 'Manage',
          icon: 'pi pi-warehouse',
          data: { breadcrumb: 'Manage' },
          routerLink: ['/business'],
          permission: 'Business',
          id: '3',
          items: [
            {
              label: 'Manage Company',
              icon: 'pi pi-fw pi-building',
              data: { breadcrumb: 'Manage Company' },
              routerLink: ['/company/manage-company'],
              permission: 'Manage Company',
              id: '4'
            },
            {
              label: 'Manage Business User',
              icon: 'pi pi-fw pi-building',
              data: { breadcrumb: 'Manage Business' },
              routerLink: ['/business/manage-business'],
              permission: 'Manage Business',
              id: '5'
            },
            {
              label: 'Allocate Accountant',
              icon: 'pi pi-fw pi-building',
              data: { breadcrumb: 'Allocate Accountant' },
              routerLink: ['/accountant/allocations'],
              permission: 'Allocate Accountant',
              id: '6'
            },
            {
              label: 'Manage User',
              icon: 'pi pi-fw pi-building',
              data: { breadcrumb: 'Manage User' },
              routerLink: ['/manage-user/manage-users'],
              permission: ERoleModules.MANAGE_USER,
              id: '650'
            }
          ]
        },
        {
          label: 'Quotation',
          icon: 'pi pi-receipt',
          data: { breadcrumb: 'Quotation' },
          routerLink: ['/quotation'],
          permission: 'Quotation',
          id: '61',
          items: [
            {
              label: 'Quotation Inbox',
              icon: 'pi pi-inbox',
              data: { breadcrumb: 'Inbox' },
              routerLink: ['/quotation/list'],
              permission: 'Quotation Inbox',
              id: '62'
            }
          ]
        },
        {
          label: 'Invoice',
          icon: 'pi pi-receipt',
          data: { breadcrumb: 'Invoice' },
          routerLink: ['/invoice'],
          permission: 'Invoice',
          id: '63',
          items: [
            {
              label: 'Invoice Inbox',
              icon: 'pi pi-inbox',
              data: { breadcrumb: 'Inbox' },
              routerLink: ['/invoice/list'],
              permission: 'Invoice Inbox',
              id: '64'
            }
          ]
        },
        {
          label: 'Sales',
          icon: 'pi pi-shop',
          data: { breadcrumb: 'Sales' },
          routerLink: [],
          permission: 'Sales',
          id: '7',
          items: [
            {
              label: 'Inbox',
              icon: 'pi pi-inbox',
              data: { breadcrumb: 'Inbox' },
              routerLink: [`sales/list/${ESalesListType.INBOX}`],
              permission: 'Sales Inbox',
              id: '8'
            },
            {
              label: 'Review',
              icon: 'pi pi-user-edit',
              data: { breadcrumb: 'Review' },
              routerLink: [`sales/list/${ESalesListType.REVIEW}`],
              permission: 'Sales Review',
              id: '9'
            },
            {
              label: 'Archive',
              icon: 'pi pi-verified',
              data: { breadcrumb: 'Archive' },
              routerLink: [`sales/list/${ESalesListType.ARCHIVE}`],
              permission: 'Sales Archive',
              id: '10'
            }
          ]
        },
        {
          label: 'Purchase/Expense',
          icon: 'pi pi-money-bill',
          data: { breadcrumb: 'Purchase/Expense' },
          routerLink: ['/expense'],
          permission: 'Expense',
          id: '11',
          items: [
            {
              label: 'Inbox',
              icon: 'pi pi-inbox',
              data: { breadcrumb: 'Inbox' },
              routerLink: [`/expense/list/${EExpenseListType.INBOX}`],
              permission: 'Expense Inbox',
              id: '12'
            },
            {
              label: 'Review',
              icon: 'pi pi-user-edit',
              data: { breadcrumb: 'Review' },
              routerLink: [`/expense/list/${EExpenseListType.REVIEW}`],
              permission: 'Expense Review',
              id: '13'
            },
            {
              label: 'Archive',
              icon: 'pi pi-verified',
              data: { breadcrumb: 'Archive' },
              routerLink: [`/expense/list/${EExpenseListType.ARCHIVE}`],
              permission: 'Expense Archive',
              id: '14'
            }
          ]
        },
        {
          label: 'Bank',
          icon: 'pi pi-building-columns',
          data: { breadcrumb: 'Bank' },
          routerLink: ['/bank'],
          permission: 'Bank',
          id: '15',
          items: [
            {
              label: 'Manage Bank',
              icon: 'pi pi-book',
              data: { breadcrumb: 'Manage Bank' },
              routerLink: ['/bank/manage-bank'],
              permission: 'Bank Inbox',
              id: '16'
            },
            {
              label: 'Manage Rule',
              icon: 'pi pi-fw pi-building',
              data: { breadcrumb: 'Manage Rule' },
              routerLink: ['/bank/manage-rule'],
              permission: 'Bank Inbox',
              id: '17'
            },
            {
              label: 'Inbox',
              icon: 'pi pi-inbox',
              data: { breadcrumb: 'Inbox' },
              routerLink: [`bank/${EBankListType.INBOX}`],
              permission: 'Bank Inbox',
              id: '18'
            },
            {
              label: 'Review',
              icon: 'pi pi-user-edit',
              data: { breadcrumb: 'Review' },
              routerLink: [`bank/${EBankListType.REVIEW}`],
              permission: 'Bank Review',
              id: '19'
            },
            {
              label: 'Archive',
              icon: 'pi pi-verified',
              data: { breadcrumb: 'Archive' },
              routerLink: [`bank/${EBankListType.ARCHIVE}`],
              permission: 'Bank Archive',
              id: '20'
            }
          ]
        },
        {
          label: 'Role Management',
          icon: 'pi pi-users',
          data: { breadcrumb: 'Role Management' },
          routerLink: ['/role'],
          permission: 'Role Management',
          id: '21',
          items: [
            {
              label: 'Manage Roles',
              icon: 'pi pi-user-plus',
              data: { breadcrumb: 'Manage Roles' },
              routerLink: ['/role/roles'],
              permission: 'Manage Roles',
              id: '22'
            },
            {
              label: 'Manage User Permission',
              icon: 'pi pi-sitemap',
              data: { breadcrumb: 'Manage User Permission' },
              routerLink: ['/role/role-allocation'],
              permission: 'Manage User Permission',
              id: '23'
            }
          ]
        },
        {
          label: 'My Documents',
          icon: 'pi pi-folder-plus',
          data: { breadcrumb: 'My Documents' },
          routerLink: ['/my-documents'],
          permission: 'My Documents',
          id: '24'
        },
        {
          label: 'Master Data',
          icon: 'pi pi-th-large',
          data: { breadcrumb: 'Master Data' },
          routerLink: ['/master-data'],
          permission: 'Master Data',
          id: '25',
          items: [
            {
              label: 'Party Ledger',
              icon: 'pi pi-receipt',
              data: { breadcrumb: 'Master Data' },
              routerLink: ['/master-data/party-ledger'],
              permission: 'Master Data',
              id: '26'
            },
            {
              label: 'Stock Ledger',
              icon: 'pi pi-receipt',
              data: { breadcrumb: 'Master Data' },
              routerLink: ['/master-data/stock-ledger'],
              permission: 'Master Data',
              id: '27'
            }
          ]
        },
        {
          label: 'Expense Approval',
          icon: 'pi pi-money-bill',
          data: { breadcrumb: 'Expense Approval' },
          routerLink: ['/expense-approval'],
          permission: 'Expense Approval',
          id: '30',
          items: [
            {
              label: 'Dashboard',
              icon: 'pi pi-fw pi-home',
              routerLink: ['expense-approval/dashboard'],
              permission: ERoleModules.EXPENSE_APPROVAL_INBOX,
              id: '31'
            },
            {
              label: 'Manage Category & Rule',
              icon: 'pi pi-verified',
              routerLink: ['expense-approval/rule-management-v2'],
              permission: ERoleModules.EXPENSE_APPROVAL_MANAGE_RULE,
              id: '34'
            },
            {
              label: 'Inbox',
              icon: 'pi pi-inbox',
              routerLink: ['expense-approval/inbox'],
              permission: ERoleModules.EXPENSE_APPROVAL_INBOX,
              id: '32'
            }
            // {
            //   label: 'Manage Category',
            //   icon: 'pi pi-microsoft',
            //   routerLink: ['expense-approval/category-management'],
            //   permission: ERoleModules.EXPENSE_APPROVAL_MANAGE_CATEGORY,
            //   id: '32'
            // },
            // {
            //   label: 'Manage Rule',
            //   icon: 'pi pi-verified',
            //   routerLink: ['expense-approval/rule-management'],
            //   permission: ERoleModules.EXPENSE_APPROVAL_MANAGE_RULE,
            //   id: '33'
            // },
          ]
        },
        {
          label: 'Master Mapping',
          icon: 'pi pi-sitemap',
          data: { breadcrumb: 'Master Data' },
          routerLink: ['/master-data'],
          permission: 'Master Data',
          id: '28',
          items: [
            {
              label: 'Branch Master Mapping',
              icon: 'pi pi-receipt',
              data: { breadcrumb: 'Master Data' },
              routerLink: ['/sap/mapping-master'],
              permission: 'Master Data',
              id: '29'
            }
          ]
        },
        {
          label: 'Order Approval',
          icon: 'pi pi-shop',
          data: { breadcrumb: 'Order Approval' },
          routerLink: ['/order-approval'],
          permission: 'Order Approval',
          id: '30',
          items: [
            {
              label: 'Order Approval Inbox',
              icon: 'pi pi-receipt',
              data: { breadcrumb: 'Order Approval Inbox' },
              routerLink: ['/order-approval/list'],
              permission: 'Order Approval Inbox',
              id: '31'
            }
          ]
        },
        {
          label: 'Order Stock Master',
          icon: 'pi pi-shop',
          data: { breadcrumb: 'Order Approval' },
          routerLink: ['/order-stock-master'],
          permission: 'Master Data',
          id: '300'
        }
      ]
    }
  ];

  adminMenuConfig: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: 'pi pi-fw pi-home',
      routerLink: ['super-admin/dashboard'],
      permission: 'dashboard',
      id: '1'
    },
    {
      label: 'Utilities',
      icon: 'pi pi-cog',
      id: '2',
      items: [
        {
          label: 'Operations',
          icon: 'pi pi-hammer',
          routerLink: ['super-admin/operations'],
          permission: 'operations',
          id: '3'
        },
        {
          label: 'Modules',
          icon: 'pi pi-th-large',
          routerLink: ['super-admin/modules'],
          permission: 'modules',
          id: '4'
        },
        {
          label: 'Roles',
          icon: 'pi pi-id-card',
          routerLink: ['super-admin/roles'],
          permission: 'role',
          id: '5'
        },
        {
          label: 'Manage XMl',
          icon: 'pi pi-file-edit',
          routerLink: ['super-admin/xml'],
          permission: 'manage_xml',
          id: '6'
        },
        {
          label: 'plans',
          icon: 'pi pi-wallet',
          routerLink: ['super-admin/plan'],
          permission: 'plan',
          id: '7'
        }
      ]
    },
    {
      label: 'Organizations',
      icon: 'pi pi-building',
      routerLink: ['super-admin/organizations'],
      permission: 'organization',
      id: '8'
    },
    {
      label: 'Admin Roles',
      icon: 'pi pi-id-card',
      permission: 'admin_roles',
      routerLink: ['super-admin/admin-roles'],
      id: '9'
    },
    {
      label: 'Admin Users',
      icon: 'pi pi-users',
      permission: 'admin_users',
      routerLink: ['super-admin/users'],
      id: '10'
    },
    {
      label: 'Agent Code',
      icon: 'pi pi-qrcode',
      permission: 'agent_code',
      routerLink: ['super-admin/agent-code'],
      id: '11'
    },
    {
      label: 'Admin Reports',
      icon: 'pi pi-flag',
      routerLink: ['super-admin/reports/installations'],
      permission: 'reports',
      id: '12',
      items: [
        {
          label: 'Installations',
          data: { breadcrumb: 'Installations' },
          icon: 'pi pi-box',
          routerLink: ['super-admin/reports/installations'],
          id: '13'
        },
        {
          label: 'Company Info',
          data: { breadcrumb: 'company info' },
          icon: 'pi pi-question-circle',
          routerLink: ['super-admin/reports/company-info'],
          id: '14'
        },
        {
          label: 'User Info',
          data: { breadcrumb: 'user info' },
          icon: 'pi pi-id-card',
          routerLink: ['super-admin/reports/user-info'],
          id: '15'
        },
        {
          label: 'Subscriptions',
          data: { breadcrumb: 'subscriptions' },
          icon: 'pi pi-sparkles',
          routerLink: ['super-admin/reports/subscriptions'],
          id: '16'
        },
        {
          label: 'Usage',
          data: { breadcrumb: 'usage' },
          icon: 'pi pi-chart-bar',
          routerLink: ['super-admin/reports/usage'],
          id: '17'
        }
      ]
    },
    {
      label: 'Leads',
      icon: 'pi pi-crown',
      routerLink: ['super-admin/leads'],
      permission: 'organization',
      id: '18'
    }
  ];

  publicMenuConfig: MenuItem[] = [
    {
      label: 'Stock Master',
      icon: 'pi pi-receipt',
      routerLink: ['stock-list'],
      id: '1'
    },
    {
      label: 'Orders',
      icon: 'pi pi-shop',
      routerLink: ['order-approval'],
      id: '2'
    }
  ];
}

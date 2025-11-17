import { LookupMasterDataConstant } from 'src/common/constants/lookup-master-data.constant';
import { EAdminModules, EAdminOperations, EPlanType, ERoleModules, ERoleOperations, EUserTypes } from 'src/common/utilities/db.utils';

export const MasterAdminPermissions = {
  [EAdminModules.DASHBOARD]: [EAdminOperations.ENABLE],
  [EAdminModules.OPERATIONS]: [EAdminOperations.ENABLE, EAdminOperations.ADD, EAdminOperations.EDIT, EAdminOperations.DELETE],
  [EAdminModules.MODULES]: [EAdminOperations.ENABLE, EAdminOperations.ADD, EAdminOperations.EDIT, EAdminOperations.DELETE],
  [EAdminModules.PLANS]: [EAdminOperations.ENABLE, EAdminOperations.ADD, EAdminOperations.EDIT],
  [EAdminModules.ROLES]: [EAdminOperations.ENABLE, EAdminOperations.EDIT],
  [EAdminModules.ADMIN_USERS]: [EAdminOperations.ENABLE, EAdminOperations.ADD, EAdminOperations.EDIT, EAdminOperations.DELETE],
  [EAdminModules.ADMIN_ROLES]: [EAdminOperations.ENABLE, EAdminOperations.ADD, EAdminOperations.EDIT, EAdminOperations.DELETE],
  [EAdminModules.AGENT_CODE]: [EAdminOperations.ENABLE, EAdminOperations.ADD, EAdminOperations.EDIT, EAdminOperations.DELETE],
  [EAdminModules.ORGANIZATION]: [EAdminOperations.ENABLE, EAdminOperations.EDIT],
  [EAdminModules.MANAGE_XML]: [EAdminOperations.ENABLE, EAdminOperations.UPLOAD, EAdminOperations.DOWNLOAD],
  [EAdminModules.REPORTS]: [EAdminOperations.ENABLE],
  [EAdminModules.LEADS]: [EAdminOperations.ENABLE],
};

export const MasterAgentPermissions = {
  [EAdminModules.DASHBOARD]: [EAdminOperations.ENABLE],
  [EAdminModules.ADMIN_USERS]: [EAdminOperations.ENABLE, EAdminOperations.ADD, EAdminOperations.EDIT, EAdminOperations.DELETE],
  [EAdminModules.ADMIN_ROLES]: [EAdminOperations.ENABLE, EAdminOperations.ADD, EAdminOperations.EDIT, EAdminOperations.DELETE],
  [EAdminModules.AGENT_CODE]: [EAdminOperations.ENABLE, EAdminOperations.ADD, EAdminOperations.EDIT, EAdminOperations.DELETE],
  [EAdminModules.ORGANIZATION]: [EAdminOperations.ENABLE],
  [EAdminModules.REPORTS]: [EAdminOperations.ENABLE],
  [EAdminModules.LEADS]: [EAdminOperations.ENABLE],
};

export const allAdminPermissions = Object.entries(MasterAdminPermissions).map(([module, operations]) => ({
  module: module as EAdminModules,
  operations,
}));
export const allAgentPermissions = Object.entries(MasterAgentPermissions).map(([module, operations]) => ({
  module: module as EAdminModules,
  operations,
}));

export const data = {
  user: {
    displayName: 'Default',
    email: 'default@gmail.com',
    organization: 'Accomation',
    userType: EUserTypes.SUPER_ADMIN,
  },
  system: {
    displayName: 'System',
    email: 'system@gmail.com',
    organization: 'Accomation',
    userType: EUserTypes.SYSTEM,
  },
  apiKey: {
    displayName: 'Api Key',
    email: 'apikey@gmail.com',
    organization: 'Accomation',
    userType: EUserTypes.API_KEY,
  },
  agent: {
    displayName: 'Default',
    email: 'defaultAgent@gmail.com',
    organization: 'Accomation',
    userType: EUserTypes.AGENT,
  },
  adminRole: {
    name: 'Default Super Admin Role',
    permissions: allAdminPermissions,
  },
  agentRole: {
    name: 'Default Agent Role',
    permissions: allAgentPermissions,
  },
  industry: {
    name: 'Accomation',
    description: 'Accomation',
  },
  organization: {
    name: 'Accomation',
    description: 'Accomation',
  },
  agentCode: {
    name: 'Default Agent Code',
    description: 'Default Agent Code',
    agentCode: 'DEFA2024',
    isDefault: true,
  },
  operation: [
    {
      name: ERoleOperations.ENABLE,
    },
    {
      name: ERoleOperations.ADD,
    },
    {
      name: ERoleOperations.EDIT,
    },
    {
      name: ERoleOperations.DELETE,
    },
    {
      name: ERoleOperations.ASSIGN_CREDITS,
    },
    {
      name: ERoleOperations.DOWNLOAD,
    },
    {
      name: ERoleOperations.SHARE,
    },
    {
      name: ERoleOperations.UPLOAD,
    },
    {
      name: ERoleOperations.PUSH_TO_REVIEW,
    },
    {
      name: ERoleOperations.APPROVE,
    },
    {
      name: ERoleOperations.PUSH_BACK_TO_INBOX,
    },
    {
      name: ERoleOperations.DELETE_STATEMENT,
    },
    {
      name: ERoleOperations.DOWNLOAD_SAMPLE_FILE,
    },
    {
      name: ERoleOperations.GENERATE_E_WAY_BILL,
    },
    {
      name: ERoleOperations.GENERATE_E_INVOICE,
    },
    {
      name: ERoleOperations.VIEW_INVOICE_RESPONSE,
    },
  ],
  userTypes: [
    {
      name: EUserTypes.BUSINESS_OWNER,
      description: 'Business Owner',
    },
    {
      name: EUserTypes.ACCOUNTING_FIRM,
      description: 'Accounting Firm',
    },
    {
      name: EUserTypes.ACCOUNTANT,
      description: 'Accountant',
    },
    {
      name: EUserTypes.BUSINESS_USER,
      description: 'Business User',
    },
    {
      name: EUserTypes.USER,
      description: 'User',
    },
    {
      name: EUserTypes.SUPER_ADMIN,
      description: 'Super Admin',
    },
    {
      name: EUserTypes.AGENT,
      description: 'Agent',
    },
    {
      name: EUserTypes.SYSTEM,
      description: 'System',
    },
    {
      name: EUserTypes.API_KEY,
      description: 'API Key',
    },
  ],
  plans: [
    {
      name: 'Free Plan - Business User',
      description: 'Free  - Business User',
      isPrivate: true,
      noOfUser: 1,
      noOfCredit: 100,
      noOfBusiness: 1,
      noOfDays: 7,
      startDate: '2025-01-01',
      endDate: '2025-12-01',
      amount: 0,
      features: 'p1 features',
      order: 1,
      userType: EUserTypes.BUSINESS_USER,
      modules: Object.values(ERoleModules),
    },
    {
      name: 'Free Plan - Accounting Firm',
      description: 'Free  - Accounting Firm',
      isPrivate: true,
      noOfUser: 1,
      noOfCredit: 100,
      noOfBusiness: 1,
      noOfDays: 7,
      startDate: '2025-01-01',
      endDate: '2025-12-01',
      amount: 0,
      features: 'p1 features',
      order: 1,
      userType: EUserTypes.ACCOUNTING_FIRM,
      modules: Object.values(ERoleModules),
    },
    {
      name: 'Basic Plan - Business User',
      description: 'Basic Plan - Business User',
      isPrivate: true,
      noOfUser: 5,
      noOfCredit: 10000,
      noOfBusiness: 2,
      noOfDays: 365,
      startDate: '2025-01-01',
      endDate: '2025-12-01',
      amount: 10000,
      features: 'Basic Plan With 10000 Credit',
      order: 2,
      userType: EUserTypes.BUSINESS_USER,
      modules: Object.values(ERoleModules),
    },
    {
      name: 'Basic Plan - Accounting Firm',
      description: 'Basic Plan - Accounting Firm',
      isPrivate: true,
      noOfUser: 5,
      noOfCredit: 10000,
      noOfBusiness: 2,
      noOfDays: 365,
      startDate: '2025-01-01',
      endDate: '2025-12-01',
      amount: 10000,
      features: 'Basic Plan With 10000 Credit',
      order: 2,
      userType: EUserTypes.ACCOUNTING_FIRM,
      modules: Object.values(ERoleModules),
    },
    {
      name: 'Addon Plan - Business User',
      description: 'Addon Plan - Business User',
      isPrivate: true,
      noOfUser: 10,
      noOfCredit: 1000,
      noOfDays: 30,
      noOfBusiness: 10,
      startDate: '2025-01-01',
      endDate: '2025-12-01',
      amount: 1000,
      features: 'Add-on Feature',
      order: 3,
      userType: EUserTypes.BUSINESS_USER,
      planType: EPlanType.AD_ON_PLAN,
      modules: Object.values(ERoleModules),
    },
    {
      name: 'Addon Plan - Accounting Firm',
      description: 'Addon Plan - Accounting Firm',
      isPrivate: true,
      noOfUser: 10,
      noOfCredit: 1000,
      noOfDays: 30,
      noOfBusiness: 10,
      startDate: '2025-01-01',
      endDate: '2025-12-01',
      amount: 1000,
      features: 'Add-on Feature',
      order: 3,
      userType: EUserTypes.ACCOUNTING_FIRM,
      planType: EPlanType.AD_ON_PLAN,
      modules: Object.values(ERoleModules),
    },
  ],
  modules: [
    {
      name: ERoleModules.UPGRADE_PLAN,
      description: 'Upgrade Plan',
      icon: 'Upgrade Plan',
      path: 'Upgrade Plan',
      menuName: 'Upgrade Plan',
      operation: [ERoleOperations.ENABLE],
    },
    {
      name: ERoleModules.DOWNLOAD_EXE,
      description: 'Download Exe',
      icon: 'Download Exe',
      path: 'Download Exe',
      menuName: 'Download Exe',
      operation: [ERoleOperations.ENABLE],
    },
    {
      name: ERoleModules.DASHBOARD,
      description: 'Dashboard',
      icon: 'Dashboard',
      path: 'Dashboard',
      menuName: 'Dashboard',
      operation: [ERoleOperations.ENABLE],
      childModules: [
        {
          name: ERoleModules.BUSINESS_DATA,
          description: 'Business data',
          icon: 'Business data',
          path: 'Business data',
          menuName: 'Business data',
          operation: [ERoleOperations.ENABLE],
        },
        {
          name: ERoleModules.ACCOUNTANT_RELATED_DATA,
          description: 'Accountant related data',
          icon: 'Accountant related data',
          path: 'Accountant related data',
          menuName: 'Accountant related data',
          operation: [ERoleOperations.ENABLE],
        },
        {
          name: ERoleModules.USER_DATA_CA,
          description: 'User data/CA',
          icon: 'User data/CA',
          path: 'User data/CA',
          menuName: 'User data/CA',
          operation: [ERoleOperations.ENABLE],
        },
        {
          name: ERoleModules.DASHBOARD_INVOICE_UPLOAD,
          description: 'Dashboard Invoice Upload',
          icon: 'Dashboard Invoice Upload',
          path: 'Dashboard Invoice Upload',
          menuName: 'Dashboard Invoice Upload',
          operation: [ERoleOperations.ENABLE, ERoleOperations.UPLOAD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
      ],
    },
    {
      name: ERoleModules.BUSINESS,
      description: 'Business',
      icon: 'Business',
      path: 'Business',
      menuName: 'Business',
      operation: [ERoleOperations.ENABLE],
      childModules: [
        {
          name: ERoleModules.MANAGE_BUSINESS,
          description: 'Manage Business',
          icon: 'Manage Business',
          path: 'Manage Business',
          menuName: 'Manage Business',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.MANAGE_COMPANY,
          description: 'Manage Company',
          icon: 'Manage Company',
          path: 'Manage Company',
          menuName: 'Manage Company',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.ASSIGN_CREDITS],
        },
      ],
    },
    {
      name: ERoleModules.ALLOCATIONS,
      description: 'Allocations',
      icon: 'Allocations',
      path: 'Allocations',
      menuName: 'Allocations',
      operation: [ERoleOperations.ENABLE],
      childModules: [
        {
          name: ERoleModules.ALLOCATE_ACCOUNTANT,
          description: 'Allocate Accountant',
          icon: 'Allocate Accountant',
          path: 'Allocate Accountant',
          menuName: 'Allocate Accountant',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.MANAGE_USER,
          description: 'Manage User',
          icon: 'Manage User',
          path: 'Manage User',
          menuName: 'Manage User',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
      ],
    },
    {
      name: ERoleModules.SALES,
      description: 'Sales',
      icon: 'Sales',
      path: 'Sales',
      menuName: 'Sales',
      operation: [ERoleOperations.ENABLE],
      childModules: [
        // {
        //   name: ERoleModules.SALES_QUOTATION,
        //   description: 'Sales Quotation',
        //   icon: 'Sales Quotation',
        //   path: 'Sales Quotation',
        //   menuName: 'Sales Quotation',
        //   operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD, ERoleOperations.SHARE],
        // },
        // {
        //   name: ERoleModules.SALES_INVOICE,
        //   description: 'Sales Invoice',
        //   icon: 'Sales Invoice',
        //   path: 'Sales Invoice',
        //   menuName: 'Sales Invoice',
        //   operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD, ERoleOperations.SHARE],
        // },
        {
          name: ERoleModules.SALES_INBOX,
          description: 'Sales Inbox',
          icon: 'Sales Inbox',
          path: 'Sales Inbox',
          menuName: 'Sales Inbox',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.PUSH_TO_REVIEW, ERoleOperations.APPROVE, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.SALES_REVIEW,
          description: 'Sales Review',
          icon: 'Sales Review',
          path: 'Sales Review',
          menuName: 'Sales Review',
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.SALES_ARCHIVE,
          description: 'Sales Archive',
          icon: 'Sales Archive',
          path: 'Sales Archive',
          menuName: 'Sales Archive',
          operation: [ERoleOperations.ENABLE, ERoleOperations.DOWNLOAD, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.SALES_BULK_UPLOAD,
          description: 'Sales Bulk Upload',
          icon: 'Sales Bulk Upload',
          path: 'Sales Bulk Upload',
          menuName: 'Sales Bulk Upload',
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },
      ],
    },
    {
      name: ERoleModules.EXPENSE,
      description: 'Expense',
      icon: 'Expense',
      path: 'Expense',
      menuName: 'Expense',
      operation: [ERoleOperations.ENABLE],
      childModules: [
        {
          name: ERoleModules.EXPENSE_INBOX,
          description: 'Expense Inbox',
          icon: 'Expense Inbox',
          path: 'Expense Inbox',
          menuName: 'Expense Inbox',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.APPROVE, ERoleOperations.PUSH_TO_REVIEW, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.EXPENSE_REVIEW,
          description: 'Expense Review',
          icon: 'Expense Review',
          path: 'Expense Review',
          menuName: 'Expense Review',
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.EXPENSE_ARCHIVE,
          description: 'Expense Archive',
          icon: 'Expense Archive',
          path: 'Expense Archive',
          menuName: 'Expense Archive',
          operation: [ERoleOperations.ENABLE, ERoleOperations.DOWNLOAD, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.EXPENSE_BULK_UPLOAD,
          description: 'Expense Bulk Upload',
          icon: 'Expense Bulk Upload',
          path: 'Expense Bulk Upload',
          menuName: 'Expense Bulk Upload',
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },
      ],
    },
    {
      name: ERoleModules.BANK,
      description: 'Bank',
      icon: 'Bank',
      path: 'Bank',
      menuName: 'Bank',
      operation: [ERoleOperations.ENABLE],
      childModules: [
        {
          name: ERoleModules.MANAGE_BANK,
          description: 'Manage Bank',
          icon: 'Manage Bank',
          path: 'Manage Bank',
          menuName: 'Manage Bank',
          operation: [
            ERoleOperations.ENABLE,
            ERoleOperations.ADD,
            ERoleOperations.EDIT,
            ERoleOperations.DOWNLOAD,
            ERoleOperations.DELETE,
            ERoleOperations.UPLOAD,
            ERoleOperations.DELETE_STATEMENT,
            ERoleOperations.DOWNLOAD_SAMPLE_FILE,
          ],
        },
        {
          name: ERoleModules.MANAGE_RULE,
          description: 'Manage Rule',
          icon: 'Manage Rule',
          path: 'Manage Rule',
          menuName: 'Manage Rule',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.BANK_INBOX,
          description: 'Bank Inbox',
          icon: 'Bank Inbox',
          path: 'Bank Inbox',
          menuName: 'Bank Inbox',
          operation: [ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.PUSH_TO_REVIEW, ERoleOperations.APPROVE, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.BANK_REVIEW,
          description: 'Bank Review',
          icon: 'Bank Review',
          path: 'Bank Review',
          menuName: 'Bank Review',
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.BANK_ARCHIVE,
          description: 'Bank Archive',
          icon: 'Bank Archive',
          path: 'Bank Archive',
          menuName: 'Bank Archive',
          operation: [ERoleOperations.ENABLE, ERoleOperations.DOWNLOAD, ERoleOperations.DELETE],
        },
      ],
    },
    {
      name: ERoleModules.INVOICE,
      description: 'Invoice',
      icon: 'Invoice',
      path: 'Invoice',
      menuName: 'Invoice',
      operation: [ERoleOperations.ENABLE],
      childModules: [
        {
          name: ERoleModules.INVOICE_BULK_UPLOAD,
          description: 'Invoice Bulk Upload',
          icon: 'Invoice Bulk Upload',
          path: 'Invoice Bulk Upload',
          menuName: 'Invoice Bulk Upload',
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },
        {
          name: ERoleModules.INVOICE_INBOX,
          description: 'Invoice Inbox',
          icon: 'Invoice Inbox',
          path: 'Invoice Inbox',
          menuName: 'Invoice Inbox',
          operation: [
            ERoleOperations.ENABLE,
            ERoleOperations.ADD,
            ERoleOperations.EDIT,
            ERoleOperations.DELETE,
            ERoleOperations.DOWNLOAD,
            ERoleOperations.SHARE,
            ERoleOperations.GENERATE_E_WAY_BILL,
            ERoleOperations.GENERATE_E_INVOICE,
          ],
        },
        {
          name: ERoleModules.INVOICE_BULK_UPLOAD,
          description: 'Invoice Bulk Upload',
          icon: 'Invoice Bulk Upload',
          path: 'Invoice Bulk Upload',
          menuName: 'Invoice Bulk Upload',
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },
      ],
    },
    {
      name: ERoleModules.QUOTATION,
      description: 'Quotation',
      icon: 'Quotation',
      path: 'Quotation',
      menuName: 'Quotation',
      operation: [ERoleOperations.ENABLE],
      childModules: [
        {
          name: ERoleModules.QUOTATION_INBOX,
          description: 'Quotation Inbox',
          icon: 'Quotation Inbox',
          path: 'Quotation Inbox',
          menuName: 'Quotation Inbox',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD, ERoleOperations.SHARE],
        },
      ],
    },
    {
      name: ERoleModules.ROLE_MANAGEMENT,
      description: 'Role Management',
      icon: 'Role Management',
      path: 'Role Management',
      menuName: 'Role Management',
      operation: [ERoleOperations.ENABLE],
      childModules: [
        {
          name: ERoleModules.MANAGE_ROLES,
          description: 'Manage Roles',
          icon: 'Manage Roles',
          path: 'Manage Roles',
          menuName: 'Manage Roles',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.MANAGE_USER_PERMISSION,
          description: 'Manage User Permission',
          icon: 'Manage User Permission',
          path: 'Manage User Permission',
          menuName: 'Manage User Permission',
          operation: [ERoleOperations.ENABLE, ERoleOperations.EDIT],
        },
      ],
    },
    {
      name: ERoleModules.MY_DOCUMENTS,
      description: 'My Documents',
      icon: 'My Documents',
      path: 'My Documents',
      menuName: 'My Documents',
      operation: [ERoleOperations.ENABLE],
    },
    {
      name: ERoleModules.MASTER_DATA,
      description: 'Master Data',
      icon: 'Master Data',
      path: 'Master Data',
      menuName: 'Master Data',
      operation: [ERoleOperations.ENABLE],
    },
    {
      name: ERoleModules.EXPENSE_APPROVAL,
      description: 'Expense Approval',
      icon: 'Expense Approval',
      path: 'Expense Approval',
      menuName: 'Expense Approval',
      operation: [ERoleOperations.ENABLE],
      childModules: [
        {
          name: ERoleModules.EXPENSE_APPROVAL_DASHBOARD,
          description: 'Expense Approval Dashboard',
          icon: 'Expense Approval Dashboard',
          path: 'Expense Approval Dashboard',
          menuName: 'Expense Approval Dashboard',
          operation: [ERoleOperations.ENABLE],
        },
        {
          name: ERoleModules.EXPENSE_APPROVAL_INBOX,
          description: 'Expense Approval Inbox',
          icon: 'Expense Approval Inbox',
          path: 'Expense Approval Inbox',
          menuName: 'Expense Approval Inbox',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.APPROVE],
        },
        {
          name: ERoleModules.EXPENSE_APPROVAL_MANAGE_CATEGORY,
          description: 'Expense Approval Manage Category',
          icon: 'Expense Approval Manage Category',
          path: 'Expense Approval Manage Category',
          menuName: 'Expense Approval Manage Category',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.EXPENSE_APPROVAL_MANAGE_RULE,
          description: 'Expense Approval Manage Rule',
          icon: 'Expense Approval Manage Rule',
          path: 'Expense Approval Manage Rule',
          menuName: 'Expense Approval Manage Rule',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
      ],
    },
    {
      name: ERoleModules.ORDER_APPROVAL,
      description: 'Order Approval',
      icon: 'Order Approval',
      path: 'Order Approval',
      menuName: 'Order Approval',
      operation: [ERoleOperations.ENABLE],
      childModules: [
        {
          name: ERoleModules.ORDER_APPROVAL_INBOX,
          description: 'Order Approval Inbox',
          icon: 'Order Approval Inbox',
          path: 'Order Approval Inbox',
          menuName: 'Order Approval Inbox',
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.APPROVE],
        },
      ],
    },
  ],
  roles: [
    {
      name: 'Business User',
      userType: 'Business User',
      modules: [
        { name: ERoleModules.UPGRADE_PLAN, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.DOWNLOAD_EXE, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.DASHBOARD, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.ACCOUNTANT_RELATED_DATA, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.BUSINESS_DATA, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.USER_DATA_CA, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.DASHBOARD_INVOICE_UPLOAD,
          operation: [ERoleOperations.ENABLE, ERoleOperations.UPLOAD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        { name: ERoleModules.BUSINESS, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.MANAGE_COMPANY,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.ASSIGN_CREDITS],
        },
        { name: ERoleModules.ALLOCATIONS, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.ALLOCATE_ACCOUNTANT,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.MANAGE_USER,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        { name: ERoleModules.SALES, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.SALES_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.APPROVE, ERoleOperations.DELETE, ERoleOperations.PUSH_TO_REVIEW],
        },
        {
          name: ERoleModules.SALES_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.SALES_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },
        {
          name: ERoleModules.SALES_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },

        { name: ERoleModules.EXPENSE, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.EXPENSE_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.APPROVE, ERoleOperations.DELETE, ERoleOperations.PUSH_TO_REVIEW],
        },
        {
          name: ERoleModules.EXPENSE_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.EXPENSE_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },
        {
          name: ERoleModules.EXPENSE_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },

        { name: ERoleModules.BANK, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.MANAGE_BANK,
          operation: [
            ERoleOperations.ENABLE,
            ERoleOperations.ADD,
            ERoleOperations.EDIT,
            ERoleOperations.DOWNLOAD,
            ERoleOperations.DELETE,
            ERoleOperations.UPLOAD,
            ERoleOperations.DELETE_STATEMENT,
            ERoleOperations.DOWNLOAD_SAMPLE_FILE,
          ],
        },
        { name: ERoleModules.MANAGE_RULE, operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE] },
        {
          name: ERoleModules.BANK_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.PUSH_TO_REVIEW, ERoleOperations.APPROVE],
        },
        {
          name: ERoleModules.BANK_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.BANK_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },

        { name: ERoleModules.ROLE_MANAGEMENT, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.MANAGE_ROLES,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        { name: ERoleModules.MANAGE_USER_PERMISSION, operation: [ERoleOperations.ENABLE, ERoleOperations.EDIT] },
        { name: ERoleModules.INVOICE, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.INVOICE_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },
        { name: ERoleModules.MY_DOCUMENTS, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.MASTER_DATA, operation: [ERoleOperations.ENABLE] },
      ],
    },
    {
      name: 'Accounting Firm',
      userType: 'Accounting Firm',
      modules: [
        { name: ERoleModules.UPGRADE_PLAN, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.DOWNLOAD_EXE, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.DASHBOARD, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.ACCOUNTANT_RELATED_DATA, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.USER_DATA_CA, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.DASHBOARD_INVOICE_UPLOAD,
          operation: [ERoleOperations.ENABLE, ERoleOperations.UPLOAD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        { name: ERoleModules.BUSINESS, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.MANAGE_BUSINESS,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        { name: ERoleModules.ALLOCATIONS, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.MANAGE_USER,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.MANAGE_COMPANY,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.ASSIGN_CREDITS],
        },
        { name: ERoleModules.ALLOCATIONS, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.ALLOCATE_ACCOUNTANT,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        { name: ERoleModules.SALES, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.SALES_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.APPROVE, ERoleOperations.DELETE, ERoleOperations.PUSH_TO_REVIEW],
        },
        {
          name: ERoleModules.SALES_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.SALES_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },
        {
          name: ERoleModules.SALES_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },

        { name: ERoleModules.EXPENSE, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.EXPENSE_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.APPROVE, ERoleOperations.DELETE, ERoleOperations.PUSH_TO_REVIEW],
        },
        {
          name: ERoleModules.EXPENSE_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.EXPENSE_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },
        {
          name: ERoleModules.EXPENSE_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },

        { name: ERoleModules.BANK, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.MANAGE_BANK,
          operation: [
            ERoleOperations.ENABLE,
            ERoleOperations.ADD,
            ERoleOperations.EDIT,
            ERoleOperations.DOWNLOAD,
            ERoleOperations.DELETE,
            ERoleOperations.UPLOAD,
            ERoleOperations.DELETE_STATEMENT,
            ERoleOperations.DOWNLOAD_SAMPLE_FILE,
          ],
        },
        { name: ERoleModules.MANAGE_RULE, operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE] },
        {
          name: ERoleModules.BANK_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.PUSH_TO_REVIEW, ERoleOperations.APPROVE],
        },
        {
          name: ERoleModules.BANK_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.BANK_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },

        { name: ERoleModules.ROLE_MANAGEMENT, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.MANAGE_ROLES,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        { name: ERoleModules.MANAGE_USER_PERMISSION, operation: [ERoleOperations.ENABLE, ERoleOperations.EDIT] },
        { name: ERoleModules.INVOICE, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.INVOICE_INBOX,
          operation: [
            ERoleOperations.ENABLE,
            ERoleOperations.ADD,
            ERoleOperations.EDIT,
            ERoleOperations.DELETE,
            ERoleOperations.DOWNLOAD,
            ERoleOperations.SHARE,
            ERoleOperations.GENERATE_E_WAY_BILL,
            ERoleOperations.GENERATE_E_INVOICE,
            ERoleOperations.VIEW_INVOICE_RESPONSE,
          ],
        },
        {
          name: ERoleModules.INVOICE_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },
        { name: ERoleModules.MY_DOCUMENTS, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.MASTER_DATA, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.EXPENSE_APPROVAL, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.EXPENSE_APPROVAL_DASHBOARD, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.EXPENSE_APPROVAL_MANAGE_CATEGORY, operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE] },
        { name: ERoleModules.EXPENSE_APPROVAL_MANAGE_RULE, operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE] },
      ],
    },
    {
      name: 'Business Owner',
      userType: 'Business Owner',
      modules: [
        { name: ERoleModules.DASHBOARD, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.BUSINESS_DATA, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.USER_DATA_CA, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.ALLOCATIONS, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.MANAGE_USER,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.DASHBOARD_INVOICE_UPLOAD,
          operation: [ERoleOperations.ENABLE, ERoleOperations.UPLOAD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        { name: ERoleModules.SALES, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.SALES_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.SALES_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.SALES_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },
        {
          name: ERoleModules.SALES_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },

        { name: ERoleModules.EXPENSE, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.EXPENSE_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.EXPENSE_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.EXPENSE_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },
        {
          name: ERoleModules.EXPENSE_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },
        { name: ERoleModules.BANK, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.MANAGE_BANK,
          operation: [
            ERoleOperations.ENABLE,
            ERoleOperations.ADD,
            ERoleOperations.EDIT,
            ERoleOperations.DOWNLOAD,
            ERoleOperations.DELETE,
            ERoleOperations.UPLOAD,
            ERoleOperations.DELETE_STATEMENT,
            ERoleOperations.DOWNLOAD_SAMPLE_FILE,
          ],
        },
        { name: ERoleModules.MANAGE_RULE, operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE] },
        {
          name: ERoleModules.BANK_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.BANK_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.BANK_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },
        {
          name: ERoleModules.INVOICE_INBOX,
          operation: [
            ERoleOperations.ENABLE,
            ERoleOperations.ADD,
            ERoleOperations.EDIT,
            ERoleOperations.DELETE,
            ERoleOperations.DOWNLOAD,
            ERoleOperations.SHARE,
            ERoleOperations.GENERATE_E_WAY_BILL,
            ERoleOperations.GENERATE_E_INVOICE,
            ERoleOperations.VIEW_INVOICE_RESPONSE,
          ],
        },
        {
          name: ERoleModules.INVOICE_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },
        { name: ERoleModules.MY_DOCUMENTS, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.MASTER_DATA, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.EXPENSE_APPROVAL, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.EXPENSE_APPROVAL_DASHBOARD, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.EXPENSE_APPROVAL_MANAGE_CATEGORY, operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE] },
        { name: ERoleModules.EXPENSE_APPROVAL_MANAGE_RULE, operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE] },
      ],
    },
    {
      name: 'Accountant',
      userType: 'Accountant',
      modules: [
        { name: ERoleModules.DOWNLOAD_EXE, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.DASHBOARD, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.ACCOUNTANT_RELATED_DATA, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.DASHBOARD_INVOICE_UPLOAD,
          operation: [ERoleOperations.ENABLE, ERoleOperations.UPLOAD, ERoleOperations.EDIT, ERoleOperations.DELETE],
        },
        { name: ERoleModules.BUSINESS, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.MANAGE_COMPANY,
          operation: [ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.ASSIGN_CREDITS],
        },
        { name: ERoleModules.SALES, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.SALES_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.APPROVE, ERoleOperations.DELETE, ERoleOperations.PUSH_TO_REVIEW],
        },
        {
          name: ERoleModules.SALES_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.SALES_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },
        {
          name: ERoleModules.SALES_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },

        { name: ERoleModules.EXPENSE, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.EXPENSE_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.APPROVE, ERoleOperations.DELETE, ERoleOperations.PUSH_TO_REVIEW],
        },
        {
          name: ERoleModules.EXPENSE_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.EXPENSE_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },
        {
          name: ERoleModules.EXPENSE_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },

        { name: ERoleModules.BANK, operation: [ERoleOperations.ENABLE] },
        {
          name: ERoleModules.MANAGE_BANK,
          operation: [
            ERoleOperations.ENABLE,
            ERoleOperations.ADD,
            ERoleOperations.EDIT,
            ERoleOperations.DOWNLOAD,
            ERoleOperations.DELETE,
            ERoleOperations.UPLOAD,
            ERoleOperations.DELETE_STATEMENT,
            ERoleOperations.DOWNLOAD_SAMPLE_FILE,
          ],
        },
        { name: ERoleModules.MANAGE_RULE, operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE] },
        {
          name: ERoleModules.BANK_INBOX,
          operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.APPROVE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.PUSH_TO_REVIEW],
        },
        {
          name: ERoleModules.BANK_REVIEW,
          operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE, ERoleOperations.PUSH_BACK_TO_INBOX, ERoleOperations.DELETE],
        },
        {
          name: ERoleModules.BANK_ARCHIVE,
          operation: [ERoleOperations.ENABLE, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD],
        },
        {
          name: ERoleModules.INVOICE_INBOX,
          operation: [
            ERoleOperations.ENABLE,
            ERoleOperations.ADD,
            ERoleOperations.EDIT,
            ERoleOperations.DELETE,
            ERoleOperations.DOWNLOAD,
            ERoleOperations.SHARE,
            ERoleOperations.GENERATE_E_WAY_BILL,
            ERoleOperations.GENERATE_E_INVOICE,
            ERoleOperations.VIEW_INVOICE_RESPONSE,
          ],
        },
        {
          name: ERoleModules.INVOICE_BULK_UPLOAD,
          operation: [ERoleOperations.UPLOAD, ERoleOperations.ENABLE, ERoleOperations.EDIT, ERoleOperations.DELETE, ERoleOperations.DOWNLOAD_SAMPLE_FILE],
        },
        { name: ERoleModules.MY_DOCUMENTS, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.MASTER_DATA, operation: [ERoleOperations.ENABLE] },
      ],
    },
    {
      name: 'Uploader',
      userType: 'User',
      modules: [
        { name: ERoleModules.EXPENSE_APPROVAL, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE] },
      ],
    },
    {
      name: 'Categorizer',
      userType: 'User',
      modules: [
        { name: ERoleModules.EXPENSE_APPROVAL, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: [ERoleOperations.ENABLE, ERoleOperations.EDIT] },
      ],
    },
    {
      name: 'Approver',
      userType: 'User',
      modules: [
        { name: ERoleModules.EXPENSE_APPROVAL, operation: [ERoleOperations.ENABLE] },
        { name: ERoleModules.EXPENSE_APPROVAL_INBOX, operation: [ERoleOperations.ENABLE, ERoleOperations.APPROVE] },
      ],
    },
  ],
  lookupMasterData: [
    {
      displayOrder: 1,
      displayName: 'CGST',
      displayValue: 'CGST',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_TYPE_CD.CGST,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_TYPE,
    },
    {
      displayOrder: 2,
      displayName: 'SGST',
      displayValue: 'SGST',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_TYPE_CD.SGST,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_TYPE,
    },
    {
      displayOrder: 3,
      displayName: 'IGST',
      displayValue: 'IGST',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_TYPE_CD.IGST,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_TYPE,
    },
    {
      displayOrder: 1,
      displayName: 'Exempt',
      displayValue: 'Exempt',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TAXABILITY_TYPE_CD.EXEMPT,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.TAXABILITY_TYPE,
    },
    {
      displayOrder: 2,
      displayName: 'Nil Rated',
      displayValue: 'Nil Rated',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TAXABILITY_TYPE_CD.NIL_RATED,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.TAXABILITY_TYPE,
    },
    {
      displayOrder: 3,
      displayName: 'Non GST',
      displayValue: 'Non GST',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TAXABILITY_TYPE_CD.NON_GST,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.TAXABILITY_TYPE,
    },
    {
      displayOrder: 4,
      displayName: 'Taxable',
      displayValue: 'Taxable',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TAXABILITY_TYPE_CD.TAXABLE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.TAXABILITY_TYPE,
    },

    // ------------- Bank Name
    {
      displayOrder: 1,
      displayName: 'Bank of Baroda',
      displayValue: 'Bank of Baroda',
      actualValue: 'Bank of Baroda',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 2,
      displayName: 'Bank of India',
      displayValue: 'Bank of India',
      actualValue: 'Bank of India',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 3,
      displayName: 'Bank of Maharashtra',
      displayValue: 'Bank of Maharashtra',
      actualValue: 'Bank of Maharashtra',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 4,
      displayName: 'Canara Bank',
      displayValue: 'Canara Bank',
      actualValue: 'Canara Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 5,
      displayName: 'Central Bank of India',
      displayValue: 'Central Bank of India',
      actualValue: 'Central Bank of India',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 6,
      displayName: 'Indian Bank',
      displayValue: 'Indian Bank',
      actualValue: 'Indian Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 7,
      displayName: 'Indian Overseas Bank',
      displayValue: 'Indian Overseas Bank',
      actualValue: 'Indian Overseas Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 8,
      displayName: 'Punjab and Sind Bank',
      displayValue: 'Punjab and Sind Bank',
      actualValue: 'Punjab and Sind Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 9,
      displayName: 'Punjab National Bank',
      displayValue: 'Punjab National Bank',
      actualValue: 'Punjab National Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 10,
      displayName: 'State Bank of India',
      displayValue: 'State Bank of India',
      actualValue: 'State Bank of India',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 11,
      displayName: 'UCO Bank',
      displayValue: 'UCO Bank',
      actualValue: 'UCO Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 12,
      displayName: 'Union Bank of India',
      displayValue: 'Union Bank of India',
      actualValue: 'Union Bank of India',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 13,
      displayName: 'Axis Bank',
      displayValue: 'Axis Bank',
      actualValue: 'Axis Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 14,
      displayName: 'Bandhan Bank',
      displayValue: 'Bandhan Bank',
      actualValue: 'Bandhan Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 15,
      displayName: 'CSB Bank',
      displayValue: 'CSB Bank',
      actualValue: 'CSB Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 16,
      displayName: 'City Union Bank',
      displayValue: 'City Union Bank',
      actualValue: 'City Union Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 17,
      displayName: 'DCB Bank',
      displayValue: 'DCB Bank',
      actualValue: 'DCB Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 18,
      displayName: 'Dhanlaxmi Bank',
      displayValue: 'Dhanlaxmi Bank',
      actualValue: 'Dhanlaxmi Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 19,
      displayName: 'Federal Bank',
      displayValue: 'Federal Bank',
      actualValue: 'Federal Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 20,
      displayName: 'HDFC Bank',
      displayValue: 'HDFC Bank',
      actualValue: 'HDFC Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 21,
      displayName: 'ICICI Bank',
      displayValue: 'ICICI Bank',
      actualValue: 'ICICI Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 22,
      displayName: 'IDBI Bank',
      displayValue: 'IDBI Bank',
      actualValue: 'IDBI Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 23,
      displayName: 'IDFC First Bank',
      displayValue: 'IDFC First Bank',
      actualValue: 'IDFC First Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 24,
      displayName: 'IndusInd Bank',
      displayValue: 'IndusInd Bank',
      actualValue: 'IndusInd Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 25,
      displayName: 'Jammu & Kashmir Bank',
      displayValue: 'Jammu & Kashmir Bank',
      actualValue: 'Jammu & Kashmir Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 26,
      displayName: 'Karnataka Bank',
      displayValue: 'Karnataka Bank',
      actualValue: 'Karnataka Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 27,
      displayName: 'Karur Vysya Bank',
      displayValue: 'Karur Vysya Bank',
      actualValue: 'Karur Vysya Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 28,
      displayName: 'Kotak Mahindra Bank',
      displayValue: 'Kotak Mahindra Bank',
      actualValue: 'Kotak Mahindra Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 29,
      displayName: 'Nainital Bank',
      displayValue: 'Nainital Bank',
      actualValue: 'Nainital Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 30,
      displayName: 'RBL Bank',
      displayValue: 'RBL Bank',
      actualValue: 'RBL Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 31,
      displayName: 'Tamilnad Mercantile Bank',
      displayValue: 'Tamilnad Mercantile Bank',
      actualValue: 'Tamilnad Mercantile Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 32,
      displayName: 'Yes Bank',
      displayValue: 'Yes Bank',
      actualValue: 'Yes Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 33,
      displayName: 'Andhra Pradesh Grameena Vikas Bank',
      displayValue: 'Andhra Pradesh Grameena Vikas Bank',
      actualValue: 'Andhra Pradesh Grameena Vikas Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 34,
      displayName: 'Andhra Pragathi Grameena Bank',
      displayValue: 'Andhra Pragathi Grameena Bank',
      actualValue: 'Andhra Pragathi Grameena Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 35,
      displayName: 'Chaitanya Godavari Gramin Bank[47]',
      displayValue: 'Chaitanya Godavari Gramin Bank[47]',
      actualValue: 'Chaitanya Godavari Gramin Bank[47]',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 36,
      displayName: 'Arunachal Pradesh Rural Bank[49]',
      displayValue: 'Arunachal Pradesh Rural Bank[49]',
      actualValue: 'Arunachal Pradesh Rural Bank[49]',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 37,
      displayName: 'Saptagiri Gramin Bank[48]',
      displayValue: 'Saptagiri Gramin Bank[48]',
      actualValue: 'Saptagiri Gramin Bank[48]',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 38,
      displayName: 'Assam Gramin Vikash Bank',
      displayValue: 'Assam Gramin Vikash Bank',
      actualValue: 'Assam Gramin Vikash Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 39,
      displayName: 'Dakshin Bihar Gramin Bank',
      displayValue: 'Dakshin Bihar Gramin Bank',
      actualValue: 'Dakshin Bihar Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 40,
      displayName: 'Uttar Bihar Gramin Bank',
      displayValue: 'Uttar Bihar Gramin Bank',
      actualValue: 'Uttar Bihar Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 41,
      displayName: 'Chhattisgarh Rajya Gramin Bank',
      displayValue: 'Chhattisgarh Rajya Gramin Bank',
      actualValue: 'Chhattisgarh Rajya Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 42,
      displayName: 'Baroda Gujarat Gramin Bank',
      displayValue: 'Baroda Gujarat Gramin Bank',
      actualValue: 'Baroda Gujarat Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 43,
      displayName: 'Saurashtra Gramin Bank[54]',
      displayValue: 'Saurashtra Gramin Bank[54]',
      actualValue: 'Saurashtra Gramin Bank[54]',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 44,
      displayName: 'Sarva Haryana Gramin Bank[56]',
      displayValue: 'Sarva Haryana Gramin Bank[56]',
      actualValue: 'Sarva Haryana Gramin Bank[56]',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 45,
      displayName: 'Himachal Pradesh Gramin Bank',
      displayValue: 'Himachal Pradesh Gramin Bank',
      actualValue: 'Himachal Pradesh Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 46,
      displayName: 'Ellaquai Dehati Bank',
      displayValue: 'Ellaquai Dehati Bank',
      actualValue: 'Ellaquai Dehati Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 47,
      displayName: 'Jammu And Kashmir Grameen Bank',
      displayValue: 'Jammu And Kashmir Grameen Bank',
      actualValue: 'Jammu And Kashmir Grameen Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 48,
      displayName: 'Jharkhand Rajya Gramin Bank',
      displayValue: 'Jharkhand Rajya Gramin Bank',
      actualValue: 'Jharkhand Rajya Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 49,
      displayName: 'Karnataka Gramin Bank',
      displayValue: 'Karnataka Gramin Bank',
      actualValue: 'Karnataka Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 50,
      displayName: 'Karnataka Vikas Grameena Bank',
      displayValue: 'Karnataka Vikas Grameena Bank',
      actualValue: 'Karnataka Vikas Grameena Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 51,
      displayName: 'Kerala Gramin Bank',
      displayValue: 'Kerala Gramin Bank',
      actualValue: 'Kerala Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 52,
      displayName: 'Madhyanchal Gramin Bank',
      displayValue: 'Madhyanchal Gramin Bank',
      actualValue: 'Madhyanchal Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 53,
      displayName: 'Madhya Pradesh Gramin Bank',
      displayValue: 'Madhya Pradesh Gramin Bank',
      actualValue: 'Madhya Pradesh Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 54,
      displayName: 'Maharashtra Gramin Bank',
      displayValue: 'Maharashtra Gramin Bank',
      actualValue: 'Maharashtra Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 55,
      displayName: 'Vidarbha Konkan Gramin Bank[59]',
      displayValue: 'Vidarbha Konkan Gramin Bank[59]',
      actualValue: 'Vidarbha Konkan Gramin Bank[59]',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 56,
      displayName: 'Manipur Rural Bank',
      displayValue: 'Manipur Rural Bank',
      actualValue: 'Manipur Rural Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 57,
      displayName: 'Meghalaya Rural Bank',
      displayValue: 'Meghalaya Rural Bank',
      actualValue: 'Meghalaya Rural Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 58,
      displayName: 'Mizoram Rural Bank',
      displayValue: 'Mizoram Rural Bank',
      actualValue: 'Mizoram Rural Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 59,
      displayName: 'Nagaland Rural Bank',
      displayValue: 'Nagaland Rural Bank',
      actualValue: 'Nagaland Rural Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 60,
      displayName: 'Odisha Gramya Bank',
      displayValue: 'Odisha Gramya Bank',
      actualValue: 'Odisha Gramya Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 61,
      displayName: 'Utkal Grameen Bank',
      displayValue: 'Utkal Grameen Bank',
      actualValue: 'Utkal Grameen Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 62,
      displayName: 'Puduvai Bharathiar Grama Bank',
      displayValue: 'Puduvai Bharathiar Grama Bank',
      actualValue: 'Puduvai Bharathiar Grama Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 63,
      displayName: 'Punjab Gramin Bank',
      displayValue: 'Punjab Gramin Bank',
      actualValue: 'Punjab Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 64,
      displayName: 'Rajasthan Marudhara Gramin Bank',
      displayValue: 'Rajasthan Marudhara Gramin Bank',
      actualValue: 'Rajasthan Marudhara Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 65,
      displayName: 'Baroda Rajasthan Kshetriya Gramin Bank',
      displayValue: 'Baroda Rajasthan Kshetriya Gramin Bank',
      actualValue: 'Baroda Rajasthan Kshetriya Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 66,
      displayName: 'Tamil Nadu Grama Bank',
      displayValue: 'Tamil Nadu Grama Bank',
      actualValue: 'Tamil Nadu Grama Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 67,
      displayName: 'Telangana Grameena Bank',
      displayValue: 'Telangana Grameena Bank',
      actualValue: 'Telangana Grameena Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 68,
      displayName: 'Tripura Gramin Bank',
      displayValue: 'Tripura Gramin Bank',
      actualValue: 'Tripura Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 69,
      displayName: 'Aryavart Bank',
      displayValue: 'Aryavart Bank',
      actualValue: 'Aryavart Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 70,
      displayName: 'Baroda UP Bank',
      displayValue: 'Baroda UP Bank',
      actualValue: 'Baroda UP Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 71,
      displayName: 'Prathama UP Gramin Bank',
      displayValue: 'Prathama UP Gramin Bank',
      actualValue: 'Prathama UP Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 72,
      displayName: 'Uttarakhand Gramin Bank',
      displayValue: 'Uttarakhand Gramin Bank',
      actualValue: 'Uttarakhand Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 73,
      displayName: 'Bangiya Gramin Vikash Bank',
      displayValue: 'Bangiya Gramin Vikash Bank',
      actualValue: 'Bangiya Gramin Vikash Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 74,
      displayName: 'Paschim Banga Gramin Bank',
      displayValue: 'Paschim Banga Gramin Bank',
      actualValue: 'Paschim Banga Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 75,
      displayName: 'Uttarbanga Kshetriya Gramin Bank',
      displayValue: 'Uttarbanga Kshetriya Gramin Bank',
      actualValue: 'Uttarbanga Kshetriya Gramin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 76,
      displayName: 'Australia & New Zealand Banking Group',
      displayValue: 'Australia & New Zealand Banking Group',
      actualValue: 'Australia & New Zealand Banking Group',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 77,
      displayName: 'Westpac',
      displayValue: 'Westpac',
      actualValue: 'Westpac',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 78,
      displayName: 'Bank of Bahrain and Kuwait',
      displayValue: 'Bank of Bahrain and Kuwait',
      actualValue: 'Bank of Bahrain and Kuwait',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 79,
      displayName: 'AB Bank',
      displayValue: 'AB Bank',
      actualValue: 'AB Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 80,
      displayName: 'Sonali Bank',
      displayValue: 'Sonali Bank',
      actualValue: 'Sonali Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 81,
      displayName: 'Bank of Nova Scotia',
      displayValue: 'Bank of Nova Scotia',
      actualValue: 'Bank of Nova Scotia',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 82,
      displayName: 'CTBC Bank',
      displayValue: 'CTBC Bank',
      actualValue: 'CTBC Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 83,
      displayName: 'Bank of China',
      displayValue: 'Bank of China',
      actualValue: 'Bank of China',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 84,
      displayName: 'Industrial & Commercial Bank of China',
      displayValue: 'Industrial & Commercial Bank of China',
      actualValue: 'Industrial & Commercial Bank of China',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 85,
      displayName: 'Barclays',
      displayValue: 'Barclays',
      actualValue: 'Barclays',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 86,
      displayName: 'HSBC Bank India',
      displayValue: 'HSBC Bank India',
      actualValue: 'HSBC Bank India',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 87,
      displayName: 'Standard Chartered Bank',
      displayValue: 'Standard Chartered Bank',
      actualValue: 'Standard Chartered Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 88,
      displayName: 'BNP Paribas',
      displayValue: 'BNP Paribas',
      actualValue: 'BNP Paribas',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 89,
      displayName: 'Societe Generale',
      displayValue: 'Societe Generale',
      actualValue: 'Societe Generale',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 90,
      displayName: 'Crédit Agricole Corporate and Investment Bank',
      displayValue: 'Crédit Agricole Corporate and Investment Bank',
      actualValue: 'Crédit Agricole Corporate and Investment Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 91,
      displayName: 'Deutsche Bank',
      displayValue: 'Deutsche Bank',
      actualValue: 'Deutsche Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 92,
      displayName: 'Mizuho Corporate Bank',
      displayValue: 'Mizuho Corporate Bank',
      actualValue: 'Mizuho Corporate Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 93,
      displayName: 'MUFG Bank',
      displayValue: 'MUFG Bank',
      actualValue: 'MUFG Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 94,
      displayName: 'Sumitomo Mitsui Banking Corporation',
      displayValue: 'Sumitomo Mitsui Banking Corporation',
      actualValue: 'Sumitomo Mitsui Banking Corporation',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 95,
      displayName: 'Doha Bank',
      displayValue: 'Doha Bank',
      actualValue: 'Doha Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 96,
      displayName: 'Qatar National Bank',
      displayValue: 'Qatar National Bank',
      actualValue: 'Qatar National Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 97,
      displayName: 'Sberbank',
      displayValue: 'Sberbank',
      actualValue: 'Sberbank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 98,
      displayName: 'NatWest Group',
      displayValue: 'NatWest Group',
      actualValue: 'NatWest Group',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 99,
      displayName: 'United Overseas Bank',
      displayValue: 'United Overseas Bank',
      actualValue: 'United Overseas Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 100,
      displayName: 'FirstRand Bank',
      displayValue: 'FirstRand Bank',
      actualValue: 'FirstRand Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 101,
      displayName: 'Industrial Bank of Korea',
      displayValue: 'Industrial Bank of Korea',
      actualValue: 'Industrial Bank of Korea',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 102,
      displayName: 'KEB Hana Bank',
      displayValue: 'KEB Hana Bank',
      actualValue: 'KEB Hana Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 103,
      displayName: 'Kookmin Bank',
      displayValue: 'Kookmin Bank',
      actualValue: 'Kookmin Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 104,
      displayName: 'Shinhan Bank',
      displayValue: 'Shinhan Bank',
      actualValue: 'Shinhan Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 105,
      displayName: 'Woori Bank',
      displayValue: 'Woori Bank',
      actualValue: 'Woori Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 106,
      displayName: 'Bank of Ceylon',
      displayValue: 'Bank of Ceylon',
      actualValue: 'Bank of Ceylon',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 107,
      displayName: 'Credit Suisse',
      displayValue: 'Credit Suisse',
      actualValue: 'Credit Suisse',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 108,
      displayName: 'Krung Thai Bank',
      displayValue: 'Krung Thai Bank',
      actualValue: 'Krung Thai Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 109,
      displayName: 'Abu Dhabi Commercial Bank',
      displayValue: 'Abu Dhabi Commercial Bank',
      actualValue: 'Abu Dhabi Commercial Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 110,
      displayName: 'Emirates NBD',
      displayValue: 'Emirates NBD',
      actualValue: 'Emirates NBD',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 111,
      displayName: 'First Abu Dhabi Bank',
      displayValue: 'First Abu Dhabi Bank',
      actualValue: 'First Abu Dhabi Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 112,
      displayName: 'American Express',
      displayValue: 'American Express',
      actualValue: 'American Express',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 113,
      displayName: 'Bank of America',
      displayValue: 'Bank of America',
      actualValue: 'Bank of America',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 114,
      displayName: 'Citibank India',
      displayValue: 'Citibank India',
      actualValue: 'Citibank India',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 115,
      displayName: 'JPMorgan Chase',
      displayValue: 'JPMorgan Chase',
      actualValue: 'JPMorgan Chase',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 116,
      displayName: 'Access Bank',
      displayValue: 'Access Bank',
      actualValue: 'Access Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 117,
      displayName: 'Banco Bilbao Vizcaya Argentaria',
      displayValue: 'Banco Bilbao Vizcaya Argentaria',
      actualValue: 'Banco Bilbao Vizcaya Argentaria',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 118,
      displayName: 'Banco BPM',
      displayValue: 'Banco BPM',
      actualValue: 'Banco BPM',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 119,
      displayName: 'Banco de Sabadell',
      displayValue: 'Banco de Sabadell',
      actualValue: 'Banco de Sabadell',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 120,
      displayName: 'Bank of Montreal',
      displayValue: 'Bank of Montreal',
      actualValue: 'Bank of Montreal',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 121,
      displayName: 'Bank of Taiwan',
      displayValue: 'Bank of Taiwan',
      actualValue: 'Bank of Taiwan',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 122,
      displayName: 'Busan Bank',
      displayValue: 'Busan Bank',
      actualValue: 'Busan Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 123,
      displayName: 'Caixa Geral de Depositos',
      displayValue: 'Caixa Geral de Depositos',
      actualValue: 'Caixa Geral de Depositos',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 124,
      displayName: 'Credit Industriel et Commercial',
      displayValue: 'Credit Industriel et Commercial',
      actualValue: 'Credit Industriel et Commercial',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 125,
      displayName: 'DNB Bank',
      displayValue: 'DNB Bank',
      actualValue: 'DNB Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 126,
      displayName: 'DZ Bank',
      displayValue: 'DZ Bank',
      actualValue: 'DZ Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 127,
      displayName: 'Gazprombank',
      displayValue: 'Gazprombank',
      actualValue: 'Gazprombank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 128,
      displayName: 'National Australia Bank',
      displayValue: 'National Australia Bank',
      actualValue: 'National Australia Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 129,
      displayName: 'Intesa Sanpaolo',
      displayValue: 'Intesa Sanpaolo',
      actualValue: 'Intesa Sanpaolo',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 130,
      displayName: 'Natixis',
      displayValue: 'Natixis',
      actualValue: 'Natixis',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 131,
      displayName: 'Raiffeisen Bank International',
      displayValue: 'Raiffeisen Bank International',
      actualValue: 'Raiffeisen Bank International',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 132,
      displayName: 'Skandinaviska Enskilda Banken',
      displayValue: 'Skandinaviska Enskilda Banken',
      actualValue: 'Skandinaviska Enskilda Banken',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 133,
      displayName: 'The Bank of New York Mellon',
      displayValue: 'The Bank of New York Mellon',
      actualValue: 'The Bank of New York Mellon',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 134,
      displayName: 'Toronto Dominion Bank',
      displayValue: 'Toronto Dominion Bank',
      actualValue: 'Toronto Dominion Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 135,
      displayName: 'UBS AG',
      displayValue: 'UBS AG',
      actualValue: 'UBS AG',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 136,
      displayName: 'Wells Fargo Bank',
      displayValue: 'Wells Fargo Bank',
      actualValue: 'Wells Fargo Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 137,
      displayName: 'Zurcher Kantonalbank',
      displayValue: 'Zurcher Kantonalbank',
      actualValue: 'Zurcher Kantonalbank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 138,
      displayName: 'Ujjivan Small Finance Bank',
      displayValue: 'Ujjivan Small Finance Bank',
      actualValue: 'Ujjivan Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 139,
      displayName: 'Jana Small Finance Bank',
      displayValue: 'Jana Small Finance Bank',
      actualValue: 'Jana Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 140,
      displayName: 'Equitas Small Finance Bank',
      displayValue: 'Equitas Small Finance Bank',
      actualValue: 'Equitas Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 141,
      displayName: 'AU Small Finance Bank',
      displayValue: 'AU Small Finance Bank',
      actualValue: 'AU Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 142,
      displayName: 'Capital Small Finance Bank',
      displayValue: 'Capital Small Finance Bank',
      actualValue: 'Capital Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 143,
      displayName: 'Fincare Small Finance Bank',
      displayValue: 'Fincare Small Finance Bank',
      actualValue: 'Fincare Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 144,
      displayName: 'ESAF Small Finance Bank',
      displayValue: 'ESAF Small Finance Bank',
      actualValue: 'ESAF Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 145,
      displayName: 'North East Small Finance Bank',
      displayValue: 'North East Small Finance Bank',
      actualValue: 'North East Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 146,
      displayName: 'Suryoday Small Finance Bank',
      displayValue: 'Suryoday Small Finance Bank',
      actualValue: 'Suryoday Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 147,
      displayName: 'Unity Small Finance Bank',
      displayValue: 'Unity Small Finance Bank',
      actualValue: 'Unity Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 148,
      displayName: 'Utkarsh Small Finance Bank',
      displayValue: 'Utkarsh Small Finance Bank',
      actualValue: 'Utkarsh Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 149,
      displayName: 'Shivalik Small Finance Bank',
      displayValue: 'Shivalik Small Finance Bank',
      actualValue: 'Shivalik Small Finance Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 150,
      displayName: 'Airtel Payments Bank',
      displayValue: 'Airtel Payments Bank',
      actualValue: 'Airtel Payments Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 151,
      displayName: 'India Post Payments Bank',
      displayValue: 'India Post Payments Bank',
      actualValue: 'India Post Payments Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 152,
      displayName: 'Paytm Payments Bank',
      displayValue: 'Paytm Payments Bank',
      actualValue: 'Paytm Payments Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 153,
      displayName: 'Jio Payments Bank',
      displayValue: 'Jio Payments Bank',
      actualValue: 'Jio Payments Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 154,
      displayName: 'Fino Payments Bank',
      displayValue: 'Fino Payments Bank',
      actualValue: 'Fino Payments Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 155,
      displayName: 'NSDL Payments Bank',
      displayValue: 'NSDL Payments Bank',
      actualValue: 'NSDL Payments Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 156,
      displayName: 'Jharkhand state cooperative bank ltd.',
      displayValue: 'Jharkhand state cooperative bank ltd.',
      actualValue: 'Jharkhand state cooperative bank ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 157,
      displayName: 'The Kerala State Co-operative Bank Ltd.',
      displayValue: 'The Kerala State Co-operative Bank Ltd.',
      actualValue: 'The Kerala State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 158,
      displayName: 'The Andaman and Nicobar State Co-operative Bank Ltd.',
      displayValue: 'The Andaman and Nicobar State Co-operative Bank Ltd.',
      actualValue: 'The Andaman and Nicobar State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 159,
      displayName: 'The Andhra Pradesh State Co-operative Bank Ltd.',
      displayValue: 'The Andhra Pradesh State Co-operative Bank Ltd.',
      actualValue: 'The Andhra Pradesh State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 160,
      displayName: 'The Arunachal Pradesh State co-operative Apex Bank Ltd.',
      displayValue: 'The Arunachal Pradesh State co-operative Apex Bank Ltd.',
      actualValue: 'The Arunachal Pradesh State co-operative Apex Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 161,
      displayName: 'The Assam Co-operative Apex Bank Ltd.',
      displayValue: 'The Assam Co-operative Apex Bank Ltd.',
      actualValue: 'The Assam Co-operative Apex Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 162,
      displayName: 'The Bihar State Co-operative Bank Ltd.',
      displayValue: 'The Bihar State Co-operative Bank Ltd.',
      actualValue: 'The Bihar State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 163,
      displayName: 'The Chandigarh State Co-operative Bank Ltd.',
      displayValue: 'The Chandigarh State Co-operative Bank Ltd.',
      actualValue: 'The Chandigarh State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 164,
      displayName: 'The Chhattisgarh Rajya Sahakari Bank.',
      displayValue: 'The Chhattisgarh Rajya Sahakari Bank.',
      actualValue: 'The Chhattisgarh Rajya Sahakari Bank.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 165,
      displayName: 'The Chhattisgarh RajyaSahakari Bank Maryadit',
      displayValue: 'The Chhattisgarh RajyaSahakari Bank Maryadit',
      actualValue: 'The Chhattisgarh RajyaSahakari Bank Maryadit',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 166,
      displayName: 'The Delhi State Co-operative Bank Ltd.',
      displayValue: 'The Delhi State Co-operative Bank Ltd.',
      actualValue: 'The Delhi State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 167,
      displayName: 'The Goa State Co-operative Bank Ltd.',
      displayValue: 'The Goa State Co-operative Bank Ltd.',
      actualValue: 'The Goa State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 168,
      displayName: 'The Gujarat State Co-operative Bank Ltd.',
      displayValue: 'The Gujarat State Co-operative Bank Ltd.',
      actualValue: 'The Gujarat State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 169,
      displayName: 'The Haryana State Co-opertive Apex Bank Ltd.',
      displayValue: 'The Haryana State Co-opertive Apex Bank Ltd.',
      actualValue: 'The Haryana State Co-opertive Apex Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 170,
      displayName: 'The Himachal Pradesh State Co-operative Bank Ltd.',
      displayValue: 'The Himachal Pradesh State Co-operative Bank Ltd.',
      actualValue: 'The Himachal Pradesh State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 171,
      displayName: 'The Jammu and Kashmir State Co-operative Bank Ltd.',
      displayValue: 'The Jammu and Kashmir State Co-operative Bank Ltd.',
      actualValue: 'The Jammu and Kashmir State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 172,
      displayName: 'The Karnataka State Co-operative Apex Bank Ltd.',
      displayValue: 'The Karnataka State Co-operative Apex Bank Ltd.',
      actualValue: 'The Karnataka State Co-operative Apex Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 173,
      displayName: 'The Madhya Pradesh Rajya Sahakari Bank Maryadit',
      displayValue: 'The Madhya Pradesh Rajya Sahakari Bank Maryadit',
      actualValue: 'The Madhya Pradesh Rajya Sahakari Bank Maryadit',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 174,
      displayName: 'The Maharashtra State Co-operative Bank Ltd.',
      displayValue: 'The Maharashtra State Co-operative Bank Ltd.',
      actualValue: 'The Maharashtra State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 175,
      displayName: 'The Manipur State Co-operative Bank Ltd.',
      displayValue: 'The Manipur State Co-operative Bank Ltd.',
      actualValue: 'The Manipur State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 176,
      displayName: 'The Meghalaya Co-operative Apex Bank Ltd.',
      displayValue: 'The Meghalaya Co-operative Apex Bank Ltd.',
      actualValue: 'The Meghalaya Co-operative Apex Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 177,
      displayName: 'The Mizoram Co-operative Apex Bank Ltd.',
      displayValue: 'The Mizoram Co-operative Apex Bank Ltd.',
      actualValue: 'The Mizoram Co-operative Apex Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 178,
      displayName: 'The Nagaland State Co-operative Bank Ltd.',
      displayValue: 'The Nagaland State Co-operative Bank Ltd.',
      actualValue: 'The Nagaland State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 179,
      displayName: 'The Orissa State Co-operative Bank Ltd.',
      displayValue: 'The Orissa State Co-operative Bank Ltd.',
      actualValue: 'The Orissa State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 180,
      displayName: 'The Pondichery State Co-opertive Bank Ltd.',
      displayValue: 'The Pondichery State Co-opertive Bank Ltd.',
      actualValue: 'The Pondichery State Co-opertive Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 181,
      displayName: 'The Punjab State Co-operative Bank Ltd.',
      displayValue: 'The Punjab State Co-operative Bank Ltd.',
      actualValue: 'The Punjab State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 182,
      displayName: 'The Rajasthan State Co-operative Bank Ltd.',
      displayValue: 'The Rajasthan State Co-operative Bank Ltd.',
      actualValue: 'The Rajasthan State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 183,
      displayName: 'The Sikkim State Co-operative Bank Ltd.',
      displayValue: 'The Sikkim State Co-operative Bank Ltd.',
      actualValue: 'The Sikkim State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 184,
      displayName: 'The Tamil Nadu State Apex Co-operative Bank Ltd.',
      displayValue: 'The Tamil Nadu State Apex Co-operative Bank Ltd.',
      actualValue: 'The Tamil Nadu State Apex Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 185,
      displayName: 'The Telangana State Cooperative Apex Bank Ltd.',
      displayValue: 'The Telangana State Cooperative Apex Bank Ltd.',
      actualValue: 'The Telangana State Cooperative Apex Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 186,
      displayName: 'The Tripura State Co-operative Bank Ltd.',
      displayValue: 'The Tripura State Co-operative Bank Ltd.',
      actualValue: 'The Tripura State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 187,
      displayName: 'The Uttar Pradesh Co-operative Bank Ltd.',
      displayValue: 'The Uttar Pradesh Co-operative Bank Ltd.',
      actualValue: 'The Uttar Pradesh Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 188,
      displayName: 'The Uttaranchal Rajya Sahakari Bank Ltd.',
      displayValue: 'The Uttaranchal Rajya Sahakari Bank Ltd.',
      actualValue: 'The Uttaranchal Rajya Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 189,
      displayName: 'The West Bengal State Co-operative Bank Ltd.',
      displayValue: 'The West Bengal State Co-operative Bank Ltd.',
      actualValue: 'The West Bengal State Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 190,
      displayName: 'Abhyudaya Co-operative Bank Ltd.',
      displayValue: 'Abhyudaya Co-operative Bank Ltd.',
      actualValue: 'Abhyudaya Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 191,
      displayName: 'Ahmedabad Mercantile Co-Op Bank Ltd.',
      displayValue: 'Ahmedabad Mercantile Co-Op Bank Ltd.',
      actualValue: 'Ahmedabad Mercantile Co-Op Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 192,
      displayName: 'Amanath Co-operative Bank Ltd.',
      displayValue: 'Amanath Co-operative Bank Ltd.',
      actualValue: 'Amanath Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 193,
      displayName: 'Andhra Pradesh Mahesh Co-Op Urban Bank Ltd.',
      displayValue: 'Andhra Pradesh Mahesh Co-Op Urban Bank Ltd.',
      actualValue: 'Andhra Pradesh Mahesh Co-Op Urban Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 194,
      displayName: 'Bassein Catholic Co-operative Bank Ltd.',
      displayValue: 'Bassein Catholic Co-operative Bank Ltd.',
      actualValue: 'Bassein Catholic Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 195,
      displayName: 'Bharat Co-operative Bank (Mumbai) Ltd.',
      displayValue: 'Bharat Co-operative Bank (Mumbai) Ltd.',
      actualValue: 'Bharat Co-operative Bank (Mumbai) Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 196,
      displayName: 'Bharati Sahakari Bank Limited.',
      displayValue: 'Bharati Sahakari Bank Limited.',
      actualValue: 'Bharati Sahakari Bank Limited.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 197,
      displayName: 'Bombay Mercantile Co-operative Bank Limited',
      displayValue: 'Bombay Mercantile Co-operative Bank Limited',
      actualValue: 'Bombay Mercantile Co-operative Bank Limited',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 198,
      displayName: 'Buldana Urban Cooperative Credit Society',
      displayValue: 'Buldana Urban Cooperative Credit Society',
      actualValue: 'Buldana Urban Cooperative Credit Society',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 199,
      displayName: 'Charminar Co-operative Urban Bank Ltd.',
      displayValue: 'Charminar Co-operative Urban Bank Ltd.',
      actualValue: 'Charminar Co-operative Urban Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 200,
      displayName: 'Citizen Credit Co-operative Bank Ltd.',
      displayValue: 'Citizen Credit Co-operative Bank Ltd.',
      actualValue: 'Citizen Credit Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 201,
      displayName: 'Cosmos Co-operative Bank Ltd.',
      displayValue: 'Cosmos Co-operative Bank Ltd.',
      actualValue: 'Cosmos Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 202,
      displayName: 'Dombivli Nagari Sahakari Bank Ltd.',
      displayValue: 'Dombivli Nagari Sahakari Bank Ltd.',
      actualValue: 'Dombivli Nagari Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 203,
      displayName: 'Darrusalam Co-operative Bank Ltd.',
      displayValue: 'Darrusalam Co-operative Bank Ltd.',
      actualValue: 'Darrusalam Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 204,
      displayName: 'Goa Urban Co-operative Bank Limited.',
      displayValue: 'Goa Urban Co-operative Bank Limited.',
      actualValue: 'Goa Urban Co-operative Bank Limited.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 205,
      displayName: 'Gopinath Patil Parsik Janata Sahakari Bank Ltd.',
      displayValue: 'Gopinath Patil Parsik Janata Sahakari Bank Ltd.',
      actualValue: 'Gopinath Patil Parsik Janata Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 206,
      displayName: 'Greater Bombay Co-operative Bank Limited',
      displayValue: 'Greater Bombay Co-operative Bank Limited',
      actualValue: 'Greater Bombay Co-operative Bank Limited',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 207,
      displayName: 'Indian Mercantile Co-operative Bank Ltd.',
      displayValue: 'Indian Mercantile Co-operative Bank Ltd.',
      actualValue: 'Indian Mercantile Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 208,
      displayName: 'Jalgaon Janata Sahakari Bank Ltd.',
      displayValue: 'Jalgaon Janata Sahakari Bank Ltd.',
      actualValue: 'Jalgaon Janata Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 209,
      displayName: 'Janakalyan Sahakari Bank Ltd.',
      displayValue: 'Janakalyan Sahakari Bank Ltd.',
      actualValue: 'Janakalyan Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 210,
      displayName: 'Janalaxmi Co-operative Bank Ltd.',
      displayValue: 'Janalaxmi Co-operative Bank Ltd.',
      actualValue: 'Janalaxmi Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 211,
      displayName: 'Janata Sahakari Bank Ltd.',
      displayValue: 'Janata Sahakari Bank Ltd.',
      actualValue: 'Janata Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 212,
      displayName: 'Kallappanna Awade Ichalkaranji Janata Sahakari Bank Ltd.',
      displayValue: 'Kallappanna Awade Ichalkaranji Janata Sahakari Bank Ltd.',
      actualValue: 'Kallappanna Awade Ichalkaranji Janata Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 213,
      displayName: 'Kalupur Commercial Co-Op. Bank Ltd.',
      displayValue: 'Kalupur Commercial Co-Op. Bank Ltd.',
      actualValue: 'Kalupur Commercial Co-Op. Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 214,
      displayName: 'Kalyan Janata Sahakari Bank Ltd.',
      displayValue: 'Kalyan Janata Sahakari Bank Ltd.',
      actualValue: 'Kalyan Janata Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 215,
      displayName: 'Karad Urban Co-operative Bank Ltd.',
      displayValue: 'Karad Urban Co-operative Bank Ltd.',
      actualValue: 'Karad Urban Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 216,
      displayName: 'Madhavpura Mercantile Cooperative Bank Ltd.',
      displayValue: 'Madhavpura Mercantile Cooperative Bank Ltd.',
      actualValue: 'Madhavpura Mercantile Cooperative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 217,
      displayName: 'Mahanagar Co-operative Bank Ltd.',
      displayValue: 'Mahanagar Co-operative Bank Ltd.',
      actualValue: 'Mahanagar Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 218,
      displayName: 'Mapusa Urban Co-operative Bank of Goa Ltd.',
      displayValue: 'Mapusa Urban Co-operative Bank of Goa Ltd.',
      actualValue: 'Mapusa Urban Co-operative Bank of Goa Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 219,
      displayName: 'Mehsana Urban Co-Op Bank Ltd.',
      displayValue: 'Mehsana Urban Co-Op Bank Ltd.',
      actualValue: 'Mehsana Urban Co-Op Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 220,
      displayName: 'Nagar Urban Co-operative Bank Ltd.',
      displayValue: 'Nagar Urban Co-operative Bank Ltd.',
      actualValue: 'Nagar Urban Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 221,
      displayName: 'Nagpur Nagrik Sahakari Bank Ltd.',
      displayValue: 'Nagpur Nagrik Sahakari Bank Ltd.',
      actualValue: 'Nagpur Nagrik Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 222,
      displayName: "Nasik Merchant's Co-operative Bank Ltd.",
      displayValue: "Nasik Merchant's Co-operative Bank Ltd.",
      actualValue: "Nasik Merchant's Co-operative Bank Ltd.",
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 223,
      displayName: 'New India Co-operative Bank Ltd.',
      displayValue: 'New India Co-operative Bank Ltd.',
      actualValue: 'New India Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 224,
      displayName: 'NKGSB Co-operative Bank Ltd.',
      displayValue: 'NKGSB Co-operative Bank Ltd.',
      actualValue: 'NKGSB Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 225,
      displayName: 'Nutan Nagarik Sahakari Bank Ltd.',
      displayValue: 'Nutan Nagarik Sahakari Bank Ltd.',
      actualValue: 'Nutan Nagarik Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 226,
      displayName: 'Pravara Sahakari Bank Ltd.',
      displayValue: 'Pravara Sahakari Bank Ltd.',
      actualValue: 'Pravara Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 227,
      displayName: 'Punjab and Maharashtra Co-operative Bank Ltd.',
      displayValue: 'Punjab and Maharashtra Co-operative Bank Ltd.',
      actualValue: 'Punjab and Maharashtra Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 228,
      displayName: 'Rajkot Nagrik Sahakari Bank Ltd.',
      displayValue: 'Rajkot Nagrik Sahakari Bank Ltd.',
      actualValue: 'Rajkot Nagrik Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 229,
      displayName: 'Rohtak Co-Operative Bank Ltd.',
      displayValue: 'Rohtak Co-Operative Bank Ltd.',
      actualValue: 'Rohtak Co-Operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 230,
      displayName: 'Rupee Co-operative Bank Ltd.',
      displayValue: 'Rupee Co-operative Bank Ltd.',
      actualValue: 'Rupee Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 231,
      displayName: 'Sangli Urban Co-operative Bank Ltd.,',
      displayValue: 'Sangli Urban Co-operative Bank Ltd.,',
      actualValue: 'Sangli Urban Co-operative Bank Ltd.,',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 232,
      displayName: 'Saraswat Co-operative Bank Ltd.',
      displayValue: 'Saraswat Co-operative Bank Ltd.',
      actualValue: 'Saraswat Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 233,
      displayName: 'Sardar Bhiladwala Pardi Peoples Coop Bank Ltd.',
      displayValue: 'Sardar Bhiladwala Pardi Peoples Coop Bank Ltd.',
      actualValue: 'Sardar Bhiladwala Pardi Peoples Coop Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 234,
      displayName: 'Shamrao Vithal Co-operative Bank Ltd.',
      displayValue: 'Shamrao Vithal Co-operative Bank Ltd.',
      actualValue: 'Shamrao Vithal Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 235,
      displayName: 'Shikshak Sahakari Bank Ltd.',
      displayValue: 'Shikshak Sahakari Bank Ltd.',
      actualValue: 'Shikshak Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 236,
      displayName: 'Solapur Janata Sahakari Bank Ltd.',
      displayValue: 'Solapur Janata Sahakari Bank Ltd.',
      actualValue: 'Solapur Janata Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 237,
      displayName: 'The Sonipat Urban Co-operative Bank Ltd',
      displayValue: 'The Sonipat Urban Co-operative Bank Ltd',
      actualValue: 'The Sonipat Urban Co-operative Bank Ltd',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 238,
      displayName: 'Surat Peoples Coop Bank Ltd.',
      displayValue: 'Surat Peoples Coop Bank Ltd.',
      actualValue: 'Surat Peoples Coop Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 239,
      displayName: 'Thane Bharat Sahakari Bank Ltd.',
      displayValue: 'Thane Bharat Sahakari Bank Ltd.',
      actualValue: 'Thane Bharat Sahakari Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 240,
      displayName: 'Thane Janata Sahakari Bank',
      displayValue: 'Thane Janata Sahakari Bank',
      actualValue: 'Thane Janata Sahakari Bank',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 241,
      displayName: 'The Akola Janata Commercial Co-operative Bank Ltd.',
      displayValue: 'The Akola Janata Commercial Co-operative Bank Ltd.',
      actualValue: 'The Akola Janata Commercial Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 242,
      displayName: 'The Akola Urban Co-operative Bank Ltd.',
      displayValue: 'The Akola Urban Co-operative Bank Ltd.',
      actualValue: 'The Akola Urban Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 243,
      displayName: 'The Panipat Urban Co-operative Bank Ltd.',
      displayValue: 'The Panipat Urban Co-operative Bank Ltd.',
      actualValue: 'The Panipat Urban Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 244,
      displayName: 'The Kapol Co-operative Bank Ltd.',
      displayValue: 'The Kapol Co-operative Bank Ltd.',
      actualValue: 'The Kapol Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 245,
      displayName: 'The Khamgaon Urban Co-operative Bank Ltd.',
      displayValue: 'The Khamgaon Urban Co-operative Bank Ltd.',
      actualValue: 'The Khamgaon Urban Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 246,
      displayName: 'Vasavi Coop Urban Bank Limited.',
      displayValue: 'Vasavi Coop Urban Bank Limited.',
      actualValue: 'Vasavi Coop Urban Bank Limited.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 247,
      displayName: 'Vidyasagar cooperative bank limited, midnapore.',
      displayValue: 'Vidyasagar cooperative bank limited, midnapore.',
      actualValue: 'Vidyasagar cooperative bank limited, midnapore.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 248,
      displayName: 'Zoroastrian Co-operative Bank Ltd.',
      displayValue: 'Zoroastrian Co-operative Bank Ltd.',
      actualValue: 'Zoroastrian Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 249,
      displayName: 'The Anand Mercantile Co-operative Bank Ltd.',
      displayValue: 'The Anand Mercantile Co-operative Bank Ltd.',
      actualValue: 'The Anand Mercantile Co-operative Bank Ltd.',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    {
      displayOrder: 250,
      displayName: 'SardarGanj Mercantile Co-operative Bank Ltd. Anand',
      displayValue: 'SardarGanj Mercantile Co-operative Bank Ltd. Anand',
      actualValue: 'SardarGanj Mercantile Co-operative Bank Ltd. Anand',
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK,
    },
    // ---------------------- Payment Mode ----------------
    {
      displayOrder: 1,
      displayName: 'Receipt',
      displayValue: 'Receipt',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.RECEIPT,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK_TRANSACTION_TYPE,
    },
    {
      displayOrder: 2,
      displayName: 'Payment',
      displayValue: 'Payment',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.PAYMENT,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK_TRANSACTION_TYPE,
    },
    {
      displayOrder: 3,
      displayName: 'Contra',
      displayValue: 'Contra',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.CONTRA,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BANK_TRANSACTION_TYPE,
    },
    // ---------------------- Bank Transaction Type ----------------
    {
      displayOrder: 1,
      displayName: 'Cheque',
      displayValue: 'Cheque',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.PAYMENT_MODE.CHEQUE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.PAYMENT_MODE,
    },
    {
      displayOrder: 2,
      displayName: 'Cash',
      displayValue: 'Cash',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.PAYMENT_MODE.CASH,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.PAYMENT_MODE,
    },
    {
      displayOrder: 3,
      displayName: 'Online',
      displayValue: 'Online',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.PAYMENT_MODE.ONLINE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.PAYMENT_MODE,
    },
    // ---------------------- OCR Provider Type ----------------
    {
      displayOrder: 1,
      displayName: 'External',
      displayValue: 'External',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.OCR_PROVIDER.EXTERNAL,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.OCR_PROVIDER,
    },
    {
      displayOrder: 2,
      displayName: 'Accomation',
      displayValue: 'Accomation',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.OCR_PROVIDER.ACCOMATION,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.OCR_PROVIDER,
    },
    {
      displayOrder: 3,
      displayName: 'External 2',
      displayValue: 'External 2',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.OCR_PROVIDER.EXTERNAL2,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.OCR_PROVIDER,
    },
    // ---------------------- Vehicle Type ----------------
    {
      displayOrder: 1,
      displayName: 'Regular',
      displayValue: 'Regular',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.VEHICLE_TYPE.REGULAR,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.VEHICLE_TYPE,
    },
    {
      displayOrder: 2,
      displayName: 'Over Dimensional Cargo',
      displayValue: 'Over Dimensional Cargo',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.VEHICLE_TYPE.OVER_DIMENSIONAL_CARGO,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.VEHICLE_TYPE,
    },
    // ---------------------- Invoice Bill Transaction Type ----------------
    {
      displayOrder: 1,
      displayName: 'Regular',
      displayValue: 'Regular',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BILL_TRANSACTION_TYPE.REGULAR,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BILL_TRANSACTION_TYPE,
    },
    {
      displayOrder: 2,
      displayName: 'Bill to – Ship to',
      displayValue: 'Bill to – Ship to',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BILL_TRANSACTION_TYPE.BILL_TO_SHIP_TO,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BILL_TRANSACTION_TYPE,
    },
    {
      displayOrder: 3,
      displayName: 'Bill from – Dispatch from',
      displayValue: 'Bill from – Dispatch from',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BILL_TRANSACTION_TYPE.BILL_FROM_DISPATCH_FROM,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BILL_TRANSACTION_TYPE,
    },
    {
      displayOrder: 4,
      displayName: 'Combination of 2 and 3',
      displayValue: 'Combination of 2 and 3',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BILL_TRANSACTION_TYPE.COMBINATION_OF_2_AND_3,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.BILL_TRANSACTION_TYPE,
    },
    // ---------------------- Mode Type ----------------
    {
      displayOrder: 1,
      displayName: 'Road',
      displayValue: 'Road',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.MODE_TYPE.ROAD,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.MODE_TYPE,
    },
    {
      displayOrder: 2,
      displayName: 'Rail',
      displayValue: 'Rail',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.MODE_TYPE.RAIL,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.MODE_TYPE,
    },
    {
      displayOrder: 3,
      displayName: 'Air',
      displayValue: 'Air',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.MODE_TYPE.AIR,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.MODE_TYPE,
    },
    {
      displayOrder: 4,
      displayName: 'Ship',
      displayValue: 'Ship',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.MODE_TYPE.SHIP,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.MODE_TYPE,
    },
    // ---------------------- Document Type ----------------
    {
      displayOrder: 1,
      displayName: 'Tax Invoice',
      displayValue: 'Tax Invoice',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.DOCUMENT_TYPE.TAX_INVOICE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.DOCUMENT_TYPE,
    },
    {
      displayOrder: 2,
      displayName: 'Bill of Supply',
      displayValue: 'Bill of Supply',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.DOCUMENT_TYPE.BILL_OF_SUPPLY,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.DOCUMENT_TYPE,
    },
    // ---------------------- Supply Type ----------------
    {
      displayOrder: 1,
      displayName: 'Outward',
      displayValue: 'Outward',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.SUPPLY_TYPE.OUTWARD,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUPPLY_TYPE,
    },
    // ---------------------- Sub Type ----------------
    {
      displayOrder: 1,
      displayName: 'Supply',
      displayValue: 'Supply',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.SUB_TYPE.SUPPLY,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUB_TYPE,
    },
    {
      displayOrder: 2,
      displayName: 'Export',
      displayValue: 'Export',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.SUB_TYPE.EXPORT,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUB_TYPE,
    },
    {
      displayOrder: 3,
      displayName: 'SKD/ CKD/ Lots',
      displayValue: 'SKD/ CKD/ Lots',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.SUB_TYPE.SKD_CKD_LOTS,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.SUB_TYPE,
    },
    // ---------------------- Quotation Template Type ----------------
    {
      displayOrder: 1,
      displayName: 'Portrait',
      displayValue: 'Portrait',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.QUOTATION_TEMPLATE_TYPE.PORTRAIT,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.QUOTATION_TEMPLATE_TYPE,
    },
    {
      displayOrder: 2,
      displayName: 'Landscape',
      displayValue: 'Landscape',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.QUOTATION_TEMPLATE_TYPE.LANDSCAPE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.QUOTATION_TEMPLATE_TYPE,
    },
    {
      displayOrder: 3,
      displayName: 'Template 3',
      displayValue: 'Template 3',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.QUOTATION_TEMPLATE_TYPE.ACCO_TEMP,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.QUOTATION_TEMPLATE_TYPE,
    },
    // ---------------------- Quotation Series Reset Type ----------------
    {
      displayOrder: 1,
      displayName: 'Monthly',
      displayValue: 'Monthly',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.QUOTATION_SERIES_RESET_TYPE.MONTHLY,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.QUOTATION_SERIES_RESET_TYPE,
    },
    {
      displayOrder: 2,
      displayName: 'Yearly',
      displayValue: 'Yearly',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.QUOTATION_SERIES_RESET_TYPE.YEARLY,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.QUOTATION_SERIES_RESET_TYPE,
    },
    // ---------------------- GST Applicable ----------------
    {
      displayOrder: 1,
      displayName: 'Applicable',
      displayValue: 'Applicable',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_APPLICABLE.APPLICABLE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_APPLICABLE,
    },
    {
      displayOrder: 2,
      displayName: 'Not Applicable',
      displayValue: 'Not Applicable',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_APPLICABLE.NOT_APPLICABLE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_APPLICABLE,
    },
    // ---------------------- HSN Source ----------------
    {
      displayOrder: 1,
      displayName: 'As per Company/Stock Group',
      displayValue: 'As per Company/Stock Group',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.HSN_SOURCE.AS_PER_COMPANY_STOCK_GROUP,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.HSN_SOURCE,
    },
    {
      displayOrder: 2,
      displayName: 'Specify Details Here',
      displayValue: 'Specify Details Here',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.HSN_SOURCE.SPECIFY_DETAILS_HERE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.HSN_SOURCE,
    },
    {
      displayOrder: 3,
      displayName: 'Use GST Classification',
      displayValue: 'Use GST Classification',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.HSN_SOURCE.USE_GST_CLASSIFICATION,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.HSN_SOURCE,
    },
    {
      displayOrder: 4,
      displayName: 'Specify in Voucher',
      displayValue: 'Specify in Voucher',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.HSN_SOURCE.SPECIFY_IN_VOUCHER,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.HSN_SOURCE,
    },

    // ---------------------- GST Source ----------------
    {
      displayOrder: 1,
      displayName: 'As per Company/Stock Group',
      displayValue: 'As per Company/Stock Group',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_SOURCE.AS_PER_COMPANY_STOCK_GROUP,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_SOURCE,
    },
    {
      displayOrder: 2,
      displayName: 'Specify Details Here',
      displayValue: 'Specify Details Here',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_SOURCE.SPECIFY_DETAILS_HERE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_SOURCE,
    },
    {
      displayOrder: 3,
      displayName: 'Use GST Classification',
      displayValue: 'Use GST Classification',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_SOURCE.USE_GST_CLASSIFICATION,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_SOURCE,
    },
    {
      displayOrder: 4,
      displayName: 'Specify in Voucher',
      displayValue: 'Specify in Voucher',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_SOURCE.SPECIFY_IN_VOUCHER,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_SOURCE,
    },

    // ---------------------- Type Of Supply ----------------
    {
      displayOrder: 1,
      displayName: 'Goods',
      displayValue: 'Goods',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TYPE_OF_SUPPLY.GOODS,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.TYPE_OF_SUPPLY,
    },
    {
      displayOrder: 2,
      displayName: 'Capital Goods',
      displayValue: 'Capital Goods',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TYPE_OF_SUPPLY.CAPITAL_GOODS,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.TYPE_OF_SUPPLY,
    },
    {
      displayOrder: 3,
      displayName: 'Services',
      displayValue: 'Services',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TYPE_OF_SUPPLY.SERVICES,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.TYPE_OF_SUPPLY,
    },
    // ---------------------- Type Of Ledger ----------------
    {
      displayOrder: 1,
      displayName: 'Discount',
      displayValue: 'Discount',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TYPE_OF_LEDGER.DISCOUNT,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.TYPE_OF_LEDGER,
    },
    {
      displayOrder: 2,
      displayName: 'Invoice Rounding',
      displayValue: 'Invoice Rounding',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TYPE_OF_LEDGER.INVOICE_ROUNDING,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.TYPE_OF_LEDGER,
    },
    {
      displayOrder: 3,
      displayName: 'Not Applicable',
      displayValue: 'Not Applicable',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.TYPE_OF_LEDGER.NOT_APPLICABLE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.TYPE_OF_LEDGER,
    },

    // INCLUDE IN ASSESSABLE
    {
      displayOrder: 1,
      displayName: 'Not Applicable',
      displayValue: 'Not Applicable',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.INCLUDE_IN_ASSESSABLE.NOT_APPLICABLE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.INCLUDE_IN_ASSESSABLE,
    },
    {
      displayOrder: 2,
      displayName: 'GST',
      displayValue: 'GST',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.INCLUDE_IN_ASSESSABLE.GST,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.INCLUDE_IN_ASSESSABLE,
    },

    //  APPROPRIATE_TO

    {
      displayOrder: 1,
      displayName: 'Goods',
      displayValue: 'Goods',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.APPROPRIATE_TO.GOODS,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.APPROPRIATE_TO,
    },
    {
      displayOrder: 2,
      displayName: 'Goods and Services',
      displayValue: 'Goods and Services',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.APPROPRIATE_TO.GOOD_AND_SERVICES,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.APPROPRIATE_TO,
    },
    {
      displayOrder: 3,
      displayName: 'Services',
      displayValue: 'Services',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.APPROPRIATE_TO.SERVICES,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.APPROPRIATE_TO,
    },

    // METHOD_OF_CALCULATION

    {
      displayOrder: 1,
      displayName: 'Based on Quantity',
      displayValue: 'Based on Quantity',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.METHOD_OF_CALCULATION.BASED_ON_QUANTITY,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.METHOD_OF_CALCULATION,
    },
    {
      displayOrder: 2,
      displayName: 'Based on Value',
      displayValue: 'Based on Value',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.METHOD_OF_CALCULATION.BASED_ON_VALUE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.METHOD_OF_CALCULATION,
    },
    {
      displayOrder: 3,
      displayName: 'Not Applicable',
      displayValue: 'Not Applicable',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.METHOD_OF_CALCULATION.NOT_APPLICABLE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.METHOD_OF_CALCULATION,
    },

    // GST_SOURCE_FOR_LEDGER

    {
      displayOrder: 1,
      displayName: 'As per Company/Stock Group',
      displayValue: 'As per Company/Stock Group',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_SOURCE.AS_PER_COMPANY_STOCK_GROUP,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_SOURCE_FOR_LEDGER,
    },
    {
      displayOrder: 2,
      displayName: 'Specify Details Here',
      displayValue: 'Specify Details Here',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_SOURCE_FOR_LEDGER.SPECIFY_DETAILS_HERE,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_SOURCE_FOR_LEDGER,
    },
    {
      displayOrder: 3,
      displayName: 'Use GST Classification',
      displayValue: 'Use GST Classification',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_SOURCE_FOR_LEDGER.USE_GST_CLASSIFICATION,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_SOURCE_FOR_LEDGER,
    },
    {
      displayOrder: 4,
      displayName: 'Specify Slab-Based Rates',
      displayValue: 'Specify Slab-Based Rates',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_SOURCE_FOR_LEDGER.SPECIFY_SLAB_BASED_RATES,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_SOURCE_FOR_LEDGER,
    },
    {
      displayOrder: 5,
      displayName: 'Specify in Voucher',
      displayValue: 'Specify in Voucher',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_SOURCE_FOR_LEDGER.SPECIFY_IN_VOUCHER,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_SOURCE_FOR_LEDGER,
    },

    // GST_REGISTRATION_TYPE

    {
      displayOrder: 1,
      displayName: 'Regular',
      displayValue: 'Regular',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_REGISTRATION_TYPE.REGULAR,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_REGISTRATION_TYPE,
    },
    {
      displayOrder: 2,
      displayName: 'Composition',
      displayValue: 'Composition',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_REGISTRATION_TYPE.COMPOSITION,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_REGISTRATION_TYPE,
    },
    {
      displayOrder: 3,
      displayName: 'Unregistered/Consumer',
      displayValue: 'Unregistered/Consumer',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_REGISTRATION_TYPE.UNREGISTERED_CONSUMER,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_REGISTRATION_TYPE,
    },
    {
      displayOrder: 4,
      displayName: 'Government Entity / TDS',
      displayValue: 'Government Entity / TDS',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_REGISTRATION_TYPE.GOVERNMENT_ENTITY_TDS,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_REGISTRATION_TYPE,
    },
    {
      displayOrder: 5,
      displayName: 'Regular - SEZ',
      displayValue: 'Regular - SEZ',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_REGISTRATION_TYPE.REGULAR_SEZ,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_REGISTRATION_TYPE,
    },
    {
      displayOrder: 6,
      displayName: 'Regular-Deemed Exporter',
      displayValue: 'Regular-Deemed Exporter',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_REGISTRATION_TYPE.REGULAR_DEEMED_EXPORTER,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_REGISTRATION_TYPE,
    },
    {
      displayOrder: 7,
      displayName: 'Regular-Exports (EOU)',
      displayValue: 'Regular-Exports (EOU)',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_REGISTRATION_TYPE.REGULAR_EXPORTS_EOU,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_REGISTRATION_TYPE,
    },
    {
      displayOrder: 8,
      displayName: 'e-Commerce Operator',
      displayValue: 'e-Commerce Operator',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_REGISTRATION_TYPE.E_COMMERCE_OPERATOR,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_REGISTRATION_TYPE,
    },
    {
      displayOrder: 9,
      displayName: 'Input Service Distributor',
      displayValue: 'Input Service Distributor',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_REGISTRATION_TYPE.INPUT_SERVICE_DISTRIBUTOR,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_REGISTRATION_TYPE,
    },
    {
      displayOrder: 10,
      displayName: 'Embassy/UN Body',
      displayValue: 'Embassy/UN Body',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_REGISTRATION_TYPE.EMBASSY_UN_BODY,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_REGISTRATION_TYPE,
    },
    {
      displayOrder: 11,
      displayName: 'Non-Resident Taxpayer',
      displayValue: 'Non-Resident Taxpayer',
      actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.GST_REGISTRATION_TYPE.NON_RESIDENT_TAXPAYER,
      type: LookupMasterDataConstant.LOOKUP_MASTER_DATA_TYPE.GST_REGISTRATION_TYPE,
    },
  ],
  countries: [
    {
      name: 'India',
      states: [
        {
          stateCode: '35',
          name: 'Andaman and Nicobar Islands',
          gstCode: 'AN',
          cities: [
            {
              name: 'Bamboo Flat',
            },
            {
              name: 'Nicobar',
            },
            {
              name: 'Port Blair',
            },
            {
              name: 'South Andaman',
            },
          ],
        },
        {
          stateCode: '37',
          name: 'Andhra Pradesh (New)',
          gstCode: 'AD',
          cities: [
            {
              name: 'Addanki',
            },
            {
              name: 'Adoni',
            },
            {
              name: 'Akasahebpet',
            },
            {
              name: 'Akividu',
            },
            {
              name: 'Akkarampalle',
            },
            {
              name: 'Amalapuram',
            },
            {
              name: 'Amudalavalasa',
            },
            {
              name: 'Anakapalle',
            },
            {
              name: 'Anantapur',
            },
            {
              name: 'Atmakur',
            },
            {
              name: 'Attili',
            },
            {
              name: 'Avanigadda',
            },
            {
              name: 'Badvel',
            },
            {
              name: 'Banganapalle',
            },
            {
              name: 'Bapatla',
            },
            {
              name: 'Betamcherla',
            },
            {
              name: 'Bhattiprolu',
            },
            {
              name: 'Bhimavaram',
            },
            {
              name: 'Bhimunipatnam',
            },
            {
              name: 'Bobbili',
            },
            {
              name: 'Challapalle',
            },
            {
              name: 'Chemmumiahpet',
            },
            {
              name: 'Chilakalurupet',
            },
            {
              name: 'Chinnachowk',
            },
            {
              name: 'Chipurupalle',
            },
            {
              name: 'Chirala',
            },
            {
              name: 'Chittoor',
            },
            {
              name: 'Chodavaram',
            },
            {
              name: 'Cuddapah',
            },
            {
              name: 'Cumbum',
            },
            {
              name: 'Darsi',
            },
            {
              name: 'Dharmavaram',
            },
            {
              name: 'Dhone',
            },
            {
              name: 'Diguvametta',
            },
            {
              name: 'East Godavari',
            },
            {
              name: 'Elamanchili',
            },
            {
              name: 'Ellore',
            },
            {
              name: 'Emmiganur',
            },
            {
              name: 'Erraguntla',
            },
            {
              name: 'Etikoppaka',
            },
            {
              name: 'Gajuwaka',
            },
            {
              name: 'Ganguvada',
            },
            {
              name: 'Gannavaram',
            },
            {
              name: 'Giddalur',
            },
            {
              name: 'Gokavaram',
            },
            {
              name: 'Gorantla',
            },
            {
              name: 'GovindapuramChilakaluripetGuntur',
            },
            {
              name: 'Gudivada',
            },
            {
              name: 'Gudlavalleru',
            },
            {
              name: 'Gudur',
            },
            {
              name: 'Guntakal Junction',
            },
            {
              name: 'Guntur',
            },
            {
              name: 'Hindupur',
            },
            {
              name: 'Ichchapuram',
            },
            {
              name: 'Jaggayyapeta',
            },
            {
              name: 'Jammalamadugu',
            },
            {
              name: 'Kadiri',
            },
            {
              name: 'Kaikalur',
            },
            {
              name: 'Kakinada',
            },
            {
              name: 'Kalyandurg',
            },
            {
              name: 'Kamalapuram',
            },
            {
              name: 'Kandukur',
            },
            {
              name: 'Kanigiri',
            },
            {
              name: 'Kankipadu',
            },
            {
              name: 'Kanuru',
            },
            {
              name: 'Kavali',
            },
            {
              name: 'Kolanukonda',
            },
            {
              name: 'Kondapalle',
            },
            {
              name: 'Korukollu',
            },
            {
              name: 'Kosigi',
            },
            {
              name: 'Kovvur',
            },
            {
              name: 'Krishna',
            },
            {
              name: 'Kuppam',
            },
            {
              name: 'Kurnool',
            },
            {
              name: 'Macherla',
            },
            {
              name: 'Machilipatnam',
            },
            {
              name: 'Madanapalle',
            },
            {
              name: 'Madugula',
            },
            {
              name: 'Mandapeta',
            },
            {
              name: 'Mandasa',
            },
            {
              name: 'Mangalagiri',
            },
            {
              name: 'Markapur',
            },
            {
              name: 'Nagari',
            },
            {
              name: 'Nagireddipalli',
            },
            {
              name: 'Nandigama',
            },
            {
              name: 'Nandikotkur',
            },
            {
              name: 'Nandyal',
            },
            {
              name: 'Narasannapeta',
            },
            {
              name: 'Narasapur',
            },
            {
              name: 'Narasaraopet',
            },
            {
              name: 'Narasingapuram',
            },
            {
              name: 'Narayanavanam',
            },
            {
              name: 'Narsipatnam',
            },
            {
              name: 'Nayudupet',
            },
            {
              name: 'Nellore',
            },
            {
              name: 'Nidadavole',
            },
            {
              name: 'Nuzvid',
            },
            {
              name: 'Ongole',
            },
            {
              name: 'Pakala',
            },
            {
              name: 'Palakollu',
            },
            {
              name: 'Palasa',
            },
            {
              name: 'Palkonda',
            },
            {
              name: 'Pallevada',
            },
            {
              name: 'Palmaner',
            },
            {
              name: 'Parlakimidi',
            },
            {
              name: 'Parvatipuram',
            },
            {
              name: 'Pavuluru',
            },
            {
              name: 'Pedana',
            },
            {
              name: 'pedda nakkalapalem',
            },
            {
              name: 'Peddapuram',
            },
            {
              name: 'Penugonda',
            },
            {
              name: 'Penukonda',
            },
            {
              name: 'Phirangipuram',
            },
            {
              name: 'Pippara',
            },
            {
              name: 'Pithapuram',
            },
            {
              name: 'Polavaram',
            },
            {
              name: 'Ponnur',
            },
            {
              name: 'Ponnuru',
            },
            {
              name: 'Prakasam',
            },
            {
              name: 'Proddatur',
            },
            {
              name: 'Pulivendla',
            },
            {
              name: 'Punganuru',
            },
            {
              name: 'Puttaparthi',
            },
            {
              name: 'Puttur',
            },
            {
              name: 'Rajahmundry',
            },
            {
              name: 'Ramachandrapuram',
            },
            {
              name: 'Ramanayyapeta',
            },
            {
              name: 'Ramapuram',
            },
            {
              name: 'Rampachodavaram',
            },
            {
              name: 'Rayachoti',
            },
            {
              name: 'Rayadrug',
            },
            {
              name: 'Razam',
            },
            {
              name: 'Razampeta',
            },
            {
              name: 'Razole',
            },
            {
              name: 'Renigunta',
            },
            {
              name: 'Repalle',
            },
            {
              name: 'Salur',
            },
            {
              name: 'Samalkot',
            },
            {
              name: 'Sattenapalle',
            },
            {
              name: 'Singarayakonda',
            },
            {
              name: 'Sompeta',
            },
            {
              name: 'Srikakulam',
            },
            {
              name: 'Srisailain',
            },
            {
              name: 'Suluru',
            },
            {
              name: 'Tadepalle',
            },
            {
              name: 'Tadepallegudem',
            },
            {
              name: 'Tadpatri',
            },
            {
              name: 'Tanuku',
            },
            {
              name: 'Tekkali',
            },
            {
              name: 'Tirumala',
            },
            {
              name: 'Tirupati',
            },
            {
              name: 'Tuni',
            },
            {
              name: 'Uravakonda',
            },
            {
              name: 'vadlamuru',
            },
            {
              name: 'Vadlapudi',
            },
            {
              name: 'Venkatagiri',
            },
            {
              name: 'Vepagunta',
            },
            {
              name: 'Vetapalem',
            },
            {
              name: 'Vijayawada',
            },
            {
              name: 'Vinukonda',
            },
            {
              name: 'Visakhapatnam',
            },
            {
              name: 'Vizianagaram',
            },
            {
              name: 'Vizianagaram District',
            },
            {
              name: 'Vuyyuru',
            },
            {
              name: 'West Godavari',
            },
            {
              name: 'Yanam',
            },
            {
              name: 'Yanamalakuduru',
            },
            {
              name: 'Yarada',
            },
          ],
        },
        {
          stateCode: '12',
          name: 'Arunachal Pradesh',
          gstCode: 'AR',
          cities: [
            {
              name: 'Along',
            },
            {
              name: 'Anjaw',
            },
            {
              name: 'Basar',
            },
            {
              name: 'Bomdila',
            },
            {
              name: 'Changlang',
            },
            {
              name: 'Dibang Valley',
            },
            {
              name: 'East Kameng',
            },
            {
              name: 'East Siang',
            },
            {
              name: 'Hayuliang',
            },
            {
              name: 'Itanagar',
            },
            {
              name: 'Khonsa',
            },
            {
              name: 'Kurung Kumey',
            },
            {
              name: 'Lohit District',
            },
            {
              name: 'Lower Dibang Valley',
            },
            {
              name: 'Lower Subansiri',
            },
            {
              name: 'Margherita',
            },
            {
              name: 'Naharlagun',
            },
            {
              name: 'Pasighat',
            },
            {
              name: 'Tawang',
            },
            {
              name: 'Tezu',
            },
            {
              name: 'Tirap',
            },
            {
              name: 'Upper Siang',
            },
            {
              name: 'Upper Subansiri',
            },
            {
              name: 'West Kameng',
            },
            {
              name: 'West Siang',
            },
            {
              name: 'Ziro',
            },
          ],
        },
        {
          stateCode: '18',
          name: 'Assam',
          gstCode: 'AS',
          cities: [
            {
              name: 'Abhayapuri',
            },
            {
              name: 'Amguri',
            },
            {
              name: 'Badarpur',
            },
            {
              name: 'Baksa',
            },
            {
              name: 'Barpathar',
            },
            {
              name: 'Barpeta',
            },
            {
              name: 'Barpeta Road',
            },
            {
              name: 'Basugaon',
            },
            {
              name: 'Bihpuriagaon',
            },
            {
              name: 'Bijni',
            },
            {
              name: 'Bilasipara',
            },
            {
              name: 'Bokajan',
            },
            {
              name: 'Bokakhat',
            },
            {
              name: 'Bongaigaon',
            },
            {
              name: 'Cachar',
            },
            {
              name: 'Chabua',
            },
            {
              name: 'Chapar',
            },
            {
              name: 'Chirang',
            },
            {
              name: 'Darrang',
            },
            {
              name: 'Dergaon',
            },
            {
              name: 'Dhekiajuli',
            },
            {
              name: 'Dhemaji',
            },
            {
              name: 'Dhing',
            },
            {
              name: 'Dhubri',
            },
            {
              name: 'Dibrugarh',
            },
            {
              name: 'Digboi',
            },
            {
              name: 'Dima Hasao District',
            },
            {
              name: 'Diphu',
            },
            {
              name: 'Dispur',
            },
            {
              name: 'Duliagaon',
            },
            {
              name: 'Dum Duma',
            },
            {
              name: 'Gauripur',
            },
            {
              name: 'Goalpara',
            },
            {
              name: 'Gohpur',
            },
            {
              name: 'Golaghat',
            },
            {
              name: 'Golakganj',
            },
            {
              name: 'Goshaingaon',
            },
            {
              name: 'Guwahati',
            },
            {
              name: 'Haflong',
            },
            {
              name: 'Hailakandi',
            },
            {
              name: 'Hajo',
            },
            {
              name: 'Hojai',
            },
            {
              name: 'Howli',
            },
            {
              name: 'Jogighopa',
            },
            {
              name: 'Jorhat',
            },
            {
              name: 'Kamrup',
            },
            {
              name: 'Kamrup Metropolitan',
            },
            {
              name: 'Karbi Anglong',
            },
            {
              name: 'Karimganj',
            },
            {
              name: 'Kharupatia',
            },
            {
              name: 'Kokrajhar',
            },
            {
              name: 'Lakhimpur',
            },
            {
              name: 'Lakhipur',
            },
            {
              name: 'Lala',
            },
            {
              name: 'Lumding Railway Colony',
            },
            {
              name: 'Mahur',
            },
            {
              name: 'Maibong',
            },
            {
              name: 'Makum',
            },
            {
              name: 'Mangaldai',
            },
            {
              name: 'Mariani',
            },
            {
              name: 'Moranha',
            },
            {
              name: 'Morigaon',
            },
            {
              name: 'Nagaon',
            },
            {
              name: 'Nahorkatiya',
            },
            {
              name: 'Nalbari',
            },
            {
              name: 'Namrup',
            },
            {
              name: 'Nazira',
            },
            {
              name: 'North Guwahati',
            },
            {
              name: 'North Lakhimpur',
            },
            {
              name: 'Numaligarh',
            },
            {
              name: 'Palasbari',
            },
            {
              name: 'Raha',
            },
            {
              name: 'Rangapara',
            },
            {
              name: 'Rangia',
            },
            {
              name: 'Sapatgram',
            },
            {
              name: 'Sarupathar',
            },
            {
              name: 'Sibsagar',
            },
            {
              name: 'Silapathar',
            },
            {
              name: 'Silchar',
            },
            {
              name: 'Soalkuchi',
            },
            {
              name: 'Sonari',
            },
            {
              name: 'Sonitpur',
            },
            {
              name: 'Sorbhog',
            },
            {
              name: 'Tezpur',
            },
            {
              name: 'Tinsukia',
            },
            {
              name: 'Titabar',
            },
            {
              name: 'Udalguri',
            },
          ],
        },
        {
          stateCode: '10',
          name: 'Bihar',
          gstCode: 'BH',
          cities: [
            {
              name: 'Amarpur',
            },
            {
              name: 'Araria',
            },
            {
              name: 'Arrah',
            },
            {
              name: 'Arwal',
            },
            {
              name: 'Asarganj',
            },
            {
              name: 'Aurangabad',
            },
            {
              name: 'Bagaha',
            },
            {
              name: 'Bahadurganj',
            },
            {
              name: 'Bairagnia',
            },
            {
              name: 'Baisi',
            },
            {
              name: 'Bakhtiyarpur',
            },
            {
              name: 'Bangaon',
            },
            {
              name: 'Banka',
            },
            {
              name: 'Banmankhi',
            },
            {
              name: 'Bar Bigha',
            },
            {
              name: 'Barauli',
            },
            {
              name: 'Barh',
            },
            {
              name: 'Barhiya',
            },
            {
              name: 'Bariarpur',
            },
            {
              name: 'Baruni',
            },
            {
              name: 'Begusarai',
            },
            {
              name: 'Belsand',
            },
            {
              name: 'Bettiah',
            },
            {
              name: 'Bhabhua',
            },
            {
              name: 'Bhagalpur',
            },
            {
              name: 'Bhagirathpur',
            },
            {
              name: 'Bhawanipur',
            },
            {
              name: 'Bhojpur',
            },
            {
              name: 'Bihar Sharif',
            },
            {
              name: 'Bihariganj',
            },
            {
              name: 'Bikramganj',
            },
            {
              name: 'Birpur',
            },
            {
              name: 'Buddh Gaya',
            },
            {
              name: 'Buxar',
            },
            {
              name: 'Chakia',
            },
            {
              name: 'Chapra',
            },
            {
              name: 'Chhatapur',
            },
            {
              name: 'Colgong',
            },
            {
              name: 'Dalsingh Sarai',
            },
            {
              name: 'Darbhanga',
            },
            {
              name: 'Daudnagar',
            },
            {
              name: 'Dehri',
            },
            {
              name: 'Dhaka',
            },
            {
              name: 'Dighwara',
            },
            {
              name: 'Dinapore',
            },
            {
              name: 'Dumra',
            },
            {
              name: 'Dumraon',
            },
            {
              name: 'Fatwa',
            },
            {
              name: 'Forbesganj',
            },
            {
              name: 'Gaya',
            },
            {
              name: 'Ghoga',
            },
            {
              name: 'Gopalganj',
            },
            {
              name: 'Hajipur',
            },
            {
              name: 'Hilsa',
            },
            {
              name: 'Hisua',
            },
            {
              name: 'Islampur',
            },
            {
              name: 'Jagdispur',
            },
            {
              name: 'Jahanabad',
            },
            {
              name: 'Jamalpur',
            },
            {
              name: 'Jamui',
            },
            {
              name: 'Jaynagar',
            },
            {
              name: 'Jehanabad',
            },
            {
              name: 'Jha-Jha',
            },
            {
              name: 'Jhanjharpur',
            },
            {
              name: 'Jogbani',
            },
            {
              name: 'Kaimur District',
            },
            {
              name: 'Kasba',
            },
            {
              name: 'Katihar',
            },
            {
              name: 'Khagaria',
            },
            {
              name: 'Khagaul',
            },
            {
              name: 'Kharagpur',
            },
            {
              name: 'Khusropur',
            },
            {
              name: 'Kishanganj',
            },
            {
              name: 'Koath',
            },
            {
              name: 'Koelwar',
            },
            {
              name: 'Lakhisarai',
            },
            {
              name: 'Lalganj',
            },
            {
              name: 'Luckeesarai',
            },
            {
              name: 'Madhepura',
            },
            {
              name: 'Madhubani',
            },
            {
              name: 'Maharajgani',
            },
            {
              name: 'Mairwa',
            },
            {
              name: 'Maner',
            },
            {
              name: 'Manihari',
            },
            {
              name: 'Marhaura',
            },
            {
              name: 'Masaurhi Buzurg',
            },
            {
              name: 'Mohiuddi nagar',
            },
            {
              name: 'Mokameh',
            },
            {
              name: 'Monghyr',
            },
            {
              name: 'Mothihari',
            },
            {
              name: 'Munger',
            },
            {
              name: 'Murliganj',
            },
            {
              name: 'Muzaffarpur',
            },
            {
              name: 'Nabinagar',
            },
            {
              name: 'Nalanda',
            },
            {
              name: 'Nasriganj',
            },
            {
              name: 'Naugachhia',
            },
            {
              name: 'Nawada',
            },
            {
              name: 'Nirmali',
            },
            {
              name: 'Pashchim Champaran',
            },
            {
              name: 'Patna',
            },
            {
              name: 'Piro',
            },
            {
              name: 'Pupri',
            },
            {
              name: 'Purba Champaran',
            },
            {
              name: 'Purnia',
            },
            {
              name: 'Rafiganj',
            },
            {
              name: 'Raghunathpur',
            },
            {
              name: 'Rajgir',
            },
            {
              name: 'Ramnagar',
            },
            {
              name: 'Raxaul',
            },
            {
              name: 'Revelganj',
            },
            {
              name: 'Rohtas',
            },
            {
              name: 'Rusera',
            },
            {
              name: 'Sagauli',
            },
            {
              name: 'Saharsa',
            },
            {
              name: 'Samastipur',
            },
            {
              name: 'Saran',
            },
            {
              name: 'Shahbazpur',
            },
            {
              name: 'Shahpur',
            },
            {
              name: 'Sheikhpura',
            },
            {
              name: 'Sheohar',
            },
            {
              name: 'Sherghati',
            },
            {
              name: 'Silao',
            },
            {
              name: 'Sitamarhi',
            },
            {
              name: 'Siwan',
            },
            {
              name: 'Supaul',
            },
            {
              name: 'Teghra',
            },
            {
              name: 'Tekari',
            },
            {
              name: 'Thakurganj',
            },
            {
              name: 'Vaishali',
            },
            {
              name: 'Waris Aliganj',
            },
          ],
        },
        {
          stateCode: '04',
          name: 'Chandigarh',
          gstCode: 'CH',
          cities: [
            {
              name: 'Chandigarh',
            },
          ],
        },
        {
          stateCode: '22',
          name: 'Chhattisgarh',
          gstCode: 'CT',
          cities: [
            {
              name: 'Akaltara',
            },
            {
              name: 'Ambagarh Chauki',
            },
            {
              name: 'Ambikapur',
            },
            {
              name: 'Arang',
            },
            {
              name: 'Baikunthpur',
            },
            {
              name: 'Balod',
            },
            {
              name: 'Baloda',
            },
            {
              name: 'Baloda Bazar',
            },
            {
              name: 'Basna',
            },
            {
              name: 'Bastar',
            },
            {
              name: 'Bemetara',
            },
            {
              name: 'Bhanpuri',
            },
            {
              name: 'Bhatapara',
            },
            {
              name: 'Bhatgaon',
            },
            {
              name: 'Bhilai',
            },
            {
              name: 'Bijapur',
            },
            {
              name: 'Bilaspur',
            },
            {
              name: 'Champa',
            },
            {
              name: 'Chhuikhadan',
            },
            {
              name: 'Dantewada',
            },
            {
              name: 'Deori',
            },
            {
              name: 'Dhamtari',
            },
            {
              name: 'Dongargaon',
            },
            {
              name: 'Dongargarh',
            },
            {
              name: 'Durg',
            },
            {
              name: 'Gandai',
            },
            {
              name: 'Gariaband',
            },
            {
              name: 'Gaurela',
            },
            {
              name: 'Gharghoda',
            },
            {
              name: 'Gidam',
            },
            {
              name: 'Jagdalpur',
            },
            {
              name: 'Janjgir',
            },
            {
              name: 'Janjgir-Champa',
            },
            {
              name: 'Jashpur',
            },
            {
              name: 'Jashpurnagar',
            },
            {
              name: 'Junagarh',
            },
            {
              name: 'Kabeerdham',
            },
            {
              name: 'Kanker',
            },
            {
              name: 'Katghora',
            },
            {
              name: 'Kawardha',
            },
            {
              name: 'Khairagarh',
            },
            {
              name: 'Khamharia',
            },
            {
              name: 'Kharod',
            },
            {
              name: 'Kharsia',
            },
            {
              name: 'Kirandul',
            },
            {
              name: 'Kondagaon',
            },
            {
              name: 'Korba',
            },
            {
              name: 'Koria',
            },
            {
              name: 'Kota',
            },
            {
              name: 'Kotaparh',
            },
            {
              name: 'Kumhari',
            },
            {
              name: 'Kurud',
            },
            {
              name: 'Lormi',
            },
            {
              name: 'Mahasamund',
            },
            {
              name: 'Mungeli',
            },
            {
              name: 'Narayanpur',
            },
            {
              name: 'Narharpur',
            },
            {
              name: 'Pandaria',
            },
            {
              name: 'Pandatarai',
            },
            {
              name: 'Pasan',
            },
            {
              name: 'Patan',
            },
            {
              name: 'Pathalgaon',
            },
            {
              name: 'Pendra',
            },
            {
              name: 'Pithora',
            },
            {
              name: 'Raigarh',
            },
            {
              name: 'Raipur',
            },
            {
              name: 'Raj Nandgaon',
            },
            {
              name: 'Ramanuj Ganj',
            },
            {
              name: 'Ratanpur',
            },
            {
              name: 'Sakti',
            },
            {
              name: 'Saraipali',
            },
            {
              name: 'Sarangarh',
            },
            {
              name: 'Seorinarayan',
            },
            {
              name: 'Simga',
            },
            {
              name: 'Surguja',
            },
            {
              name: 'Takhatpur',
            },
            {
              name: 'Umarkot',
            },
            {
              name: 'Uttar Bastar Kanker',
            },
          ],
        },
        {
          stateCode: '25',
          name: 'Daman and Diu',
          gstCode: 'DD',
          cities: [
            {
              name: 'Amli',
            },
            {
              name: 'Dadra',
            },
            {
              name: 'Dadra & Nagar Haveli',
            },
            {
              name: 'Daman',
            },
            {
              name: 'Diu',
            },
            {
              name: 'Silvassa',
            },
          ],
        },
        {
          stateCode: '07',
          name: 'Delhi',
          gstCode: 'DL',
          cities: [
            {
              name: 'Alipur',
            },
            {
              name: 'Bawana',
            },
            {
              name: 'Central Delhi',
            },
            {
              name: 'Delhi',
            },
            {
              name: 'Deoli',
            },
            {
              name: 'East Delhi',
            },
            {
              name: 'Karol Bagh',
            },
            {
              name: 'Najafgarh',
            },
            {
              name: 'Nangloi Jat',
            },
            {
              name: 'Narela',
            },
            {
              name: 'New Delhi',
            },
            {
              name: 'North Delhi',
            },
            {
              name: 'North East Delhi',
            },
            {
              name: 'North West Delhi',
            },
            {
              name: 'Pitampura',
            },
            {
              name: 'Rohini',
            },
            {
              name: 'South Delhi',
            },
            {
              name: 'South West Delhi',
            },
            {
              name: 'West Delhi',
            },
          ],
        },
        {
          stateCode: '30',
          name: 'Goa',
          gstCode: 'GA',
          cities: [
            {
              name: 'Aldona',
            },
            {
              name: 'Arambol',
            },
            {
              name: 'Baga',
            },
            {
              name: 'Bambolim',
            },
            {
              name: 'Bandora',
            },
            {
              name: 'Benaulim',
            },
            {
              name: 'Calangute',
            },
            {
              name: 'Candolim',
            },
            {
              name: 'Carapur',
            },
            {
              name: 'Cavelossim',
            },
            {
              name: 'Chicalim',
            },
            {
              name: 'Chinchinim',
            },
            {
              name: 'Colovale',
            },
            {
              name: 'Colva',
            },
            {
              name: 'Cortalim',
            },
            {
              name: 'Cuncolim',
            },
            {
              name: 'Curchorem',
            },
            {
              name: 'Curti',
            },
            {
              name: 'Davorlim',
            },
            {
              name: 'Dicholi',
            },
            {
              name: 'Goa Velha',
            },
            {
              name: 'Guirim',
            },
            {
              name: 'Jua',
            },
            {
              name: 'Kankon',
            },
            {
              name: 'Madgaon',
            },
            {
              name: 'Mapuca',
            },
            {
              name: 'Morjim',
            },
            {
              name: 'Mormugao',
            },
            {
              name: 'Navelim',
            },
            {
              name: 'North Goa',
            },
            {
              name: 'Palle',
            },
            {
              name: 'Panaji',
            },
            {
              name: 'Pernem',
            },
            {
              name: 'Ponda',
            },
            {
              name: 'Quepem',
            },
            {
              name: 'Queula',
            },
            {
              name: 'Raia',
            },
            {
              name: 'Saligao',
            },
            {
              name: 'Sancoale',
            },
            {
              name: 'Sanguem',
            },
            {
              name: 'Sanquelim',
            },
            {
              name: 'Sanvordem',
            },
            {
              name: 'Serula',
            },
            {
              name: 'Solim',
            },
            {
              name: 'South Goa',
            },
            {
              name: 'Taleigao',
            },
            {
              name: 'Vagator',
            },
            {
              name: 'Valpoy',
            },
            {
              name: 'Varca',
            },
            {
              name: 'Vasco da Gama',
            },
          ],
        },
        {
          stateCode: '24',
          name: 'Gujarat',
          gstCode: 'GJ',
          cities: [
            {
              name: 'Abrama',
            },
            {
              name: 'Adalaj',
            },
            {
              name: 'Agol',
            },
            {
              name: 'Ahmedabad',
            },
            {
              name: 'Ahwa',
            },
            {
              name: 'Akrund',
            },
            {
              name: 'Amod',
            },
            {
              name: 'Amreli',
            },
            {
              name: 'Amroli',
            },
            {
              name: 'Anand',
            },
            {
              name: 'Anjar',
            },
            {
              name: 'Ankleshwar',
            },
            {
              name: 'Babra',
            },
            {
              name: 'Bagasara',
            },
            {
              name: 'Bagasra',
            },
            {
              name: 'Bakharla',
            },
            {
              name: 'Balagam',
            },
            {
              name: 'Balasinor',
            },
            {
              name: 'Balisana',
            },
            {
              name: 'Bamanbore',
            },
            {
              name: 'Banas Kantha',
            },
            {
              name: 'Bandia',
            },
            {
              name: 'Bantva',
            },
            {
              name: 'Bardoli',
            },
            {
              name: 'Bedi',
            },
            {
              name: 'Bhachau',
            },
            {
              name: 'Bhadran',
            },
            {
              name: 'Bhandu',
            },
            {
              name: 'Bhanvad',
            },
            {
              name: 'Bharuch',
            },
            {
              name: 'Bhatha',
            },
            {
              name: 'Bhavnagar',
            },
            {
              name: 'Bhayavadar',
            },
            {
              name: 'Bhildi',
            },
            {
              name: 'Bhojpur Dharampur',
            },
            {
              name: 'Bhuj',
            },
            {
              name: 'Bilimora',
            },
            {
              name: 'Bilkha',
            },
            {
              name: 'Borsad',
            },
            {
              name: 'Botad',
            },
            {
              name: 'Chaklasi',
            },
            {
              name: 'Chalala',
            },
            {
              name: 'Chaloda',
            },
            {
              name: 'Champaner',
            },
            {
              name: 'Chanasma',
            },
            {
              name: 'Chhala',
            },
            {
              name: 'Chhota Udepur',
            },
            {
              name: 'Chikhli',
            },
            {
              name: 'Chotila',
            },
            {
              name: 'Chuda',
            },
            {
              name: 'Dabhoda',
            },
            {
              name: 'Dabhoi',
            },
            {
              name: 'Dahegam',
            },
            {
              name: 'Dahod',
            },
            {
              name: 'Dakor',
            },
            {
              name: 'Damnagar',
            },
            {
              name: 'Dandi',
            },
            {
              name: 'Dangs (India)',
            },
            {
              name: 'Danta',
            },
            {
              name: 'Dayapar',
            },
            {
              name: 'Delvada',
            },
            {
              name: 'Delwada',
            },
            {
              name: 'Detroj',
            },
            {
              name: 'Devbhumi Dwarka',
            },
            {
              name: 'Devgadh Bariya',
            },
            {
              name: 'Dhandhuka',
            },
            {
              name: 'Dhanera',
            },
            {
              name: 'Dhansura',
            },
            {
              name: 'Dharampur',
            },
            {
              name: 'Dharasana',
            },
            {
              name: 'Dhari',
            },
            {
              name: 'Dhasa',
            },
            {
              name: 'Dhola',
            },
            {
              name: 'Dholera',
            },
            {
              name: 'Dholka',
            },
            {
              name: 'Dhoraji',
            },
            {
              name: 'Dhrangadhra',
            },
            {
              name: 'Dhrol',
            },
            {
              name: 'Dhuwaran',
            },
            {
              name: 'Disa',
            },
            {
              name: 'Dohad',
            },
            {
              name: 'Dumkhal',
            },
            {
              name: 'Dungarpur',
            },
            {
              name: 'Dwarka',
            },
            {
              name: 'Gadhada',
            },
            {
              name: 'Gandevi',
            },
            {
              name: 'Gandhidham',
            },
            {
              name: 'Gandhinagar',
            },
            {
              name: 'Gariadhar',
            },
            {
              name: 'Ghodasar',
            },
            {
              name: 'Ghogha',
            },
            {
              name: 'Gir Somnath',
            },
            {
              name: 'Godhra',
            },
            {
              name: 'Gondal',
            },
            {
              name: 'Gorwa',
            },
            {
              name: 'Halenda',
            },
            {
              name: 'Halol',
            },
            {
              name: 'Halvad',
            },
            {
              name: 'Hansot',
            },
            {
              name: 'Harij',
            },
            {
              name: 'Harsol',
            },
            {
              name: 'Hathuran',
            },
            {
              name: 'Himatnagar',
            },
            {
              name: 'Idar',
            },
            {
              name: 'Jakhau',
            },
            {
              name: 'Jalalpore',
            },
            {
              name: 'Jalalpur',
            },
            {
              name: 'Jalia',
            },
            {
              name: 'Jambuda',
            },
            {
              name: 'Jambusar',
            },
            {
              name: 'Jamnagar',
            },
            {
              name: 'Jarod',
            },
            {
              name: 'Jasdan',
            },
            {
              name: 'Jetalpur',
            },
            {
              name: 'Jetalsar',
            },
            {
              name: 'Jetpur',
            },
            {
              name: 'Jetpur (Navagadh)',
            },
            {
              name: 'Jhalod',
            },
            {
              name: 'Jhulasan',
            },
            {
              name: 'Jodhpur',
            },
            {
              name: 'Jodhpur (Ahmedabad)',
            },
            {
              name: 'Jodia',
            },
            {
              name: 'Jodiya Bandar',
            },
            {
              name: 'Junagadh',
            },
            {
              name: 'Kachchh',
            },
            {
              name: 'Kachholi',
            },
            {
              name: 'Kadi',
            },
            {
              name: 'Kadod',
            },
            {
              name: 'Kalavad',
            },
            {
              name: 'Kalol',
            },
            {
              name: 'Kandla',
            },
            {
              name: 'Kandla port',
            },
            {
              name: 'Kanodar',
            },
            {
              name: 'Kapadvanj',
            },
            {
              name: 'Karamsad',
            },
            {
              name: 'Kariana',
            },
            {
              name: 'Karjan',
            },
            {
              name: 'Kathor',
            },
            {
              name: 'Katpur',
            },
            {
              name: 'Kawant',
            },
            {
              name: 'Kayavarohan',
            },
            {
              name: 'Kerwada',
            },
            {
              name: 'Keshod',
            },
            {
              name: 'Khambhalia',
            },
            {
              name: 'Khambhat',
            },
            {
              name: 'Khavda',
            },
            {
              name: 'Kheda',
            },
            {
              name: 'Khedbrahma',
            },
            {
              name: 'Khedoi',
            },
            {
              name: 'Kherali',
            },
            {
              name: 'Kheralu',
            },
            {
              name: 'Kodinar',
            },
            {
              name: 'Kosamba',
            },
            {
              name: 'Kothara',
            },
            {
              name: 'Kotharia',
            },
            {
              name: 'Kukarmunda',
            },
            {
              name: 'Kukma',
            },
            {
              name: 'Kundla',
            },
            {
              name: 'Kutch district',
            },
            {
              name: 'Kutiyana',
            },
            {
              name: 'Ladol',
            },
            {
              name: 'Lakhpat',
            },
            {
              name: 'Lakhtar',
            },
            {
              name: 'Lalpur',
            },
            {
              name: 'Langhnaj',
            },
            {
              name: 'Lathi',
            },
            {
              name: 'Limbdi',
            },
            {
              name: 'Limkheda',
            },
            {
              name: 'Lunavada',
            },
            {
              name: 'Madhavpur Ghed',
            },
            {
              name: 'Madhi',
            },
            {
              name: 'Mahemdavad',
            },
            {
              name: 'Mahesana',
            },
            {
              name: 'Mahisa',
            },
            {
              name: 'Mahudha',
            },
            {
              name: 'Mahuva',
            },
            {
              name: 'Mahuva (Surat)',
            },
            {
              name: 'Malpur',
            },
            {
              name: 'Manavadar',
            },
            {
              name: 'Mandal',
            },
            {
              name: 'Mandvi',
            },
            {
              name: 'Mandvi (Surat)',
            },
            {
              name: 'Mangrol',
            },
            {
              name: 'Mangrol (Junagadh)',
            },
            {
              name: 'Mansa',
            },
            {
              name: 'Meghraj',
            },
            {
              name: 'Mehsana',
            },
            {
              name: 'Mendarda',
            },
            {
              name: 'Mithapur',
            },
            {
              name: 'Modasa',
            },
            {
              name: 'Morbi',
            },
            {
              name: 'Morva (Hadaf)',
            },
            {
              name: 'Morwa',
            },
            {
              name: 'Mundra',
            },
            {
              name: 'Nadiad',
            },
            {
              name: 'Nagwa',
            },
            {
              name: 'Naldhara',
            },
            {
              name: 'Naliya',
            },
            {
              name: 'Nargol',
            },
            {
              name: 'Narmada',
            },
            {
              name: 'Naroda',
            },
            {
              name: 'Navsari',
            },
            {
              name: 'Nikora',
            },
            {
              name: 'Nizar',
            },
            {
              name: 'Odadar',
            },
            {
              name: 'Okha',
            },
            {
              name: 'Olpad',
            },
            {
              name: 'Paddhari',
            },
            {
              name: 'Padra',
            },
            {
              name: 'Palanpur',
            },
            {
              name: 'Palanswa',
            },
            {
              name: 'Palitana',
            },
            {
              name: 'Paliyad',
            },
            {
              name: 'Palsana',
            },
            {
              name: 'Panch Mahals',
            },
            {
              name: 'Panchmahal district',
            },
            {
              name: 'Pardi',
            },
            {
              name: 'Parnera',
            },
            {
              name: 'Patan',
            },
            {
              name: 'Pavi Jetpur',
            },
            {
              name: 'Petlad',
            },
            {
              name: 'Pipavav',
            },
            {
              name: 'Piplod',
            },
            {
              name: 'Porbandar',
            },
            {
              name: 'Prabhas Patan',
            },
            {
              name: 'Prantij',
            },
            {
              name: 'Radhanpur',
            },
            {
              name: 'Rajkot',
            },
            {
              name: 'Rajpipla',
            },
            {
              name: 'Rajula',
            },
            {
              name: 'Ranavav',
            },
            {
              name: 'Ranpur',
            },
            {
              name: 'Rapar',
            },
            {
              name: 'Reha',
            },
            {
              name: 'Roha',
            },
            {
              name: 'Sabar Kantha',
            },
            {
              name: 'Sachin',
            },
            {
              name: 'Salaya',
            },
            {
              name: 'Samakhiali',
            },
            {
              name: 'Sanand',
            },
            {
              name: 'Sankheda',
            },
            {
              name: 'Sarbhon',
            },
            {
              name: 'Sardoi',
            },
            {
              name: 'Sarkhej',
            },
            {
              name: 'Sathamba',
            },
            {
              name: 'Savarkundla',
            },
            {
              name: 'Savli',
            },
            {
              name: 'Sayla',
            },
            {
              name: 'Shahpur',
            },
            {
              name: 'Shivrajpur',
            },
            {
              name: 'Siddhpur',
            },
            {
              name: 'Sihor',
            },
            {
              name: 'Sikka',
            },
            {
              name: 'Sinor',
            },
            {
              name: 'Sojitra',
            },
            {
              name: 'Songadh',
            },
            {
              name: 'Supedi',
            },
            {
              name: 'Surat',
            },
            {
              name: 'Surendranagar',
            },
            {
              name: 'Sutrapada',
            },
            {
              name: 'Talaja',
            },
            {
              name: 'Tankara',
            },
            {
              name: 'Tapi',
            },
            {
              name: 'Than',
            },
            {
              name: 'Thangadh',
            },
            {
              name: 'Tharad',
            },
            {
              name: 'Thasra',
            },
            {
              name: 'The Dangs',
            },
            {
              name: 'Umarpada',
            },
            {
              name: 'Umrala',
            },
            {
              name: 'Umreth',
            },
            {
              name: 'Un',
            },
            {
              name: 'Una',
            },
            {
              name: 'Unjha',
            },
            {
              name: 'Upleta',
            },
            {
              name: 'Utran',
            },
            {
              name: 'Vadgam',
            },
            {
              name: 'Vadnagar',
            },
            {
              name: 'Vadodara',
            },
            {
              name: 'Vaghodia',
            },
            {
              name: 'Vaghodia INA',
            },
            {
              name: 'Vallabh Vidyanagar',
            },
            {
              name: 'Vallabhipur',
            },
            {
              name: 'Valsad',
            },
            {
              name: 'Vanala',
            },
            {
              name: 'Vansda',
            },
            {
              name: 'Vanthli',
            },
            {
              name: 'Vapi',
            },
            {
              name: 'Vartej',
            },
            {
              name: 'Vasa',
            },
            {
              name: 'Vasavad',
            },
            {
              name: 'Vaso',
            },
            {
              name: 'Vataman',
            },
            {
              name: 'Vejalpur',
            },
            {
              name: 'Veraval',
            },
            {
              name: 'Vijapur',
            },
            {
              name: 'Vinchhiya',
            },
            {
              name: 'Viramgam',
            },
            {
              name: 'Virpur',
            },
            {
              name: 'Visavadar',
            },
            {
              name: 'Visnagar',
            },
            {
              name: 'Vyara',
            },
            {
              name: 'Wadhai',
            },
            {
              name: 'Wadhwan',
            },
            {
              name: 'Waghai',
            },
            {
              name: 'Wankaner',
            },
          ],
        },
        {
          stateCode: '06',
          name: 'Haryana',
          gstCode: 'HR',
          cities: [
            {
              name: 'Ambala',
            },
            {
              name: 'Asandh',
            },
            {
              name: 'Ateli Mandi',
            },
            {
              name: 'Bahadurgarh',
            },
            {
              name: 'Bara Uchana',
            },
            {
              name: 'Barwala',
            },
            {
              name: 'Bawal',
            },
            {
              name: 'Beri Khas',
            },
            {
              name: 'Bhiwani',
            },
            {
              name: 'Bilaspur',
            },
            {
              name: 'Buriya',
            },
            {
              name: 'Charkhi Dadri',
            },
            {
              name: 'Chhachhrauli',
            },
            {
              name: 'Dabwali',
            },
            {
              name: 'Dharuhera',
            },
            {
              name: 'Ellenabad',
            },
            {
              name: 'Faridabad',
            },
            {
              name: 'Farrukhnagar',
            },
            {
              name: 'Fatehabad',
            },
            {
              name: 'Firozpur Jhirka',
            },
            {
              name: 'Gharaunda',
            },
            {
              name: 'Gohana',
            },
            {
              name: 'Gorakhpur',
            },
            {
              name: 'Gurgaon',
            },
            {
              name: 'Hansi',
            },
            {
              name: 'Hasanpur',
            },
            {
              name: 'Hisar',
            },
            {
              name: 'Hodal',
            },
            {
              name: 'Inda Chhoi',
            },
            {
              name: 'Indri',
            },
            {
              name: 'Jagadhri',
            },
            {
              name: 'Jakhal',
            },
            {
              name: 'Jhajjar',
            },
            {
              name: 'Jind',
            },
            {
              name: 'Kaithal',
            },
            {
              name: 'Kalanaur',
            },
            {
              name: 'Kalanwali',
            },
            {
              name: 'Kanina Khas',
            },
            {
              name: 'Karnal',
            },
            {
              name: 'Kharkhauda',
            },
            {
              name: 'Kheri Sampla',
            },
            {
              name: 'Kurukshetra',
            },
            {
              name: 'Ladwa',
            },
            {
              name: 'Loharu',
            },
            {
              name: 'Maham',
            },
            {
              name: 'Mahendragarh',
            },
            {
              name: 'Mandholi Kalan',
            },
            {
              name: 'Mustafabad',
            },
            {
              name: 'Narayangarh',
            },
            {
              name: 'Narnaul',
            },
            {
              name: 'Narnaund',
            },
            {
              name: 'Narwana',
            },
            {
              name: 'Nilokheri',
            },
            {
              name: 'Nuh',
            },
            {
              name: 'Palwal',
            },
            {
              name: 'Panchkula',
            },
            {
              name: 'Panipat',
            },
            {
              name: 'Pataudi',
            },
            {
              name: 'Pehowa',
            },
            {
              name: 'Pinjaur',
            },
            {
              name: 'Punahana',
            },
            {
              name: 'Pundri',
            },
            {
              name: 'Radaur',
            },
            {
              name: 'Rania',
            },
            {
              name: 'Ratia',
            },
            {
              name: 'Rewari',
            },
            {
              name: 'Rohtak',
            },
            {
              name: 'Safidon',
            },
            {
              name: 'Samalkha',
            },
            {
              name: 'Shadipur Julana',
            },
            {
              name: 'Shahabad',
            },
            {
              name: 'Sirsa',
            },
            {
              name: 'Sohna',
            },
            {
              name: 'Sonipat',
            },
            {
              name: 'Taoru',
            },
            {
              name: 'Thanesar',
            },
            {
              name: 'Tohana',
            },
            {
              name: 'Tosham',
            },
            {
              name: 'Uklana',
            },
            {
              name: 'Yamunanagar',
            },
          ],
        },
        {
          stateCode: '02',
          name: 'Himachal Pradesh',
          gstCode: 'HP',
          cities: [
            {
              name: 'Arki',
            },
            {
              name: 'Baddi',
            },
            {
              name: 'Banjar',
            },
            {
              name: 'Bilaspur',
            },
            {
              name: 'Chamba',
            },
            {
              name: 'Chaupal',
            },
            {
              name: 'Chowari',
            },
            {
              name: 'Chuari Khas',
            },
            {
              name: 'Dagshai',
            },
            {
              name: 'Dalhousie',
            },
            {
              name: 'Daulatpur',
            },
            {
              name: 'Dera Gopipur',
            },
            {
              name: 'Dharamsala',
            },
            {
              name: 'Gagret',
            },
            {
              name: 'Ghumarwin',
            },
            {
              name: 'Hamirpur',
            },
            {
              name: 'Jawala Mukhi',
            },
            {
              name: 'Jogindarnagar',
            },
            {
              name: 'Jubbal',
            },
            {
              name: 'Jutogh',
            },
            {
              name: 'Kalka',
            },
            {
              name: 'Kangar',
            },
            {
              name: 'Kangra',
            },
            {
              name: 'Kasauli',
            },
            {
              name: 'Kinnaur',
            },
            {
              name: 'Kotkhai',
            },
            {
              name: 'Kotla',
            },
            {
              name: 'Kulu',
            },
            {
              name: 'Kyelang',
            },
            {
              name: 'Lahul and Spiti',
            },
            {
              name: 'Manali',
            },
            {
              name: 'Mandi',
            },
            {
              name: 'Nadaun',
            },
            {
              name: 'Nagar',
            },
            {
              name: 'Nagrota',
            },
            {
              name: 'Nahan',
            },
            {
              name: 'Nalagarh',
            },
            {
              name: 'Palampur',
            },
            {
              name: 'Pandoh',
            },
            {
              name: 'Paonta Sahib',
            },
            {
              name: 'Parwanoo',
            },
            {
              name: 'Rajgarh',
            },
            {
              name: 'Rampur',
            },
            {
              name: 'Rohru',
            },
            {
              name: 'Sabathu',
            },
            {
              name: 'Santokhgarh',
            },
            {
              name: 'Sarahan',
            },
            {
              name: 'Sarka Ghat',
            },
            {
              name: 'Seoni',
            },
            {
              name: 'Shimla',
            },
            {
              name: 'Sirmaur',
            },
            {
              name: 'Solan',
            },
            {
              name: 'Sundarnagar',
            },
            {
              name: 'Theog',
            },
            {
              name: 'Tira Sujanpur',
            },
            {
              name: 'Una',
            },
            {
              name: 'Yol',
            },
          ],
        },
        {
          stateCode: '01',
          name: 'Jammu and Kashmir',
          gstCode: 'JK',
          cities: [
            {
              name: 'Akhnur',
            },
            {
              name: 'Anantnag',
            },
            {
              name: 'Awantipur',
            },
            {
              name: 'Badgam',
            },
            {
              name: 'Bandipore',
            },
            {
              name: 'Banihal',
            },
            {
              name: 'Baramula',
            },
            {
              name: 'Batoti',
            },
            {
              name: 'Bhadarwah',
            },
            {
              name: 'Bijbehara',
            },
            {
              name: 'Bishnah',
            },
            {
              name: 'Doda',
            },
            {
              name: 'Ganderbal',
            },
            {
              name: 'Gho Brahmanan de',
            },
            {
              name: 'Hajan',
            },
            {
              name: 'Hiranagar',
            },
            {
              name: 'Jammu',
            },
            {
              name: 'Jaurian',
            },
            {
              name: 'Kathua',
            },
            {
              name: 'Katra',
            },
            {
              name: 'Khaur',
            },
            {
              name: 'Kishtwar',
            },
            {
              name: 'Kud',
            },
            {
              name: 'Kulgam',
            },
            {
              name: 'Kupwara',
            },
            {
              name: 'Ladakh',
            },
            {
              name: 'Magam',
            },
            {
              name: 'Nawanshahr',
            },
            {
              name: 'Noria',
            },
            {
              name: 'Padam',
            },
            {
              name: 'Pahlgam',
            },
            {
              name: 'Parol',
            },
            {
              name: 'Pattan',
            },
            {
              name: 'Pulwama',
            },
            {
              name: 'Punch',
            },
            {
              name: 'Qazigund',
            },
            {
              name: 'Rajaori',
            },
            {
              name: 'Rajauri',
            },
            {
              name: 'Ramban',
            },
            {
              name: 'Ramgarh',
            },
            {
              name: 'Ramnagar',
            },
            {
              name: 'Riasi',
            },
            {
              name: 'Samba',
            },
            {
              name: 'Shupiyan',
            },
            {
              name: 'Sopur',
            },
            {
              name: 'Soyibug',
            },
            {
              name: 'Srinagar',
            },
            {
              name: 'Sumbal',
            },
            {
              name: 'Thang',
            },
            {
              name: 'Thanna Mandi',
            },
            {
              name: 'Tral',
            },
            {
              name: 'Tsrar Sharif',
            },
            {
              name: 'Udhampur',
            },
            {
              name: 'Uri',
            },
          ],
        },
        {
          stateCode: '20',
          name: 'Jharkhand',
          gstCode: 'JH',
          cities: [
            {
              name: 'Bagra',
            },
            {
              name: 'Barka Kana',
            },
            {
              name: 'Barki Saria',
            },
            {
              name: 'Barwadih',
            },
            {
              name: 'Bhojudih',
            },
            {
              name: 'Bokaro',
            },
            {
              name: 'Bundu',
            },
            {
              name: 'Chaibasa',
            },
            {
              name: 'Chakradharpur',
            },
            {
              name: 'Chakulia',
            },
            {
              name: 'Chandil',
            },
            {
              name: 'Chas',
            },
            {
              name: 'Chatra',
            },
            {
              name: 'Chiria',
            },
            {
              name: 'Daltonganj',
            },
            {
              name: 'Deogarh',
            },
            {
              name: 'Dhanbad',
            },
            {
              name: 'Dhanwar',
            },
            {
              name: 'Dugda',
            },
            {
              name: 'Dumka',
            },
            {
              name: 'Garhwa',
            },
            {
              name: 'Ghatsila',
            },
            {
              name: 'Giridih',
            },
            {
              name: 'Gobindpur',
            },
            {
              name: 'Godda',
            },
            {
              name: 'Gomoh',
            },
            {
              name: 'Gopinathpur',
            },
            {
              name: 'Gua',
            },
            {
              name: 'Gumia',
            },
            {
              name: 'Gumla',
            },
            {
              name: 'Hazaribag',
            },
            {
              name: 'Hazaribagh',
            },
            {
              name: 'Hesla',
            },
            {
              name: 'Husainabad',
            },
            {
              name: 'Jagannathpur',
            },
            {
              name: 'Jamadoba',
            },
            {
              name: 'Jamshedpur',
            },
            {
              name: 'Jamtara',
            },
            {
              name: 'Jasidih',
            },
            {
              name: 'Jharia',
            },
            {
              name: 'Jugsalai',
            },
            {
              name: 'Jumri Tilaiya',
            },
            {
              name: 'Kalikapur',
            },
            {
              name: 'Kandra',
            },
            {
              name: 'Kanke',
            },
            {
              name: 'Katras',
            },
            {
              name: 'Kenduadih',
            },
            {
              name: 'Kharsawan',
            },
            {
              name: 'Khunti',
            },
            {
              name: 'Kodarma',
            },
            {
              name: 'Kuju',
            },
            {
              name: 'Latehar',
            },
            {
              name: 'Lohardaga',
            },
            {
              name: 'Madhupur',
            },
            {
              name: 'Malkera',
            },
            {
              name: 'Manoharpur',
            },
            {
              name: 'Mugma',
            },
            {
              name: 'Mushabani',
            },
            {
              name: 'Neturhat',
            },
            {
              name: 'Nirsa',
            },
            {
              name: 'Noamundi',
            },
            {
              name: 'Pakur',
            },
            {
              name: 'Palamu',
            },
            {
              name: 'Pashchim Singhbhum',
            },
            {
              name: 'patamda',
            },
            {
              name: 'Pathardih',
            },
            {
              name: 'Purba Singhbhum',
            },
            {
              name: 'Ramgarh',
            },
            {
              name: 'Ranchi',
            },
            {
              name: 'Ray',
            },
            {
              name: 'Sahibganj',
            },
            {
              name: 'Saraikela',
            },
            {
              name: 'Sarubera',
            },
            {
              name: 'Sijua',
            },
            {
              name: 'Simdega',
            },
            {
              name: 'Sini',
            },
            {
              name: 'Topchanchi',
            },
          ],
        },
        {
          stateCode: '29',
          name: 'Karnataka',
          gstCode: 'KA',
          cities: [
            {
              name: 'Afzalpur',
            },
            {
              name: 'Ajjampur',
            },
            {
              name: 'Aland',
            },
            {
              name: 'Alnavar',
            },
            {
              name: 'Alur',
            },
            {
              name: 'Anekal',
            },
            {
              name: 'Ankola',
            },
            {
              name: 'Annigeri',
            },
            {
              name: 'Arkalgud',
            },
            {
              name: 'Arsikere',
            },
            {
              name: 'Athni',
            },
            {
              name: 'Aurad',
            },
            {
              name: 'Badami',
            },
            {
              name: 'Bagalkot',
            },
            {
              name: 'Bagepalli',
            },
            {
              name: 'Bail-Hongal',
            },
            {
              name: 'Ballari',
            },
            {
              name: 'Banavar',
            },
            {
              name: 'Bangalore Rural',
            },
            {
              name: 'Bangalore Urban',
            },
            {
              name: 'Bangarapet',
            },
            {
              name: 'Bannur',
            },
            {
              name: 'Bantval',
            },
            {
              name: 'Basavakalyan',
            },
            {
              name: 'Basavana Bagevadi',
            },
            {
              name: 'Belagavi',
            },
            {
              name: 'Belluru',
            },
            {
              name: 'Beltangadi',
            },
            {
              name: 'Belur',
            },
            {
              name: 'Bengaluru',
            },
            {
              name: 'Bhadravati',
            },
            {
              name: 'Bhalki',
            },
            {
              name: 'Bhatkal',
            },
            {
              name: 'Bidar',
            },
            {
              name: 'Bilgi',
            },
            {
              name: 'Birur',
            },
            {
              name: 'Byadgi',
            },
            {
              name: 'Byndoor',
            },
            {
              name: 'Canacona',
            },
            {
              name: 'Challakere',
            },
            {
              name: 'Chamrajnagar',
            },
            {
              name: 'Channagiri',
            },
            {
              name: 'Channapatna',
            },
            {
              name: 'Channarayapatna',
            },
            {
              name: 'Chik Ballapur',
            },
            {
              name: 'Chikkaballapur',
            },
            {
              name: 'Chikkamagaluru',
            },
            {
              name: 'Chiknayakanhalli',
            },
            {
              name: 'Chikodi',
            },
            {
              name: 'Chincholi',
            },
            {
              name: 'Chintamani',
            },
            {
              name: 'Chitapur',
            },
            {
              name: 'Chitradurga',
            },
            {
              name: 'Closepet',
            },
            {
              name: 'Coondapoor',
            },
            {
              name: 'Dakshina Kannada',
            },
            {
              name: 'Dandeli',
            },
            {
              name: 'Davanagere',
            },
            {
              name: 'Devanhalli',
            },
            {
              name: 'Dharwad',
            },
            {
              name: 'Dod Ballapur',
            },
            {
              name: 'French Rocks',
            },
            {
              name: 'Gadag',
            },
            {
              name: 'Gadag-Betageri',
            },
            {
              name: 'Gajendragarh',
            },
            {
              name: 'Gangawati',
            },
            {
              name: 'Gangolli',
            },
            {
              name: 'Gokak',
            },
            {
              name: 'Gokarna',
            },
            {
              name: 'Goribidnur',
            },
            {
              name: 'Gorur',
            },
            {
              name: 'Gubbi',
            },
            {
              name: 'Gudibanda',
            },
            {
              name: 'Guledagudda',
            },
            {
              name: 'Gundlupet',
            },
            {
              name: 'Gurmatkal',
            },
            {
              name: 'Hadagalli',
            },
            {
              name: 'Haliyal',
            },
            {
              name: 'Hampi',
            },
            {
              name: 'Hangal',
            },
            {
              name: 'Harihar',
            },
            {
              name: 'Harpanahalli',
            },
            {
              name: 'Hassan',
            },
            {
              name: 'Haveri',
            },
            {
              name: 'Heggadadevankote',
            },
            {
              name: 'Hirekerur',
            },
            {
              name: 'Hiriyur',
            },
            {
              name: 'Holalkere',
            },
            {
              name: 'Hole Narsipur',
            },
            {
              name: 'Homnabad',
            },
            {
              name: 'Honavar',
            },
            {
              name: 'Honnali',
            },
            {
              name: 'Hosanagara',
            },
            {
              name: 'Hosangadi',
            },
            {
              name: 'Hosdurga',
            },
            {
              name: 'Hoskote',
            },
            {
              name: 'Hospet',
            },
            {
              name: 'Hubballi',
            },
            {
              name: 'Hukeri',
            },
            {
              name: 'Hungund',
            },
            {
              name: 'Hunsur',
            },
            {
              name: 'Ilkal',
            },
            {
              name: 'Indi',
            },
            {
              name: 'Jagalur',
            },
            {
              name: 'Jamkhandi',
            },
            {
              name: 'Jevargi',
            },
            {
              name: 'Kadur',
            },
            {
              name: 'Kalaburgi',
            },
            {
              name: 'Kalghatgi',
            },
            {
              name: 'Kampli',
            },
            {
              name: 'Kankanhalli',
            },
            {
              name: 'Karkala',
            },
            {
              name: 'Karwar',
            },
            {
              name: 'Kavalur',
            },
            {
              name: 'Kerur',
            },
            {
              name: 'Khanapur',
            },
            {
              name: 'Kodagu',
            },
            {
              name: 'Kodigenahalli',
            },
            {
              name: 'Kodlipet',
            },
            {
              name: 'Kolar',
            },
            {
              name: 'Kollegal',
            },
            {
              name: 'Konanur',
            },
            {
              name: 'Konnur',
            },
            {
              name: 'Koppa',
            },
            {
              name: 'Koppal',
            },
            {
              name: 'Koratagere',
            },
            {
              name: 'Kotturu',
            },
            {
              name: 'Krishnarajpet',
            },
            {
              name: 'Kudachi',
            },
            {
              name: 'Kudligi',
            },
            {
              name: 'Kumsi',
            },
            {
              name: 'Kumta',
            },
            {
              name: 'Kundgol',
            },
            {
              name: 'Kunigal',
            },
            {
              name: 'Kurgunta',
            },
            {
              name: 'Kushalnagar',
            },
            {
              name: 'Kushtagi',
            },
            {
              name: 'Lakshmeshwar',
            },
            {
              name: 'Lingsugur',
            },
            {
              name: 'Londa',
            },
            {
              name: 'Maddagiri',
            },
            {
              name: 'Maddur',
            },
            {
              name: 'Madikeri',
            },
            {
              name: 'Magadi',
            },
            {
              name: 'Mahalingpur',
            },
            {
              name: 'Malavalli',
            },
            {
              name: 'Malpe',
            },
            {
              name: 'Malur',
            },
            {
              name: 'Mandya',
            },
            {
              name: 'Mangaluru',
            },
            {
              name: 'Manipal',
            },
            {
              name: 'Manvi',
            },
            {
              name: 'Mayakonda',
            },
            {
              name: 'Melukote',
            },
            {
              name: 'Mudbidri',
            },
            {
              name: 'Muddebihal',
            },
            {
              name: 'Mudgal',
            },
            {
              name: 'Mudgere',
            },
            {
              name: 'Mudhol',
            },
            {
              name: 'Mulbagal',
            },
            {
              name: 'Mulgund',
            },
            {
              name: 'Mulki',
            },
            {
              name: 'Mundargi',
            },
            {
              name: 'Mundgod',
            },
            {
              name: 'Munirabad',
            },
            {
              name: 'Murudeshwara',
            },
            {
              name: 'Mysuru',
            },
            {
              name: 'Nagamangala',
            },
            {
              name: 'Nanjangud',
            },
            {
              name: 'Narasimharajapura',
            },
            {
              name: 'Naregal',
            },
            {
              name: 'Nargund',
            },
            {
              name: 'Navalgund',
            },
            {
              name: 'Nelamangala',
            },
            {
              name: 'Nyamti',
            },
            {
              name: 'Pangala',
            },
            {
              name: 'Pavugada',
            },
            {
              name: 'Piriyapatna',
            },
            {
              name: 'Ponnampet',
            },
            {
              name: 'Puttur',
            },
            {
              name: 'Rabkavi',
            },
            {
              name: 'Raichur',
            },
            {
              name: 'Ramanagara',
            },
            {
              name: 'Ranibennur',
            },
            {
              name: 'Raybag',
            },
            {
              name: 'Robertsonpet',
            },
            {
              name: 'Ron',
            },
            {
              name: 'Sadalgi',
            },
            {
              name: 'Sagar',
            },
            {
              name: 'Sakleshpur',
            },
            {
              name: 'Sandur',
            },
            {
              name: 'Sanivarsante',
            },
            {
              name: 'Sankeshwar',
            },
            {
              name: 'Sargur',
            },
            {
              name: 'Saundatti',
            },
            {
              name: 'Savanur',
            },
            {
              name: 'Seram',
            },
            {
              name: 'Shahabad',
            },
            {
              name: 'Shahpur',
            },
            {
              name: 'Shiggaon',
            },
            {
              name: 'Shikarpur',
            },
            {
              name: 'Shimoga',
            },
            {
              name: 'Shirhatti',
            },
            {
              name: 'Shorapur',
            },
            {
              name: 'Shrirangapattana',
            },
            {
              name: 'Siddapur',
            },
            {
              name: 'Sidlaghatta',
            },
            {
              name: 'Sindgi',
            },
            {
              name: 'Sindhnur',
            },
            {
              name: 'Sira',
            },
            {
              name: 'Sirsi',
            },
            {
              name: 'Siruguppa',
            },
            {
              name: 'Someshwar',
            },
            {
              name: 'Somvarpet',
            },
            {
              name: 'Sorab',
            },
            {
              name: 'Sravana Belgola',
            },
            {
              name: 'Sringeri',
            },
            {
              name: 'Srinivaspur',
            },
            {
              name: 'Sulya',
            },
            {
              name: 'Suntikoppa',
            },
            {
              name: 'Talikota',
            },
            {
              name: 'Tarikere',
            },
            {
              name: 'Tekkalakote',
            },
            {
              name: 'Terdal',
            },
            {
              name: 'Tiptur',
            },
            {
              name: 'Tirthahalli',
            },
            {
              name: 'Tirumakudal Narsipur',
            },
            {
              name: 'Tumakuru',
            },
            {
              name: 'Turuvekere',
            },
            {
              name: 'Udupi',
            },
            {
              name: 'Ullal',
            },
            {
              name: 'Uttar Kannada',
            },
            {
              name: 'Vadigenhalli',
            },
            {
              name: 'Vijayapura',
            },
            {
              name: 'Virarajendrapet',
            },
            {
              name: 'Wadi',
            },
            {
              name: 'Yadgir',
            },
            {
              name: 'Yelahanka',
            },
            {
              name: 'Yelandur',
            },
            {
              name: 'Yelbarga',
            },
            {
              name: 'Yellapur',
            },
          ],
        },
        {
          stateCode: '32',
          name: 'Kerala',
          gstCode: 'KL',
          cities: [
            {
              name: 'Adur',
            },
            {
              name: 'Alappuzha',
            },
            {
              name: 'Aluva',
            },
            {
              name: 'Alwaye',
            },
            {
              name: 'Angamali',
            },
            {
              name: 'Aroor',
            },
            {
              name: 'Arukutti',
            },
            {
              name: 'Attingal',
            },
            {
              name: 'Avanoor',
            },
            {
              name: 'Azhikkal',
            },
            {
              name: 'Beypore',
            },
            {
              name: 'Changanacheri',
            },
            {
              name: 'Chelakara',
            },
            {
              name: 'Chengannur',
            },
            {
              name: 'Cherpulassery',
            },
            {
              name: 'Cherthala',
            },
            {
              name: 'Chetwayi',
            },
            {
              name: 'Chittur',
            },
            {
              name: 'Cochin',
            },
            {
              name: 'Dharmadom',
            },
            {
              name: 'Edakkulam',
            },
            {
              name: 'Elur',
            },
            {
              name: 'Erattupetta',
            },
            {
              name: 'Ernakulam',
            },
            {
              name: 'Ferokh',
            },
            {
              name: 'Guruvayur',
            },
            {
              name: 'Idukki',
            },
            {
              name: 'Iringal',
            },
            {
              name: 'Irinjalakuda',
            },
            {
              name: 'Kadakkavoor',
            },
            {
              name: 'Kalamassery',
            },
            {
              name: 'Kalavoor',
            },
            {
              name: 'Kalpetta',
            },
            {
              name: 'Kanhangad',
            },
            {
              name: 'Kannavam',
            },
            {
              name: 'Kannur',
            },
            {
              name: 'Kasaragod',
            },
            {
              name: 'Kattanam',
            },
            {
              name: 'Kayankulam',
            },
            {
              name: 'Kizhake Chalakudi',
            },
            {
              name: 'Kodungallur',
            },
            {
              name: 'Kollam',
            },
            {
              name: 'Kotamangalam',
            },
            {
              name: 'Kottayam',
            },
            {
              name: 'Kovalam',
            },
            {
              name: 'Kozhikode',
            },
            {
              name: 'Kumbalam',
            },
            {
              name: 'Kunnamangalam',
            },
            {
              name: 'Kunnamkulam',
            },
            {
              name: 'Kunnumma',
            },
            {
              name: 'Kutiatodu',
            },
            {
              name: 'Kuttampuzha',
            },
            {
              name: 'Lalam',
            },
            {
              name: 'Mahe',
            },
            {
              name: 'Malappuram',
            },
            {
              name: 'Manjeri',
            },
            {
              name: 'Manjeshwaram',
            },
            {
              name: 'Mannarakkat',
            },
            {
              name: 'Marayur',
            },
            {
              name: 'Mattanur',
            },
            {
              name: 'Mavelikara',
            },
            {
              name: 'Mavoor',
            },
            {
              name: 'Muluppilagadu',
            },
            {
              name: 'Munnar',
            },
            {
              name: 'Muvattupula',
            },
            {
              name: 'Muvattupuzha',
            },
            {
              name: 'Nadapuram',
            },
            {
              name: 'Naduvannur',
            },
            {
              name: 'Nedumangad',
            },
            {
              name: 'Neyyattinkara',
            },
            {
              name: 'Nileshwar',
            },
            {
              name: 'Ottappalam',
            },
            {
              name: 'Palackattumala',
            },
            {
              name: 'Palakkad district',
            },
            {
              name: 'Palghat',
            },
            {
              name: 'Panamaram',
            },
            {
              name: 'Pappinissheri',
            },
            {
              name: 'Paravur Tekkumbhagam',
            },
            {
              name: 'Pariyapuram',
            },
            {
              name: 'Pathanamthitta',
            },
            {
              name: 'Pattanamtitta',
            },
            {
              name: 'Payyanur',
            },
            {
              name: 'Perinthalmanna',
            },
            {
              name: 'Perumbavoor',
            },
            {
              name: 'Perumpavur',
            },
            {
              name: 'Perya',
            },
            {
              name: 'Piravam',
            },
            {
              name: 'Ponmana',
            },
            {
              name: 'Ponnani',
            },
            {
              name: 'Punalur',
            },
            {
              name: 'Ramamangalam',
            },
            {
              name: 'Sharanur',
            },
            {
              name: 'Shertallai',
            },
            {
              name: 'Taliparamba',
            },
            {
              name: 'Thalassery',
            },
            {
              name: 'Thanniyam',
            },
            {
              name: 'Thiruvananthapuram',
            },
            {
              name: 'Thrissur',
            },
            {
              name: 'Tirur',
            },
            {
              name: 'Tiruvalla',
            },
            {
              name: 'Vaikam',
            },
            {
              name: 'Varkala',
            },
            {
              name: 'Vatakara',
            },
            {
              name: 'Vayalar',
            },
            {
              name: 'Vettur',
            },
            {
              name: 'Wayanad',
            },
          ],
        },
        {
          stateCode: '38',
          name: 'Ladakh',
          gstCode: '',
          cities: [
            {
              name: 'Kargil',
            },
            {
              name: 'Leh',
            },
          ],
        },
        {
          stateCode: '31',
          name: 'Lakshadweep Islands',
          gstCode: 'LD',
          cities: [
            {
              name: 'Kavaratti',
            },
            {
              name: 'Lakshadweep',
            },
          ],
        },
        {
          stateCode: '23',
          name: 'Madhya Pradesh',
          gstCode: 'MP',
          cities: [
            {
              name: 'Agar',
            },
            {
              name: 'Ajaigarh',
            },
            {
              name: 'Akodia',
            },
            {
              name: 'Alampur',
            },
            {
              name: 'Alirajpur',
            },
            {
              name: 'Alot',
            },
            {
              name: 'Amanganj',
            },
            {
              name: 'Amarkantak',
            },
            {
              name: 'Amarpatan',
            },
            {
              name: 'Amarwara',
            },
            {
              name: 'Ambah',
            },
            {
              name: 'Amla',
            },
            {
              name: 'Anjad',
            },
            {
              name: 'Antri',
            },
            {
              name: 'Anuppur',
            },
            {
              name: 'Aron',
            },
            {
              name: 'Ashoknagar',
            },
            {
              name: 'Ashta',
            },
            {
              name: 'Babai',
            },
            {
              name: 'Badarwas',
            },
            {
              name: 'Badnawar',
            },
            {
              name: 'Bagh',
            },
            {
              name: 'Bagli',
            },
            {
              name: 'Baihar',
            },
            {
              name: 'Baikunthpur',
            },
            {
              name: 'Bakshwaha',
            },
            {
              name: 'Balaghat',
            },
            {
              name: 'Baldeogarh',
            },
            {
              name: 'Bamna',
            },
            {
              name: 'Bamor Kalan',
            },
            {
              name: 'Bamora',
            },
            {
              name: 'Banda',
            },
            {
              name: 'Barela',
            },
            {
              name: 'Barghat',
            },
            {
              name: 'Bargi',
            },
            {
              name: 'Barhi',
            },
            {
              name: 'Barwani',
            },
            {
              name: 'Basoda',
            },
            {
              name: 'Begamganj',
            },
            {
              name: 'Beohari',
            },
            {
              name: 'Berasia',
            },
            {
              name: 'Betma',
            },
            {
              name: 'Betul',
            },
            {
              name: 'Betul Bazar',
            },
            {
              name: 'Bhabhra',
            },
            {
              name: 'Bhainsdehi',
            },
            {
              name: 'Bhander',
            },
            {
              name: 'Bhanpura',
            },
            {
              name: 'Bhawaniganj',
            },
            {
              name: 'Bhikangaon',
            },
            {
              name: 'Bhind',
            },
            {
              name: 'Bhitarwar',
            },
            {
              name: 'Bhopal',
            },
            {
              name: 'Biaora',
            },
            {
              name: 'Bijawar',
            },
            {
              name: 'Bijrauni',
            },
            {
              name: 'Bodri',
            },
            {
              name: 'Burhanpur',
            },
            {
              name: 'Burhar',
            },
            {
              name: 'Chanderi',
            },
            {
              name: 'Chandia',
            },
            {
              name: 'Chandla',
            },
            {
              name: 'Chhatarpur',
            },
            {
              name: 'Chhindwara',
            },
            {
              name: 'Chichli',
            },
            {
              name: 'Chorhat',
            },
            {
              name: 'Daboh',
            },
            {
              name: 'Dabra',
            },
            {
              name: 'Damoh',
            },
            {
              name: 'Datia',
            },
            {
              name: 'Deori Khas',
            },
            {
              name: 'Depalpur',
            },
            {
              name: 'Dewas',
            },
            {
              name: 'Dhamnod',
            },
            {
              name: 'Dhana',
            },
            {
              name: 'Dhar',
            },
            {
              name: 'Dharampuri',
            },
            {
              name: 'Dindori',
            },
            {
              name: 'Etawa',
            },
            {
              name: 'Gadarwara',
            },
            {
              name: 'Garha Brahman',
            },
            {
              name: 'Garhakota',
            },
            {
              name: 'Gautampura',
            },
            {
              name: 'Ghansor',
            },
            {
              name: 'Gogapur',
            },
            {
              name: 'Gohadi',
            },
            {
              name: 'Govindgarh',
            },
            {
              name: 'Guna',
            },
            {
              name: 'Gurh',
            },
            {
              name: 'Gwalior',
            },
            {
              name: 'Harda',
            },
            {
              name: 'Harda Khas',
            },
            {
              name: 'Harpalpur',
            },
            {
              name: 'Harrai',
            },
            {
              name: 'Harsud',
            },
            {
              name: 'Hatod',
            },
            {
              name: 'Hatta',
            },
            {
              name: 'Hindoria',
            },
            {
              name: 'Hoshangabad',
            },
            {
              name: 'Iawar',
            },
            {
              name: 'Ichhawar',
            },
            {
              name: 'Iklehra',
            },
            {
              name: 'Indore',
            },
            {
              name: 'Isagarh',
            },
            {
              name: 'Itarsi',
            },
            {
              name: 'Jabalpur',
            },
            {
              name: 'Jaisinghnagar',
            },
            {
              name: 'Jaithari',
            },
            {
              name: 'Jamai',
            },
            {
              name: 'Jaora',
            },
            {
              name: 'Jatara',
            },
            {
              name: 'Jawad',
            },
            {
              name: 'Jhabua',
            },
            {
              name: 'Jiran',
            },
            {
              name: 'Jobat',
            },
            {
              name: 'Kailaras',
            },
            {
              name: 'Kaimori',
            },
            {
              name: 'Kannod',
            },
            {
              name: 'Kareli',
            },
            {
              name: 'Karera',
            },
            {
              name: 'Karrapur',
            },
            {
              name: 'Kasrawad',
            },
            {
              name: 'Katangi',
            },
            {
              name: 'Katni',
            },
            {
              name: 'Khachrod',
            },
            {
              name: 'Khailar',
            },
            {
              name: 'Khajuraho Group of Monuments',
            },
            {
              name: 'Khamaria',
            },
            {
              name: 'Khandwa',
            },
            {
              name: 'Khargapur',
            },
            {
              name: 'Khargone',
            },
            {
              name: 'Khategaon',
            },
            {
              name: 'Khilchipur',
            },
            {
              name: 'Khirkiyan',
            },
            {
              name: 'Khujner',
            },
            {
              name: 'Khurai',
            },
            {
              name: 'Kolaras',
            },
            {
              name: 'Korwai',
            },
            {
              name: 'Kotar',
            },
            {
              name: 'Kothi',
            },
            {
              name: 'Kotma',
            },
            {
              name: 'Kotwa',
            },
            {
              name: 'Kukshi',
            },
            {
              name: 'Kumbhraj',
            },
            {
              name: 'Lahar',
            },
            {
              name: 'Lakhnadon',
            },
            {
              name: 'Leteri',
            },
            {
              name: 'Lodhikheda',
            },
            {
              name: 'Machalpur',
            },
            {
              name: 'Madhogarh',
            },
            {
              name: 'Maheshwar',
            },
            {
              name: 'Mahgawan',
            },
            {
              name: 'Maihar',
            },
            {
              name: 'Majholi',
            },
            {
              name: 'Maksi',
            },
            {
              name: 'Malhargarh',
            },
            {
              name: 'Manasa',
            },
            {
              name: 'Manawar',
            },
            {
              name: 'Mandideep',
            },
            {
              name: 'Mandla',
            },
            {
              name: 'Mandleshwar',
            },
            {
              name: 'Mandsaur',
            },
            {
              name: 'Mangawan',
            },
            {
              name: 'Manpur',
            },
            {
              name: 'Mau',
            },
            {
              name: 'Mauganj',
            },
            {
              name: 'Mihona',
            },
            {
              name: 'Mohgaon',
            },
            {
              name: 'Morar',
            },
            {
              name: 'Morena',
            },
            {
              name: 'Multai',
            },
            {
              name: 'Mundi',
            },
            {
              name: 'Mungaoli',
            },
            {
              name: 'Murwara',
            },
            {
              name: 'Nagda',
            },
            {
              name: 'Nagod',
            },
            {
              name: 'Naigarhi',
            },
            {
              name: 'Nainpur',
            },
            {
              name: 'Namli',
            },
            {
              name: 'Naraini',
            },
            {
              name: 'Narayangarh',
            },
            {
              name: 'Narsimhapur',
            },
            {
              name: 'Narsinghgarh',
            },
            {
              name: 'Narwar',
            },
            {
              name: 'Nasrullahganj',
            },
            {
              name: 'Neemuch',
            },
            {
              name: 'Nepanagar',
            },
            {
              name: 'Orchha',
            },
            {
              name: 'Pachmarhi',
            },
            {
              name: 'Palera',
            },
            {
              name: 'Pali',
            },
            {
              name: 'Panagar',
            },
            {
              name: 'Panara',
            },
            {
              name: 'Pandhana',
            },
            {
              name: 'Pandhurna',
            },
            {
              name: 'Panna',
            },
            {
              name: 'Pansemal',
            },
            {
              name: 'Parasia',
            },
            {
              name: 'Patan',
            },
            {
              name: 'Patharia',
            },
            {
              name: 'Pawai',
            },
            {
              name: 'Petlawad',
            },
            {
              name: 'Piploda',
            },
            {
              name: 'Pithampur',
            },
            {
              name: 'Porsa',
            },
            {
              name: 'Punasa',
            },
            {
              name: 'Raghogarh',
            },
            {
              name: 'Rahatgarh',
            },
            {
              name: 'Raisen',
            },
            {
              name: 'Rajgarh',
            },
            {
              name: 'Rajnagar',
            },
            {
              name: 'Rajpur',
            },
            {
              name: 'Rampura',
            },
            {
              name: 'Ranapur',
            },
            {
              name: 'Ratangarh',
            },
            {
              name: 'Ratlam',
            },
            {
              name: 'Rehli',
            },
            {
              name: 'Rehti',
            },
            {
              name: 'Rewa',
            },
            {
              name: 'Sabalgarh',
            },
            {
              name: 'Sagar',
            },
            {
              name: 'Sailana',
            },
            {
              name: 'Sanawad',
            },
            {
              name: 'Sanchi',
            },
            {
              name: 'Sanwer',
            },
            {
              name: 'Sarangpur',
            },
            {
              name: 'Satna',
            },
            {
              name: 'Satwas',
            },
            {
              name: 'Saugor',
            },
            {
              name: 'Sausar',
            },
            {
              name: 'Sehore',
            },
            {
              name: 'Sendhwa',
            },
            {
              name: 'Seondha',
            },
            {
              name: 'Seoni',
            },
            {
              name: 'Seoni Malwa',
            },
            {
              name: 'Shahdol',
            },
            {
              name: 'Shahgarh',
            },
            {
              name: 'Shahpur',
            },
            {
              name: 'Shahpura',
            },
            {
              name: 'Shajapur',
            },
            {
              name: 'Shamgarh',
            },
            {
              name: 'Sheopur',
            },
            {
              name: 'Shivpuri',
            },
            {
              name: 'Shujalpur',
            },
            {
              name: 'Sidhi',
            },
            {
              name: 'Sihora',
            },
            {
              name: 'Simaria',
            },
            {
              name: 'Singoli',
            },
            {
              name: 'Singrauli',
            },
            {
              name: 'Sirmaur',
            },
            {
              name: 'Sironj',
            },
            {
              name: 'Sitamau',
            },
            {
              name: 'Sohagi',
            },
            {
              name: 'Sohagpur',
            },
            {
              name: 'Sultanpur',
            },
            {
              name: 'Susner',
            },
            {
              name: 'Tal',
            },
            {
              name: 'Talen',
            },
            {
              name: 'Tarana',
            },
            {
              name: 'Tekanpur',
            },
            {
              name: 'Tendukheda',
            },
            {
              name: 'Teonthar',
            },
            {
              name: 'Thandla',
            },
            {
              name: 'Tikamgarh',
            },
            {
              name: 'Tirodi',
            },
            {
              name: 'Udaipura',
            },
            {
              name: 'Ujjain',
            },
            {
              name: 'Ukwa',
            },
            {
              name: 'Umaria',
            },
            {
              name: 'Umri',
            },
            {
              name: 'Unhel',
            },
            {
              name: 'Vidisha',
            },
            {
              name: 'Waraseoni',
            },
          ],
        },
        {
          stateCode: '27',
          name: 'Maharashtra',
          gstCode: 'MH',
          cities: [
            {
              name: 'Achalpur',
            },
            {
              name: 'Adawad',
            },
            {
              name: 'Agar Panchaitan',
            },
            {
              name: 'Aheri',
            },
            {
              name: 'Ahmadpur',
            },
            {
              name: 'Ahmednagar',
            },
            {
              name: 'Airoli',
            },
            {
              name: 'Ajara',
            },
            {
              name: 'Akalkot',
            },
            {
              name: 'Akluj',
            },
            {
              name: 'Akola',
            },
            {
              name: 'Akolner',
            },
            {
              name: 'Akot',
            },
            {
              name: 'Akrani',
            },
            {
              name: 'Alandi',
            },
            {
              name: 'Ale',
            },
            {
              name: 'Alibag',
            },
            {
              name: 'Alkuti',
            },
            {
              name: 'Allapalli',
            },
            {
              name: 'Amalner',
            },
            {
              name: 'Amarnath',
            },
            {
              name: 'Ambad',
            },
            {
              name: 'Ambajogai',
            },
            {
              name: 'Ambegaon',
            },
            {
              name: 'Ambernath',
            },
            {
              name: 'Amgaon',
            },
            {
              name: 'Amravati',
            },
            {
              name: 'Andheri',
            },
            {
              name: 'Andura',
            },
            {
              name: 'Anjangaon',
            },
            {
              name: 'Anjarle',
            },
            {
              name: 'Anshing',
            },
            {
              name: 'Arag',
            },
            {
              name: 'Arangaon',
            },
            {
              name: 'Ardhapur',
            },
            {
              name: 'Argaon',
            },
            {
              name: 'Artist Village',
            },
            {
              name: 'Arvi',
            },
            {
              name: 'Ashta',
            },
            {
              name: 'Ashti',
            },
            {
              name: 'Asoda',
            },
            {
              name: 'Assaye',
            },
            {
              name: 'Astagaon',
            },
            {
              name: 'Aundh Satara',
            },
            {
              name: 'Aurangabad',
            },
            {
              name: 'Ausa',
            },
            {
              name: 'Badlapur',
            },
            {
              name: 'Badnapur',
            },
            {
              name: 'Badnera',
            },
            {
              name: 'Bagewadi',
            },
            {
              name: 'Balapur',
            },
            {
              name: 'Balapur Akola district',
            },
            {
              name: 'Ballalpur',
            },
            {
              name: 'Ballard Estate',
            },
            {
              name: 'Ballarpur',
            },
            {
              name: 'Banda Maharashtra',
            },
            {
              name: 'Bandra',
            },
            {
              name: 'Baner',
            },
            {
              name: 'Bankot',
            },
            {
              name: 'Baramati',
            },
            {
              name: 'Barsi',
            },
            {
              name: 'Basmat',
            },
            {
              name: 'Bavdhan',
            },
            {
              name: 'Bawanbir',
            },
            {
              name: 'Beed',
            },
            {
              name: 'Bhadgaon Maharashtra',
            },
            {
              name: 'Bhandara',
            },
            {
              name: 'Bhandardara',
            },
            {
              name: 'Bhandup',
            },
            {
              name: 'Bhayandar',
            },
            {
              name: 'Bhigvan',
            },
            {
              name: 'Bhiwandi',
            },
            {
              name: 'Bhiwapur',
            },
            {
              name: 'Bhokar',
            },
            {
              name: 'Bhokardan',
            },
            {
              name: 'Bhoom',
            },
            {
              name: 'Bhor',
            },
            {
              name: 'Bhudgaon',
            },
            {
              name: 'Bhugaon',
            },
            {
              name: 'Bhusaval',
            },
            {
              name: 'Bijur',
            },
            {
              name: 'Bilashi',
            },
            {
              name: 'Biloli',
            },
            {
              name: 'Boisar',
            },
            {
              name: 'Borgaon Manju',
            },
            {
              name: 'Borivali',
            },
            {
              name: 'Brahmapuri',
            },
            {
              name: 'Breach Candy',
            },
            {
              name: 'Buldana',
            },
            {
              name: 'Byculla',
            },
            {
              name: 'Chakan',
            },
            {
              name: 'Chakur',
            },
            {
              name: 'Chalisgaon',
            },
            {
              name: 'Chanda',
            },
            {
              name: 'Chandgad',
            },
            {
              name: 'Chandor',
            },
            {
              name: 'Chandrapur',
            },
            {
              name: 'Chandur',
            },
            {
              name: 'Chandur Bazar',
            },
            {
              name: 'Chausala',
            },
            {
              name: 'Chembur',
            },
            {
              name: 'Chicholi',
            },
            {
              name: 'Chichondi Patil',
            },
            {
              name: 'Chikhli (Buldhana)',
            },
            {
              name: 'Chikhli (Jalna)',
            },
            {
              name: 'Chimur',
            },
            {
              name: 'Chinchani',
            },
            {
              name: 'Chinchpokli',
            },
            {
              name: 'Chiplun',
            },
            {
              name: 'Chopda',
            },
            {
              name: 'Colaba',
            },
            {
              name: 'Dabhol',
            },
            {
              name: 'Daddi',
            },
            {
              name: 'Dahanu',
            },
            {
              name: 'Dahivel',
            },
            {
              name: 'Dapoli',
            },
            {
              name: 'Darwha',
            },
            {
              name: 'Daryapur',
            },
            {
              name: 'Dattapur',
            },
            {
              name: 'Daulatabad',
            },
            {
              name: 'Daund',
            },
            {
              name: 'Deccan Gymkhana',
            },
            {
              name: 'Deglur',
            },
            {
              name: 'Dehu',
            },
            {
              name: 'Deolali',
            },
            {
              name: 'Deolapar',
            },
            {
              name: 'Deoli',
            },
            {
              name: 'Deoni',
            },
            {
              name: 'Deulgaon Raja',
            },
            {
              name: 'Devrukh',
            },
            {
              name: 'Dharangaon',
            },
            {
              name: 'Dharavi',
            },
            {
              name: 'Dharmabad',
            },
            {
              name: 'Dharur',
            },
            {
              name: 'Dhawalpuri',
            },
            {
              name: 'Dhule',
            },
            {
              name: 'Dhulia',
            },
            {
              name: 'Dighori',
            },
            {
              name: 'Diglur',
            },
            {
              name: 'Digras',
            },
            {
              name: 'Dindori Maharashtra',
            },
            {
              name: 'Diveagar',
            },
            {
              name: 'Dombivli',
            },
            {
              name: 'Dondaicha',
            },
            {
              name: 'Dongri',
            },
            {
              name: 'Dudhani',
            },
            {
              name: 'Durgapur',
            },
            {
              name: 'Durgapur Chandrapur',
            },
            {
              name: 'Erandol',
            },
            {
              name: 'Faizpur',
            },
            {
              name: 'Fort',
            },
            {
              name: 'Gadchiroli',
            },
            {
              name: 'Gadhinglaj',
            },
            {
              name: 'Gangakher',
            },
            {
              name: 'Gangapur',
            },
            {
              name: 'Ganpatipule',
            },
            {
              name: 'Gevrai',
            },
            {
              name: 'Ghargaon',
            },
            {
              name: 'Ghatanji',
            },
            {
              name: 'Ghatkopar',
            },
            {
              name: 'Ghoti Budrukh',
            },
            {
              name: 'Ghugus',
            },
            {
              name: 'Girgaon',
            },
            {
              name: 'Gondia',
            },
            {
              name: 'Gorai',
            },
            {
              name: 'Goregaon',
            },
            {
              name: 'Guhagar',
            },
            {
              name: 'Hadapsar Pune',
            },
            {
              name: 'Hadgaon',
            },
            {
              name: 'Halkarni',
            },
            {
              name: 'Harangul',
            },
            {
              name: 'Harnai',
            },
            {
              name: 'Helwak',
            },
            {
              name: 'Hinganghat',
            },
            {
              name: 'Hingoli',
            },
            {
              name: 'Hirapur',
            },
            {
              name: 'Hirapur Hamesha',
            },
            {
              name: 'Hotgi',
            },
            {
              name: 'Ichalkaranji',
            },
            {
              name: 'Igatpuri',
            },
            {
              name: 'Indapur',
            },
            {
              name: 'Jaisingpur',
            },
            {
              name: 'Jaitapur',
            },
            {
              name: 'Jakhangaon',
            },
            {
              name: 'Jalgaon',
            },
            {
              name: 'Jalgaon Jamod',
            },
            {
              name: 'Jalkot',
            },
            {
              name: 'Jalna',
            },
            {
              name: 'Jamkhed',
            },
            {
              name: 'Jamod',
            },
            {
              name: 'Janephal',
            },
            {
              name: 'Jaoli',
            },
            {
              name: 'Jat Sangli',
            },
            {
              name: 'Jategaon',
            },
            {
              name: 'Jawhar',
            },
            {
              name: 'Jaysingpur',
            },
            {
              name: 'Jejuri',
            },
            {
              name: 'Jintur',
            },
            {
              name: 'Jogeshwari',
            },
            {
              name: 'Juhu',
            },
            {
              name: 'Junnar',
            },
            {
              name: 'Kachurwahi',
            },
            {
              name: 'Kadegaon',
            },
            {
              name: 'Kadus',
            },
            {
              name: 'Kagal',
            },
            {
              name: 'Kaij',
            },
            {
              name: 'Kalamb',
            },
            {
              name: 'Kalamb Osmanabad',
            },
            {
              name: 'Kalamboli',
            },
            {
              name: 'Kalamnuri',
            },
            {
              name: 'Kalas',
            },
            {
              name: 'Kali(DK)',
            },
            {
              name: 'Kalmeshwar',
            },
            {
              name: 'Kalundri',
            },
            {
              name: 'Kalyan',
            },
            {
              name: 'Kalyani Nagar',
            },
            {
              name: 'Kamargaon',
            },
            {
              name: 'Kamatgi',
            },
            {
              name: 'Kamptee',
            },
            {
              name: 'Kandri',
            },
            {
              name: 'Kankauli',
            },
            {
              name: 'Kankavli',
            },
            {
              name: 'Kannad',
            },
            {
              name: 'Karad',
            },
            {
              name: 'Karajagi',
            },
            {
              name: 'Karanja',
            },
            {
              name: 'Karanja Lad',
            },
            {
              name: 'Karjat',
            },
            {
              name: 'Karkamb',
            },
            {
              name: 'Karmala',
            },
            {
              name: 'Kasara',
            },
            {
              name: 'Kasoda',
            },
            {
              name: 'Kati',
            },
            {
              name: 'Katol',
            },
            {
              name: 'Katral',
            },
            {
              name: 'Khadki',
            },
            {
              name: 'Khalapur',
            },
            {
              name: 'Khallar',
            },
            {
              name: 'Khamgaon',
            },
            {
              name: 'Khanapur',
            },
            {
              name: 'Khandala',
            },
            {
              name: 'Khangaon',
            },
            {
              name: 'Khapa',
            },
            {
              name: 'Kharakvasla',
            },
            {
              name: 'Kharda',
            },
            {
              name: 'Kharghar',
            },
            {
              name: 'Kharsundi',
            },
            {
              name: 'Khed',
            },
            {
              name: 'Khetia',
            },
            {
              name: 'Khoni',
            },
            {
              name: 'Khopoli',
            },
            {
              name: 'Khuldabad',
            },
            {
              name: 'Kinwat',
            },
            {
              name: 'Kodoli',
            },
            {
              name: 'Kolhapur',
            },
            {
              name: 'Kondalwadi',
            },
            {
              name: 'Kondhali',
            },
            {
              name: 'Kopar Khairane',
            },
            {
              name: 'Kopargaon',
            },
            {
              name: 'Kopela',
            },
            {
              name: 'Koradi',
            },
            {
              name: 'Koregaon',
            },
            {
              name: 'Koynanagar',
            },
            {
              name: 'Kudal',
            },
            {
              name: 'Kuhi',
            },
            {
              name: 'Kurandvad',
            },
            {
              name: 'Kurankhed',
            },
            {
              name: 'Kurduvadi',
            },
            {
              name: 'Kusumba',
            },
            {
              name: 'Lakhandur',
            },
            {
              name: 'Lanja',
            },
            {
              name: 'Lasalgaon',
            },
            {
              name: 'Latur',
            },
            {
              name: 'Lavasa',
            },
            {
              name: 'Lohogaon',
            },
            {
              name: 'Lonar',
            },
            {
              name: 'Lonavla',
            },
            {
              name: 'Mahabaleshwar',
            },
            {
              name: 'Mahad',
            },
            {
              name: 'Mahape',
            },
            {
              name: 'Mahim',
            },
            {
              name: 'Maindargi',
            },
            {
              name: 'Majalgaon',
            },
            {
              name: 'Makhjan',
            },
            {
              name: 'Malabar Hill',
            },
            {
              name: 'Malad',
            },
            {
              name: 'Malegaon',
            },
            {
              name: 'Malkapur',
            },
            {
              name: 'Malvan',
            },
            {
              name: 'Manchar',
            },
            {
              name: 'Mandangad',
            },
            {
              name: 'Mandhal',
            },
            {
              name: 'Mandwa',
            },
            {
              name: 'Mangaon',
            },
            {
              name: 'Mangrul Pir',
            },
            {
              name: 'Manjlegaon',
            },
            {
              name: 'Mankeshwar',
            },
            {
              name: 'Mankhurd',
            },
            {
              name: 'Manmad',
            },
            {
              name: 'Manor',
            },
            {
              name: 'Mansar',
            },
            {
              name: 'Manwat',
            },
            {
              name: 'Maregaon',
            },
            {
              name: 'Mastiholi',
            },
            {
              name: 'Masur India',
            },
            {
              name: 'Matheran',
            },
            {
              name: 'Matunga',
            },
            {
              name: 'Mazagaon',
            },
            {
              name: 'Mehekar',
            },
            {
              name: 'Mehergaon',
            },
            {
              name: 'Mehkar',
            },
            {
              name: 'Mhasla',
            },
            {
              name: 'Mhasvad',
            },
            {
              name: 'Miraj',
            },
            {
              name: 'Mohadi',
            },
            {
              name: 'Mohol',
            },
            {
              name: 'Mohpa',
            },
            {
              name: 'Mokhada taluka',
            },
            {
              name: 'Mora Maharashtra',
            },
            {
              name: 'Moram',
            },
            {
              name: 'Morsi',
            },
            {
              name: 'Mowad',
            },
            {
              name: 'Mudkhed',
            },
            {
              name: 'Mukher',
            },
            {
              name: 'Mul',
            },
            {
              name: 'Mulher',
            },
            {
              name: 'Mulund',
            },
            {
              name: 'Mumbai',
            },
            {
              name: 'Mumbai Suburban',
            },
            {
              name: 'Murbad',
            },
            {
              name: 'Murgud',
            },
            {
              name: 'Murtajapur',
            },
            {
              name: 'Murud (Raigad)',
            },
            {
              name: 'Murud (Ratnagiri)',
            },
            {
              name: 'Murum',
            },
            {
              name: 'Nadgaon',
            },
            {
              name: 'Nagapur',
            },
            {
              name: 'Nagothana',
            },
            {
              name: 'Nagpur',
            },
            {
              name: 'Nagpur Division',
            },
            {
              name: 'Nala Sopara',
            },
            {
              name: 'Naldurg',
            },
            {
              name: 'Nalegaon',
            },
            {
              name: 'Nampur',
            },
            {
              name: 'Nanded',
            },
            {
              name: 'Nandgaon',
            },
            {
              name: 'Nandnee',
            },
            {
              name: 'Nandura',
            },
            {
              name: 'Nandura Buzurg',
            },
            {
              name: 'Nandurbar',
            },
            {
              name: 'Narayangaon',
            },
            {
              name: 'Nardana',
            },
            {
              name: 'Nariman Point',
            },
            {
              name: 'Narkhed',
            },
            {
              name: 'Nashik',
            },
            {
              name: 'Nashik Division',
            },
            {
              name: 'Navapur',
            },
            {
              name: 'Navi Mumbai',
            },
            {
              name: 'Neral',
            },
            {
              name: 'Nerur',
            },
            {
              name: 'Nevasa',
            },
            {
              name: 'Nighoj',
            },
            {
              name: 'Nilanga',
            },
            {
              name: 'Nipani',
            },
            {
              name: 'Niphad',
            },
            {
              name: 'Nira Narsingpur',
            },
            {
              name: 'Osmanabad',
            },
            {
              name: 'Ozar',
            },
            {
              name: 'Pabal',
            },
            {
              name: 'Pachora',
            },
            {
              name: 'Pahur Maharashtra',
            },
            {
              name: 'Paithan',
            },
            {
              name: 'Palghar',
            },
            {
              name: 'Pali Raigad',
            },
            {
              name: 'Palso',
            },
            {
              name: 'Panchgani',
            },
            {
              name: 'Pandharpur',
            },
            {
              name: 'Pandhurli',
            },
            {
              name: 'Panhala',
            },
            {
              name: 'Panvel',
            },
            {
              name: 'Parbhani',
            },
            {
              name: 'Parel',
            },
            {
              name: 'Parli Vaijnath',
            },
            {
              name: 'Parner',
            },
            {
              name: 'Parola',
            },
            {
              name: 'Parseoni',
            },
            {
              name: 'Partur',
            },
            {
              name: 'Patan',
            },
            {
              name: 'Pathardi',
            },
            {
              name: 'Pathri',
            },
            {
              name: 'Patur',
            },
            {
              name: 'Paturda',
            },
            {
              name: 'Paud',
            },
            {
              name: 'Pauni',
            },
            {
              name: 'Pawni',
            },
            {
              name: 'Pedgaon',
            },
            {
              name: 'Peint',
            },
            {
              name: 'Pen',
            },
            {
              name: 'Phaltan',
            },
            {
              name: 'Phulambri',
            },
            {
              name: 'Piliv',
            },
            {
              name: 'Pimpalgaon Baswant',
            },
            {
              name: 'Pimpalgaon Raja',
            },
            {
              name: 'Pimpri',
            },
            {
              name: 'Pimpri-Chinchwad',
            },
            {
              name: 'Pipri',
            },
            {
              name: 'Powai',
            },
            {
              name: 'Prabhadevi',
            },
            {
              name: 'Prakasha',
            },
            {
              name: 'Pulgaon',
            },
            {
              name: 'Pune',
            },
            {
              name: 'Pune Division',
            },
            {
              name: 'Puntamba',
            },
            {
              name: 'Pural',
            },
            {
              name: 'Purna',
            },
            {
              name: 'Pusad',
            },
            {
              name: 'Radhanagari',
            },
            {
              name: 'Rahata',
            },
            {
              name: 'Rahimatpur',
            },
            {
              name: 'Rahuri',
            },
            {
              name: 'Raigarh',
            },
            {
              name: 'Raireshwar',
            },
            {
              name: 'Rajapur',
            },
            {
              name: 'Rajgurunagar',
            },
            {
              name: 'Rajur',
            },
            {
              name: 'Rajura',
            },
            {
              name: 'Ralegaon',
            },
            {
              name: 'Ramewadi',
            },
            {
              name: 'Ramtek',
            },
            {
              name: 'Ratnagiri',
            },
            {
              name: 'Raver',
            },
            {
              name: 'Renapur',
            },
            {
              name: 'Renavi',
            },
            {
              name: 'Revadanda',
            },
            {
              name: 'Revdanda',
            },
            {
              name: 'Risod',
            },
            {
              name: 'Roha',
            },
            {
              name: 'Sailu',
            },
            {
              name: 'Sakol',
            },
            {
              name: 'Sakoli',
            },
            {
              name: 'Sakri',
            },
            {
              name: 'Samudrapur',
            },
            {
              name: 'Sangameshwar',
            },
            {
              name: 'Sangamner',
            },
            {
              name: 'Sangli',
            },
            {
              name: 'Sangola',
            },
            {
              name: 'Sangrampur Maharashtra',
            },
            {
              name: 'Saoli',
            },
            {
              name: 'Saoner',
            },
            {
              name: 'Sarangkheda',
            },
            {
              name: 'Saswad',
            },
            {
              name: 'Satana',
            },
            {
              name: 'Satara',
            },
            {
              name: 'Satara Division',
            },
            {
              name: 'Satpati',
            },
            {
              name: 'Savantvadi',
            },
            {
              name: 'Savda',
            },
            {
              name: 'Savlaj',
            },
            {
              name: 'Sawantvadi',
            },
            {
              name: 'Selu',
            },
            {
              name: 'Sevagram',
            },
            {
              name: 'Sewri',
            },
            {
              name: 'Shahada',
            },
            {
              name: 'Shahapur',
            },
            {
              name: 'Shedbal',
            },
            {
              name: 'Shegaon',
            },
            {
              name: 'Shevgaon',
            },
            {
              name: 'Shikrapur',
            },
            {
              name: 'Shiraguppi',
            },
            {
              name: 'Shirala',
            },
            {
              name: 'Shirdi',
            },
            {
              name: 'Shirgaon',
            },
            {
              name: 'Shirol',
            },
            {
              name: 'Shirpur',
            },
            {
              name: 'Shirud',
            },
            {
              name: 'Shirwal',
            },
            {
              name: 'Shivaji Nagar',
            },
            {
              name: 'Shrigonda',
            },
            {
              name: 'Sillod',
            },
            {
              name: 'Sindewahi',
            },
            {
              name: 'Sindhudurg',
            },
            {
              name: 'Sindi',
            },
            {
              name: 'Sindkheda',
            },
            {
              name: 'Sinnar',
            },
            {
              name: 'Sion Mumbai',
            },
            {
              name: 'Sironcha',
            },
            {
              name: 'Sirur',
            },
            {
              name: 'Sivala East Godavari district',
            },
            {
              name: 'Solapur',
            },
            {
              name: 'Sonala',
            },
            {
              name: 'Sonegaon',
            },
            {
              name: 'Songir',
            },
            {
              name: 'Sonvad',
            },
            {
              name: 'Soygaon',
            },
            {
              name: 'Srivardhan',
            },
            {
              name: 'Surgana',
            },
            {
              name: 'Taklibhan',
            },
            {
              name: 'Talbid',
            },
            {
              name: 'Talegaon Dabhade',
            },
            {
              name: 'Talegaon Dhamdhere',
            },
            {
              name: 'Taloda',
            },
            {
              name: 'Talode',
            },
            {
              name: 'Tarapur',
            },
            {
              name: 'Tardeo',
            },
            {
              name: 'Tasgaon',
            },
            {
              name: 'Telhara',
            },
            {
              name: 'Thalner',
            },
            {
              name: 'Thane',
            },
            {
              name: 'Trimbak',
            },
            {
              name: 'Trombay',
            },
            {
              name: 'Tuljapur',
            },
            {
              name: 'Tumsar',
            },
            {
              name: 'Udgir',
            },
            {
              name: 'Ulhasnagar',
            },
            {
              name: 'Umarga',
            },
            {
              name: 'Umarkhed',
            },
            {
              name: 'Umred',
            },
            {
              name: 'Uran',
            },
            {
              name: 'Uruli Kanchan',
            },
            {
              name: 'Vada',
            },
            {
              name: 'Vadgaon',
            },
            {
              name: 'Vadner',
            },
            {
              name: 'Vaijapur',
            },
            {
              name: 'Vairag',
            },
            {
              name: 'Valsang',
            },
            {
              name: 'Vangaon',
            },
            {
              name: 'Varangaon',
            },
            {
              name: 'Vashi',
            },
            {
              name: 'Vasind',
            },
            {
              name: 'Vatul',
            },
            {
              name: 'Velas Maharashtra',
            },
            {
              name: 'Velneshwar',
            },
            {
              name: 'Vengurla',
            },
            {
              name: 'Vijaydurg',
            },
            {
              name: 'Vikhroli',
            },
            {
              name: 'Vile Parle',
            },
            {
              name: 'Vinchur',
            },
            {
              name: 'Virar',
            },
            {
              name: 'Vita Maharashtra',
            },
            {
              name: 'Vite',
            },
            {
              name: 'Wadala',
            },
            {
              name: 'Wadgaon',
            },
            {
              name: 'Wadner',
            },
            {
              name: 'Wadwani',
            },
            {
              name: 'Wagholi',
            },
            {
              name: 'Wai',
            },
            {
              name: 'Wakad',
            },
            {
              name: 'Walgaon',
            },
            {
              name: 'Walki',
            },
            {
              name: 'Wani',
            },
            {
              name: 'Wardha',
            },
            {
              name: 'Warora',
            },
            {
              name: 'Warud',
            },
            {
              name: 'Washim',
            },
            {
              name: 'Worli',
            },
            {
              name: 'Yaval',
            },
            {
              name: 'Yavatmal',
            },
            {
              name: 'Yeola',
            },
          ],
        },
        {
          stateCode: '14',
          name: 'Manipur',
          gstCode: 'MN',
          cities: [
            {
              name: 'Bishnupur',
            },
            {
              name: 'Chandel',
            },
            {
              name: 'Churachandpur',
            },
            {
              name: 'Imphal East',
            },
            {
              name: 'Imphal West',
            },
            {
              name: 'Jiribam',
            },
            {
              name: 'Kakching',
            },
            {
              name: 'Kamjong',
            },
            {
              name: 'Kangpokpi',
            },
            {
              name: 'Noney',
            },
            {
              name: 'Pherzawl',
            },
            {
              name: 'Senapati',
            },
            {
              name: 'Tamenglong',
            },
            {
              name: 'Tengnoupal',
            },
            {
              name: 'Thoubal',
            },
            {
              name: 'Ukhrul',
            },
          ],
        },
        {
          stateCode: '17',
          name: 'Meghalaya',
          gstCode: 'ME',
          cities: [
            {
              name: 'Cherrapunji',
            },
            {
              name: 'East Garo Hills',
            },
            {
              name: 'East Jaintia Hills',
            },
            {
              name: 'East Khasi Hills',
            },
            {
              name: 'Mairang',
            },
            {
              name: 'Mankachar',
            },
            {
              name: 'Nongpoh',
            },
            {
              name: 'Nongstoin',
            },
            {
              name: 'North Garo Hills',
            },
            {
              name: 'Ri-Bhoi',
            },
            {
              name: 'Shillong',
            },
            {
              name: 'South Garo Hills',
            },
            {
              name: 'South West Garo Hills',
            },
            {
              name: 'South West Khasi Hills',
            },
            {
              name: 'Tura',
            },
            {
              name: 'West Garo Hills',
            },
            {
              name: 'West Jaintia Hills',
            },
            {
              name: 'West Khasi Hills',
            },
          ],
        },
        {
          stateCode: '15',
          name: 'Mizoram',
          gstCode: 'MI',
          cities: [
            {
              name: 'Aizawl',
            },
            {
              name: 'Champhai',
            },
            {
              name: 'Darlawn',
            },
            {
              name: 'Khawhai',
            },
            {
              name: 'Kolasib',
            },
            {
              name: 'Lawngtlai',
            },
            {
              name: 'Lunglei',
            },
            {
              name: 'Mamit',
            },
            {
              name: 'North Vanlaiphai',
            },
            {
              name: 'Saiha',
            },
            {
              name: 'Sairang',
            },
            {
              name: 'Saitlaw',
            },
            {
              name: 'Serchhip',
            },
            {
              name: 'Thenzawl',
            },
          ],
        },
        {
          stateCode: '13',
          name: 'Nagaland',
          gstCode: 'NL',
          cities: [
            {
              name: 'Dimapur',
            },
            {
              name: 'Kohima',
            },
            {
              name: 'Mokokchung',
            },
            {
              name: 'Mon',
            },
            {
              name: 'Peren',
            },
            {
              name: 'Phek',
            },
            {
              name: 'Tuensang',
            },
            {
              name: 'Tuensang District',
            },
            {
              name: 'Wokha',
            },
            {
              name: 'Zunheboto',
            },
          ],
        },
        {
          stateCode: '21',
          name: 'Odisha',
          gstCode: 'OR',
          cities: [
            {
              name: 'Angul',
            },
            {
              name: 'Angul District',
            },
            {
              name: 'Asika',
            },
            {
              name: 'Athagarh',
            },
            {
              name: 'Bada Barabil',
            },
            {
              name: 'Balangir',
            },
            {
              name: 'Balasore',
            },
            {
              name: 'Baleshwar',
            },
            {
              name: 'Balimila',
            },
            {
              name: 'Balugaon',
            },
            {
              name: 'Banapur',
            },
            {
              name: 'Banki',
            },
            {
              name: 'Banposh',
            },
            {
              name: 'Baragarh',
            },
            {
              name: 'Barbil',
            },
            {
              name: 'Bargarh',
            },
            {
              name: 'Barpali',
            },
            {
              name: 'Basudebpur',
            },
            {
              name: 'Baud',
            },
            {
              name: 'Baudh',
            },
            {
              name: 'Belaguntha',
            },
            {
              name: 'Bhadrak',
            },
            {
              name: 'Bhadrakh',
            },
            {
              name: 'Bhanjanagar',
            },
            {
              name: 'Bhawanipatna',
            },
            {
              name: 'Bhuban',
            },
            {
              name: 'Bhubaneswar',
            },
            {
              name: 'Binka',
            },
            {
              name: 'Birmitrapur',
            },
            {
              name: 'Bolanikhodan',
            },
            {
              name: 'Brahmapur',
            },
            {
              name: 'Brajarajnagar',
            },
            {
              name: 'Buguda',
            },
            {
              name: 'Burla',
            },
            {
              name: 'Champua',
            },
            {
              name: 'Chandbali',
            },
            {
              name: 'Chatrapur',
            },
            {
              name: 'Chikitigarh',
            },
            {
              name: 'Chittarkonda',
            },
            {
              name: 'Cuttack',
            },
            {
              name: 'Daitari',
            },
            {
              name: 'Deogarh',
            },
            {
              name: 'Dhenkanal',
            },
            {
              name: 'Digapahandi',
            },
            {
              name: 'Gajapati',
            },
            {
              name: 'Ganjam',
            },
            {
              name: 'Gopalpur',
            },
            {
              name: 'Gudari',
            },
            {
              name: 'Gunupur',
            },
            {
              name: 'Hinjilikatu',
            },
            {
              name: 'Hirakud',
            },
            {
              name: 'Jagatsinghpur',
            },
            {
              name: 'Jajpur',
            },
            {
              name: 'Jaleshwar',
            },
            {
              name: 'Jatani',
            },
            {
              name: 'Jeypore',
            },
            {
              name: 'Jharsuguda',
            },
            {
              name: 'Jharsuguda District',
            },
            {
              name: 'Kaintragarh',
            },
            {
              name: 'Kalahandi',
            },
            {
              name: 'Kamakhyanagar',
            },
            {
              name: 'Kandhamal',
            },
            {
              name: 'Kantabanji',
            },
            {
              name: 'Kantilo',
            },
            {
              name: 'Kendrapara',
            },
            {
              name: 'Kendujhar',
            },
            {
              name: 'Kesinga',
            },
            {
              name: 'Khallikot',
            },
            {
              name: 'Kharhial',
            },
            {
              name: 'Khordha',
            },
            {
              name: 'Khurda',
            },
            {
              name: 'Kiri Buru',
            },
            {
              name: 'Kodala',
            },
            {
              name: 'Konarka',
            },
            {
              name: 'Koraput',
            },
            {
              name: 'Kuchaiburi',
            },
            {
              name: 'Kuchinda',
            },
            {
              name: 'Malkangiri',
            },
            {
              name: 'Mayurbhanj',
            },
            {
              name: 'Nabarangpur',
            },
            {
              name: 'Nayagarh',
            },
            {
              name: 'Nayagarh District',
            },
            {
              name: 'Nilgiri',
            },
            {
              name: 'Nimaparha',
            },
            {
              name: 'Nowrangapur',
            },
            {
              name: 'Nuapada',
            },
            {
              name: 'Padampur',
            },
            {
              name: 'Paradip Garh',
            },
            {
              name: 'Patamundai',
            },
            {
              name: 'Patnagarh',
            },
            {
              name: 'Phulbani',
            },
            {
              name: 'Pipili',
            },
            {
              name: 'Polasara',
            },
            {
              name: 'Puri',
            },
            {
              name: 'Purushottampur',
            },
            {
              name: 'Rambha',
            },
            {
              name: 'Raurkela',
            },
            {
              name: 'Rayagada',
            },
            {
              name: 'Remuna',
            },
            {
              name: 'Rengali',
            },
            {
              name: 'Sambalpur',
            },
            {
              name: 'Sonepur',
            },
            {
              name: 'Sorada',
            },
            {
              name: 'Soro',
            },
            {
              name: 'Subarnapur',
            },
            {
              name: 'Sundargarh',
            },
            {
              name: 'Talcher',
            },
            {
              name: 'Tarabha',
            },
            {
              name: 'Titlagarh',
            },
            {
              name: 'Udayagiri',
            },
          ],
        },
        {
          stateCode: '34',
          name: 'Pondicherry',
          gstCode: 'PY',
          cities: [
            {
              name: 'Karaikal',
            },
            {
              name: 'Mahe',
            },
            {
              name: 'Puducherry',
            },
            {
              name: 'Yanam',
            },
          ],
        },
        {
          stateCode: '03',
          name: 'Punjab',
          gstCode: 'PB',
          cities: [
            {
              name: 'Abohar',
            },
            {
              name: 'Adampur',
            },
            {
              name: 'Ajitgarh',
            },
            {
              name: 'Ajnala',
            },
            {
              name: 'Akalgarh',
            },
            {
              name: 'Alawalpur',
            },
            {
              name: 'Amloh',
            },
            {
              name: 'Amritsar',
            },
            {
              name: 'Anandpur Sahib',
            },
            {
              name: 'Badhni Kalan',
            },
            {
              name: 'Bagha Purana',
            },
            {
              name: 'Bakloh',
            },
            {
              name: 'Balachor',
            },
            {
              name: 'Banga',
            },
            {
              name: 'Banur',
            },
            {
              name: 'Barnala',
            },
            {
              name: 'Batala',
            },
            {
              name: 'Begowal',
            },
            {
              name: 'Bhadaur',
            },
            {
              name: 'Bhatinda',
            },
            {
              name: 'Bhawanigarh',
            },
            {
              name: 'Bhikhi',
            },
            {
              name: 'Bhogpur',
            },
            {
              name: 'Bholath',
            },
            {
              name: 'Budhlada',
            },
            {
              name: 'Chima',
            },
            {
              name: 'Dasuya',
            },
            {
              name: 'Dera Baba Nanak',
            },
            {
              name: 'Dera Bassi',
            },
            {
              name: 'Dhanaula',
            },
            {
              name: 'Dhariwal',
            },
            {
              name: 'Dhilwan',
            },
            {
              name: 'Dhudi',
            },
            {
              name: 'Dhuri',
            },
            {
              name: 'Dina Nagar',
            },
            {
              name: 'Dirba',
            },
            {
              name: 'Doraha',
            },
            {
              name: 'Faridkot',
            },
            {
              name: 'Fatehgarh Churian',
            },
            {
              name: 'Fatehgarh Sahib',
            },
            {
              name: 'Fazilka',
            },
            {
              name: 'Firozpur',
            },
            {
              name: 'Firozpur District',
            },
            {
              name: 'Gardhiwala',
            },
            {
              name: 'Garhshankar',
            },
            {
              name: 'Ghanaur',
            },
            {
              name: 'Giddarbaha',
            },
            {
              name: 'Gurdaspur',
            },
            {
              name: 'Guru Har Sahai',
            },
            {
              name: 'Hajipur',
            },
            {
              name: 'Hariana',
            },
            {
              name: 'Hoshiarpur',
            },
            {
              name: 'Ishanpur',
            },
            {
              name: 'Jagraon',
            },
            {
              name: 'Jaito',
            },
            {
              name: 'Jalalabad',
            },
            {
              name: 'Jalandhar',
            },
            {
              name: 'Jandiala',
            },
            {
              name: 'Jandiala Guru',
            },
            {
              name: 'Kalanaur',
            },
            {
              name: 'Kapurthala',
            },
            {
              name: 'Kartarpur',
            },
            {
              name: 'Khamanon',
            },
            {
              name: 'Khanna',
            },
            {
              name: 'Kharar',
            },
            {
              name: 'Khemkaran',
            },
            {
              name: 'Kot Isa Khan',
            },
            {
              name: 'Kotkapura',
            },
            {
              name: 'Laungowal',
            },
            {
              name: 'Ludhiana',
            },
            {
              name: 'Machhiwara',
            },
            {
              name: 'Majitha',
            },
            {
              name: 'Makhu',
            },
            {
              name: 'Malaut',
            },
            {
              name: 'Malerkotla',
            },
            {
              name: 'Mansa',
            },
            {
              name: 'Maur Mandi',
            },
            {
              name: 'Moga',
            },
            {
              name: 'Mohali',
            },
            {
              name: 'Morinda',
            },
            {
              name: 'Mukerian',
            },
            {
              name: 'Nabha',
            },
            {
              name: 'Nakodar',
            },
            {
              name: 'Nangal',
            },
            {
              name: 'Nawanshahr',
            },
            {
              name: 'Nurmahal',
            },
            {
              name: 'Nurpur Kalan',
            },
            {
              name: 'Pathankot',
            },
            {
              name: 'Patiala',
            },
            {
              name: 'Patti',
            },
            {
              name: 'Phagwara',
            },
            {
              name: 'Phillaur',
            },
            {
              name: 'Qadian',
            },
            {
              name: 'Rahon',
            },
            {
              name: 'Raikot',
            },
            {
              name: 'Rajasansi',
            },
            {
              name: 'Rajpura',
            },
            {
              name: 'Ram Das',
            },
            {
              name: 'Rampura',
            },
            {
              name: 'Rupnagar',
            },
            {
              name: 'Samrala',
            },
            {
              name: 'Sanaur',
            },
            {
              name: 'Sangrur',
            },
            {
              name: 'Sardulgarh',
            },
            {
              name: 'Shahid Bhagat Singh Nagar',
            },
            {
              name: 'Shahkot',
            },
            {
              name: 'Sham Churasi',
            },
            {
              name: 'Sirhind-Fategarh',
            },
            {
              name: 'Sri Muktsar Sahib',
            },
            {
              name: 'Sultanpur Lodhi',
            },
            {
              name: 'Sunam',
            },
            {
              name: 'Talwandi Bhai',
            },
            {
              name: 'Talwara',
            },
            {
              name: 'Tarn Taran Sahib',
            },
            {
              name: 'Zira',
            },
          ],
        },
        {
          stateCode: '08',
          name: 'Rajasthan',
          gstCode: 'RJ',
          cities: [
            {
              name: 'Abhaneri',
            },
            {
              name: 'Abu',
            },
            {
              name: 'Abu Road',
            },
            {
              name: 'Ajmer',
            },
            {
              name: 'Aklera',
            },
            {
              name: 'Alwar',
            },
            {
              name: 'Amet',
            },
            {
              name: 'Anta',
            },
            {
              name: 'Anupgarh',
            },
            {
              name: 'Asind',
            },
            {
              name: 'Bagar',
            },
            {
              name: 'Bakani',
            },
            {
              name: 'Bali',
            },
            {
              name: 'Balotra',
            },
            {
              name: 'Bandikui',
            },
            {
              name: 'Banswara',
            },
            {
              name: 'Baran',
            },
            {
              name: 'Bari',
            },
            {
              name: 'Bari Sadri',
            },
            {
              name: 'Barmer',
            },
            {
              name: 'Basi',
            },
            {
              name: 'Basni',
            },
            {
              name: 'Baswa',
            },
            {
              name: 'Bayana',
            },
            {
              name: 'Beawar',
            },
            {
              name: 'Begun',
            },
            {
              name: 'Behror',
            },
            {
              name: 'Bhadasar',
            },
            {
              name: 'Bhadra',
            },
            {
              name: 'Bharatpur',
            },
            {
              name: 'Bhasawar',
            },
            {
              name: 'Bhilwara',
            },
            {
              name: 'Bhindar',
            },
            {
              name: 'Bhinmal',
            },
            {
              name: 'Bhiwadi',
            },
            {
              name: 'Bhuma',
            },
            {
              name: 'Bikaner',
            },
            {
              name: 'Bilara',
            },
            {
              name: 'Bissau',
            },
            {
              name: 'Borkhera',
            },
            {
              name: 'Bundi',
            },
            {
              name: 'Chaksu',
            },
            {
              name: 'Chechat',
            },
            {
              name: 'Chhabra',
            },
            {
              name: 'Chhapar',
            },
            {
              name: 'Chhoti Sadri',
            },
            {
              name: 'Chidawa',
            },
            {
              name: 'Chittaurgarh',
            },
            {
              name: 'Churu',
            },
            {
              name: 'Dariba',
            },
            {
              name: 'Dausa',
            },
            {
              name: 'Deoli',
            },
            {
              name: 'Deshnoke',
            },
            {
              name: 'Devgarh',
            },
            {
              name: 'Dhaulpur',
            },
            {
              name: 'Didwana',
            },
            {
              name: 'Dig',
            },
            {
              name: 'Dungarpur',
            },
            {
              name: 'Fatehpur',
            },
            {
              name: 'Galiakot',
            },
            {
              name: 'Ganganagar',
            },
            {
              name: 'Gangapur',
            },
            {
              name: 'Govindgarh',
            },
            {
              name: 'Gulabpura',
            },
            {
              name: 'Hanumangarh',
            },
            {
              name: 'Hindaun',
            },
            {
              name: 'Jahazpur',
            },
            {
              name: 'Jaipur',
            },
            {
              name: 'Jaisalmer',
            },
            {
              name: 'Jaitaran',
            },
            {
              name: 'Jalor',
            },
            {
              name: 'Jalore',
            },
            {
              name: 'Jhalawar',
            },
            {
              name: 'Jhalrapatan',
            },
            {
              name: 'Jhunjhunun',
            },
            {
              name: 'Jobner',
            },
            {
              name: 'Jodhpur',
            },
            {
              name: 'Kaman',
            },
            {
              name: 'Kanor',
            },
            {
              name: 'Kapren',
            },
            {
              name: 'Karanpur',
            },
            {
              name: 'Karauli',
            },
            {
              name: 'Kekri',
            },
            {
              name: 'Keshorai Patan',
            },
            {
              name: 'Khandela',
            },
            {
              name: 'Khanpur',
            },
            {
              name: 'Khetri',
            },
            {
              name: 'Kishangarh',
            },
            {
              name: 'Kota',
            },
            {
              name: 'Kotputli',
            },
            {
              name: 'Kuchaman',
            },
            {
              name: 'Kuchera',
            },
            {
              name: 'Kumher',
            },
            {
              name: 'Kushalgarh',
            },
            {
              name: 'Lachhmangarh Sikar',
            },
            {
              name: 'Ladnun',
            },
            {
              name: 'Lakheri',
            },
            {
              name: 'Lalsot',
            },
            {
              name: 'Losal',
            },
            {
              name: 'Mahwah',
            },
            {
              name: 'Makrana',
            },
            {
              name: 'Malpura',
            },
            {
              name: 'Mandal',
            },
            {
              name: 'Mandalgarh',
            },
            {
              name: 'Mandawar',
            },
            {
              name: 'Mangrol',
            },
            {
              name: 'Manohar Thana',
            },
            {
              name: 'Manoharpur',
            },
            {
              name: 'Meethari Marwar',
            },
            {
              name: 'Merta',
            },
            {
              name: 'Mundwa',
            },
            {
              name: 'Nadbai',
            },
            {
              name: 'Nagar',
            },
            {
              name: 'Nagaur',
            },
            {
              name: 'Nainwa',
            },
            {
              name: 'Napasar',
            },
            {
              name: 'Naraina',
            },
            {
              name: 'Nasirabad',
            },
            {
              name: 'Nathdwara',
            },
            {
              name: 'Nawa',
            },
            {
              name: 'Nawalgarh',
            },
            {
              name: 'Neem ka Thana',
            },
            {
              name: 'Nimaj',
            },
            {
              name: 'Nimbahera',
            },
            {
              name: 'Niwai',
            },
            {
              name: 'Nohar',
            },
            {
              name: 'Nokha',
            },
            {
              name: 'Padampur',
            },
            {
              name: 'Pali',
            },
            {
              name: 'Partapur',
            },
            {
              name: 'Parvatsar',
            },
            {
              name: 'Phalodi',
            },
            {
              name: 'Phulera',
            },
            {
              name: 'Pilani',
            },
            {
              name: 'Pilibangan',
            },
            {
              name: 'Pindwara',
            },
            {
              name: 'Pipar',
            },
            {
              name: 'Pirawa',
            },
            {
              name: 'Pokaran',
            },
            {
              name: 'Pratapgarh',
            },
            {
              name: 'Pushkar',
            },
            {
              name: 'Raipur',
            },
            {
              name: 'Raisinghnagar',
            },
            {
              name: 'Rajakhera',
            },
            {
              name: 'Rajaldesar',
            },
            {
              name: 'Rajgarh',
            },
            {
              name: 'Rajsamand',
            },
            {
              name: 'Ramganj Mandi',
            },
            {
              name: 'Ramgarh',
            },
            {
              name: 'Rani',
            },
            {
              name: 'Ratangarh',
            },
            {
              name: 'Rawatbhata',
            },
            {
              name: 'Rawatsar',
            },
            {
              name: 'Ringas',
            },
            {
              name: 'Sadri',
            },
            {
              name: 'Salumbar',
            },
            {
              name: 'Sambhar',
            },
            {
              name: 'Samdari',
            },
            {
              name: 'Sanchor',
            },
            {
              name: 'Sangaria',
            },
            {
              name: 'Sangod',
            },
            {
              name: 'Sardarshahr',
            },
            {
              name: 'Sarwar',
            },
            {
              name: 'Sawai Madhopur',
            },
            {
              name: 'Shahpura',
            },
            {
              name: 'Sheoganj',
            },
            {
              name: 'Sikar',
            },
            {
              name: 'Sirohi',
            },
            {
              name: 'Siwana',
            },
            {
              name: 'Sojat',
            },
            {
              name: 'Sri Dungargarh',
            },
            {
              name: 'Sri Madhopur',
            },
            {
              name: 'Sujangarh',
            },
            {
              name: 'Suket',
            },
            {
              name: 'Sunel',
            },
            {
              name: 'Surajgarh',
            },
            {
              name: 'Suratgarh',
            },
            {
              name: 'Takhatgarh',
            },
            {
              name: 'Taranagar',
            },
            {
              name: 'Tijara',
            },
            {
              name: 'Todabhim',
            },
            {
              name: 'Todaraisingh',
            },
            {
              name: 'Tonk',
            },
            {
              name: 'Udaipur',
            },
            {
              name: 'Udpura',
            },
            {
              name: 'Uniara',
            },
            {
              name: 'Wer',
            },
          ],
        },
        {
          stateCode: '11',
          name: 'Sikkim',
          gstCode: 'SK',
          cities: [
            {
              name: 'East District',
            },
            {
              name: 'Gangtok',
            },
            {
              name: 'Gyalshing',
            },
            {
              name: 'Jorethang',
            },
            {
              name: 'Mangan',
            },
            {
              name: 'Namchi',
            },
            {
              name: 'Naya Bazar',
            },
            {
              name: 'North District',
            },
            {
              name: 'Rangpo',
            },
            {
              name: 'Singtam',
            },
            {
              name: 'South District',
            },
            {
              name: 'West District',
            },
          ],
        },
        {
          stateCode: '33',
          name: 'Tamil Nadu',
          gstCode: 'TN',
          cities: [
            {
              name: 'Abiramam',
            },
            {
              name: 'Adirampattinam',
            },
            {
              name: 'Aduthurai',
            },
            {
              name: 'Alagapuram',
            },
            {
              name: 'Alandur',
            },
            {
              name: 'Alanganallur',
            },
            {
              name: 'Alangayam',
            },
            {
              name: 'Alangudi',
            },
            {
              name: 'Alangulam',
            },
            {
              name: 'Alappakkam',
            },
            {
              name: 'Alwa Tirunagari',
            },
            {
              name: 'Ambasamudram',
            },
            {
              name: 'Ambattur',
            },
            {
              name: 'Ambur',
            },
            {
              name: 'Ammapettai',
            },
            {
              name: 'Anamalais',
            },
            {
              name: 'Andippatti',
            },
            {
              name: 'Annamalainagar',
            },
            {
              name: 'Annavasal',
            },
            {
              name: 'Annur',
            },
            {
              name: 'Anthiyur',
            },
            {
              name: 'Arakkonam',
            },
            {
              name: 'Arantangi',
            },
            {
              name: 'Arcot',
            },
            {
              name: 'Arimalam',
            },
            {
              name: 'Ariyalur',
            },
            {
              name: 'Arni',
            },
            {
              name: 'Arumbavur',
            },
            {
              name: 'Arumuganeri',
            },
            {
              name: 'Aruppukkottai',
            },
            {
              name: 'Aruvankad',
            },
            {
              name: 'Attayyampatti',
            },
            {
              name: 'Attur',
            },
            {
              name: 'Auroville',
            },
            {
              name: 'Avadi',
            },
            {
              name: 'Avinashi',
            },
            {
              name: 'Ayakudi',
            },
            {
              name: 'Ayyampettai',
            },
            {
              name: 'Belur',
            },
            {
              name: 'Bhavani',
            },
            {
              name: 'Bodinayakkanur',
            },
            {
              name: 'Chengam',
            },
            {
              name: 'Chennai',
            },
            {
              name: 'Chennimalai',
            },
            {
              name: 'Chetput',
            },
            {
              name: 'Chettipalaiyam',
            },
            {
              name: 'Cheyyar',
            },
            {
              name: 'Cheyyur',
            },
            {
              name: 'Chidambaram',
            },
            {
              name: 'Chingleput',
            },
            {
              name: 'Chinna Salem',
            },
            {
              name: 'Chinnamanur',
            },
            {
              name: 'Chinnasekkadu',
            },
            {
              name: 'Cholapuram',
            },
            {
              name: 'Coimbatore',
            },
            {
              name: 'Colachel',
            },
            {
              name: 'Cuddalore',
            },
            {
              name: 'Cumbum',
            },
            {
              name: 'Denkanikota',
            },
            {
              name: 'Desur',
            },
            {
              name: 'Devadanappatti',
            },
            {
              name: 'Devakottai',
            },
            {
              name: 'Dhali',
            },
            {
              name: 'Dharapuram',
            },
            {
              name: 'Dharmapuri',
            },
            {
              name: 'Dindigul',
            },
            {
              name: 'Dusi',
            },
            {
              name: 'Elayirampannai',
            },
            {
              name: 'Elumalai',
            },
            {
              name: 'Eral',
            },
            {
              name: 'Eraniel',
            },
            {
              name: 'Erode',
            },
            {
              name: 'Erumaippatti',
            },
            {
              name: 'Ettaiyapuram',
            },
            {
              name: 'Gandhi Nagar',
            },
            {
              name: 'Gangaikondan',
            },
            {
              name: 'Gangavalli',
            },
            {
              name: 'Gingee',
            },
            {
              name: 'Gobichettipalayam',
            },
            {
              name: 'Gudalur',
            },
            {
              name: 'Gudiyatham',
            },
            {
              name: 'Guduvancheri',
            },
            {
              name: 'Gummidipundi',
            },
            {
              name: 'Harur',
            },
            {
              name: 'Hosur',
            },
            {
              name: 'Idappadi',
            },
            {
              name: 'Ilampillai',
            },
            {
              name: 'Iluppur',
            },
            {
              name: 'Injambakkam',
            },
            {
              name: 'Irugur',
            },
            {
              name: 'Jalakandapuram',
            },
            {
              name: 'Jalarpet',
            },
            {
              name: 'Jayamkondacholapuram',
            },
            {
              name: 'Kadambur',
            },
            {
              name: 'Kadayanallur',
            },
            {
              name: 'Kalakkadu',
            },
            {
              name: 'Kalavai',
            },
            {
              name: 'Kallakkurichchi',
            },
            {
              name: 'Kallidaikurichi',
            },
            {
              name: 'Kallupatti',
            },
            {
              name: 'Kalugumalai',
            },
            {
              name: 'Kamuthi',
            },
            {
              name: 'Kanadukattan',
            },
            {
              name: 'Kancheepuram',
            },
            {
              name: 'Kanchipuram',
            },
            {
              name: 'Kangayam',
            },
            {
              name: 'Kanniyakumari',
            },
            {
              name: 'Karaikkudi',
            },
            {
              name: 'Karamadai',
            },
            {
              name: 'Karambakkudi',
            },
            {
              name: 'Kariapatti',
            },
            {
              name: 'Karumbakkam',
            },
            {
              name: 'Karur',
            },
            {
              name: 'Katpadi',
            },
            {
              name: 'Kattivakkam',
            },
            {
              name: 'Kattupputtur',
            },
            {
              name: 'Kaveripatnam',
            },
            {
              name: 'Kayalpattinam',
            },
            {
              name: 'Kayattar',
            },
            {
              name: 'Keelakarai',
            },
            {
              name: 'Kelamangalam',
            },
            {
              name: 'Kil Bhuvanagiri',
            },
            {
              name: 'Kilvelur',
            },
            {
              name: 'Kiranur',
            },
            {
              name: 'Kodaikanal',
            },
            {
              name: 'Kodumudi',
            },
            {
              name: 'Kombai',
            },
            {
              name: 'Konganapuram',
            },
            {
              name: 'Koothanallur',
            },
            {
              name: 'Koradachcheri',
            },
            {
              name: 'Korampallam',
            },
            {
              name: 'Kotagiri',
            },
            {
              name: 'Kottaiyur',
            },
            {
              name: 'Kovilpatti',
            },
            {
              name: 'Krishnagiri',
            },
            {
              name: 'Kulattur',
            },
            {
              name: 'Kulittalai',
            },
            {
              name: 'Kumaralingam',
            },
            {
              name: 'Kumbakonam',
            },
            {
              name: 'Kunnattur',
            },
            {
              name: 'Kurinjippadi',
            },
            {
              name: 'Kuttalam',
            },
            {
              name: 'Kuzhithurai',
            },
            {
              name: 'Lalgudi',
            },
            {
              name: 'Madambakkam',
            },
            {
              name: 'Madipakkam',
            },
            {
              name: 'Madukkarai',
            },
            {
              name: 'Madukkur',
            },
            {
              name: 'Madurai',
            },
            {
              name: 'Madurantakam',
            },
            {
              name: 'Mallapuram',
            },
            {
              name: 'Mallasamudram',
            },
            {
              name: 'Mallur',
            },
            {
              name: 'Manali',
            },
            {
              name: 'Manalurpettai',
            },
            {
              name: 'Manamadurai',
            },
            {
              name: 'Manappakkam',
            },
            {
              name: 'Manapparai',
            },
            {
              name: 'Manavalakurichi',
            },
            {
              name: 'Mandapam',
            },
            {
              name: 'Mangalam',
            },
            {
              name: 'Mannargudi',
            },
            {
              name: 'Marakkanam',
            },
            {
              name: 'Marandahalli',
            },
            {
              name: 'Masinigudi',
            },
            {
              name: 'Mattur',
            },
            {
              name: 'Mayiladuthurai',
            },
            {
              name: 'Melur',
            },
            {
              name: 'Mettuppalaiyam',
            },
            {
              name: 'Mettur',
            },
            {
              name: 'Minjur',
            },
            {
              name: 'Mohanur',
            },
            {
              name: 'Mudukulattur',
            },
            {
              name: 'Mulanur',
            },
            {
              name: 'Musiri',
            },
            {
              name: 'Muttupet',
            },
            {
              name: 'Naduvattam',
            },
            {
              name: 'Nagapattinam',
            },
            {
              name: 'Nagercoil',
            },
            {
              name: 'Namagiripettai',
            },
            {
              name: 'Namakkal',
            },
            {
              name: 'Nambiyur',
            },
            {
              name: 'Nambutalai',
            },
            {
              name: 'Nandambakkam',
            },
            {
              name: 'Nangavalli',
            },
            {
              name: 'Nangilickondan',
            },
            {
              name: 'Nanguneri',
            },
            {
              name: 'Nannilam',
            },
            {
              name: 'Naravarikuppam',
            },
            {
              name: 'Nattam',
            },
            {
              name: 'Nattarasankottai',
            },
            {
              name: 'Needamangalam',
            },
            {
              name: 'Neelankarai',
            },
            {
              name: 'Negapatam',
            },
            {
              name: 'Nellikkuppam',
            },
            {
              name: 'Nilakottai',
            },
            {
              name: 'Nilgiris',
            },
            {
              name: 'Odugattur',
            },
            {
              name: 'Omalur',
            },
            {
              name: 'Ooty',
            },
            {
              name: 'Padmanabhapuram',
            },
            {
              name: 'Palakkodu',
            },
            {
              name: 'Palamedu',
            },
            {
              name: 'Palani',
            },
            {
              name: 'Palavakkam',
            },
            {
              name: 'Palladam',
            },
            {
              name: 'Pallappatti',
            },
            {
              name: 'Pallattur',
            },
            {
              name: 'Pallavaram',
            },
            {
              name: 'Pallikondai',
            },
            {
              name: 'Pallipattu',
            },
            {
              name: 'Pallippatti',
            },
            {
              name: 'Panruti',
            },
            {
              name: 'Papanasam',
            },
            {
              name: 'Papireddippatti',
            },
            {
              name: 'Papparappatti',
            },
            {
              name: 'Paramagudi',
            },
            {
              name: 'Pattukkottai',
            },
            {
              name: 'Pennadam',
            },
            {
              name: 'Pennagaram',
            },
            {
              name: 'Pennathur',
            },
            {
              name: 'Peraiyur',
            },
            {
              name: 'Perambalur',
            },
            {
              name: 'Peranamallur',
            },
            {
              name: 'Peranampattu',
            },
            {
              name: 'Peravurani',
            },
            {
              name: 'Periyakulam',
            },
            {
              name: 'Periyanayakkanpalaiyam',
            },
            {
              name: 'Periyanegamam',
            },
            {
              name: 'Periyapatti',
            },
            {
              name: 'Periyapattinam',
            },
            {
              name: 'Perundurai',
            },
            {
              name: 'Perungudi',
            },
            {
              name: 'Perur',
            },
            {
              name: 'Pollachi',
            },
            {
              name: 'Polur',
            },
            {
              name: 'Ponnamaravati',
            },
            {
              name: 'Ponneri',
            },
            {
              name: 'Poonamalle',
            },
            {
              name: 'Porur',
            },
            {
              name: 'Pudukkottai',
            },
            {
              name: 'Puduppatti',
            },
            {
              name: 'Pudur',
            },
            {
              name: 'Puduvayal',
            },
            {
              name: 'Puliyangudi',
            },
            {
              name: 'Puliyur',
            },
            {
              name: 'Pullambadi',
            },
            {
              name: 'Punjai Puliyampatti',
            },
            {
              name: 'Rajapalaiyam',
            },
            {
              name: 'Ramanathapuram',
            },
            {
              name: 'Rameswaram',
            },
            {
              name: 'Ranipet',
            },
            {
              name: 'Rasipuram',
            },
            {
              name: 'Saint Thomas Mount',
            },
            {
              name: 'Salem',
            },
            {
              name: 'Sathankulam',
            },
            {
              name: 'Sathyamangalam',
            },
            {
              name: 'Sattur',
            },
            {
              name: 'Sayalkudi',
            },
            {
              name: 'Seven Pagodas',
            },
            {
              name: 'Sholinghur',
            },
            {
              name: 'Singanallur',
            },
            {
              name: 'Singapperumalkovil',
            },
            {
              name: 'Sirkazhi',
            },
            {
              name: 'Sirumugai',
            },
            {
              name: 'Sivaganga',
            },
            {
              name: 'Sivagiri',
            },
            {
              name: 'Sivakasi',
            },
            {
              name: 'Srimushnam',
            },
            {
              name: 'Sriperumbudur',
            },
            {
              name: 'Srivaikuntam',
            },
            {
              name: 'Srivilliputhur',
            },
            {
              name: 'Suchindram',
            },
            {
              name: 'Sulur',
            },
            {
              name: 'Surandai',
            },
            {
              name: 'Swamimalai',
            },
            {
              name: 'Tambaram',
            },
            {
              name: 'Tanjore',
            },
            {
              name: 'Taramangalam',
            },
            {
              name: 'Tattayyangarpettai',
            },
            {
              name: 'Thanjavur',
            },
            {
              name: 'Tharangambadi',
            },
            {
              name: 'Theni',
            },
            {
              name: 'Thenkasi',
            },
            {
              name: 'Thirukattupalli',
            },
            {
              name: 'Thiruthani',
            },
            {
              name: 'Thiruvaiyaru',
            },
            {
              name: 'Thiruvallur',
            },
            {
              name: 'Thiruvarur',
            },
            {
              name: 'Thiruvidaimaruthur',
            },
            {
              name: 'Thoothukudi',
            },
            {
              name: 'Tindivanam',
            },
            {
              name: 'Tinnanur',
            },
            {
              name: 'Tiruchchendur',
            },
            {
              name: 'Tiruchengode',
            },
            {
              name: 'Tiruchirappalli',
            },
            {
              name: 'Tirukkoyilur',
            },
            {
              name: 'Tirumullaivasal',
            },
            {
              name: 'Tirunelveli',
            },
            {
              name: 'Tirunelveli Kattabo',
            },
            {
              name: 'Tiruppalaikudi',
            },
            {
              name: 'Tirupparangunram',
            },
            {
              name: 'Tiruppur',
            },
            {
              name: 'Tiruppuvanam',
            },
            {
              name: 'Tiruttangal',
            },
            {
              name: 'Tiruvannamalai',
            },
            {
              name: 'Tiruvottiyur',
            },
            {
              name: 'Tisaiyanvilai',
            },
            {
              name: 'Tondi',
            },
            {
              name: 'Turaiyur',
            },
            {
              name: 'Udangudi',
            },
            {
              name: 'Udumalaippettai',
            },
            {
              name: 'Uppiliyapuram',
            },
            {
              name: 'Usilampatti',
            },
            {
              name: 'Uttamapalaiyam',
            },
            {
              name: 'Uttiramerur',
            },
            {
              name: 'Uttukkuli',
            },
            {
              name: 'V.S.K.Valasai (Dindigul-Dist.)',
            },
            {
              name: 'Vadakku Valliyur',
            },
            {
              name: 'Vadakku Viravanallur',
            },
            {
              name: 'Vadamadurai',
            },
            {
              name: 'Vadippatti',
            },
            {
              name: 'Valangaiman',
            },
            {
              name: 'Valavanur',
            },
            {
              name: 'Vallam',
            },
            {
              name: 'Valparai',
            },
            {
              name: 'Vandalur',
            },
            {
              name: 'Vandavasi',
            },
            {
              name: 'Vaniyambadi',
            },
            {
              name: 'Vasudevanallur',
            },
            {
              name: 'Vattalkundu',
            },
            {
              name: 'Vedaraniyam',
            },
            {
              name: 'Vedasandur',
            },
            {
              name: 'Velankanni',
            },
            {
              name: 'Vellanur',
            },
            {
              name: 'Vellore',
            },
            {
              name: 'Velur',
            },
            {
              name: 'Vengavasal',
            },
            {
              name: 'Vettaikkaranpudur',
            },
            {
              name: 'Vettavalam',
            },
            {
              name: 'Vijayapuri',
            },
            {
              name: 'Vikravandi',
            },
            {
              name: 'Vilattikulam',
            },
            {
              name: 'Villupuram',
            },
            {
              name: 'Viraganur',
            },
            {
              name: 'Virudhunagar',
            },
            {
              name: 'Vriddhachalam',
            },
            {
              name: 'Walajapet',
            },
            {
              name: 'Wallajahbad',
            },
            {
              name: 'Wellington',
            },
          ],
        },
        {
          stateCode: '36',
          name: 'Telangana',
          gstCode: 'TS',
          cities: [
            {
              name: 'Adilabad',
            },
            {
              name: 'Alampur',
            },
            {
              name: 'Andol',
            },
            {
              name: 'Asifabad',
            },
            {
              name: 'Balapur',
            },
            {
              name: 'Banswada',
            },
            {
              name: 'Bellampalli',
            },
            {
              name: 'Bhadrachalam',
            },
            {
              name: 'Bhadradri Kothagudem',
            },
            {
              name: 'Bhaisa',
            },
            {
              name: 'Bhongir',
            },
            {
              name: 'Bodhan',
            },
            {
              name: 'Chandur',
            },
            {
              name: 'Chatakonda',
            },
            {
              name: 'Dasnapur',
            },
            {
              name: 'Devarkonda',
            },
            {
              name: 'Dornakal',
            },
            {
              name: 'Farrukhnagar',
            },
            {
              name: 'Gaddi Annaram',
            },
            {
              name: 'Gadwal',
            },
            {
              name: 'Ghatkesar',
            },
            {
              name: 'Gopalur',
            },
            {
              name: 'Gudur',
            },
            {
              name: 'Hyderabad',
            },
            {
              name: 'Jagtial',
            },
            {
              name: 'Jangaon',
            },
            {
              name: 'Jayashankar Bhupalapally',
            },
            {
              name: 'Jogulamba Gadwal',
            },
            {
              name: 'Kagaznagar',
            },
            {
              name: 'Kamareddi',
            },
            {
              name: 'Kamareddy',
            },
            {
              name: 'Karimnagar',
            },
            {
              name: 'Khammam',
            },
            {
              name: 'Kodar',
            },
            {
              name: 'Koratla',
            },
            {
              name: 'Kothapet',
            },
            {
              name: 'Kottagudem',
            },
            {
              name: 'Kottapalli',
            },
            {
              name: 'Kukatpally',
            },
            {
              name: 'Kyathampalle',
            },
            {
              name: 'Lakshettipet',
            },
            {
              name: 'Lal Bahadur Nagar',
            },
            {
              name: 'Mahabubabad',
            },
            {
              name: 'Mahbubnagar',
            },
            {
              name: 'Malkajgiri',
            },
            {
              name: 'Mancheral',
            },
            {
              name: 'Mandamarri',
            },
            {
              name: 'Manthani',
            },
            {
              name: 'Manuguru',
            },
            {
              name: 'Medak',
            },
            {
              name: 'Medchal',
            },
            {
              name: 'Medchal Malkajgiri',
            },
            {
              name: 'Mirialguda',
            },
            {
              name: 'Nagar Karnul',
            },
            {
              name: 'Nalgonda',
            },
            {
              name: 'Narayanpet',
            },
            {
              name: 'Narsingi',
            },
            {
              name: 'Naspur',
            },
            {
              name: 'Nirmal',
            },
            {
              name: 'Nizamabad',
            },
            {
              name: 'Paloncha',
            },
            {
              name: 'Palwancha',
            },
            {
              name: 'Patancheru',
            },
            {
              name: 'Peddapalli',
            },
            {
              name: 'Quthbullapur',
            },
            {
              name: 'Rajanna Sircilla',
            },
            {
              name: 'Ramagundam',
            },
            {
              name: 'Ramgundam',
            },
            {
              name: 'Rangareddi',
            },
            {
              name: 'Sadaseopet',
            },
            {
              name: 'Sangareddi',
            },
            {
              name: 'Sathupalli',
            },
            {
              name: 'Secunderabad',
            },
            {
              name: 'Serilingampalle',
            },
            {
              name: 'Siddipet',
            },
            {
              name: 'Singapur',
            },
            {
              name: 'Sirpur',
            },
            {
              name: 'Sirsilla',
            },
            {
              name: 'Sriramnagar',
            },
            {
              name: 'Suriapet',
            },
            {
              name: 'Tandur',
            },
            {
              name: 'Uppal Kalan',
            },
            {
              name: 'Vemalwada',
            },
            {
              name: 'Vikarabad',
            },
            {
              name: 'Wanparti',
            },
            {
              name: 'Warangal',
            },
            {
              name: 'Yellandu',
            },
            {
              name: 'Zahirabad',
            },
          ],
        },
        {
          stateCode: '16',
          name: 'Tripura',
          gstCode: 'TR',
          cities: [
            {
              name: 'Agartala',
            },
            {
              name: 'Amarpur',
            },
            {
              name: 'Ambasa',
            },
            {
              name: 'Barjala',
            },
            {
              name: 'Belonia',
            },
            {
              name: 'Dhalai',
            },
            {
              name: 'Dharmanagar',
            },
            {
              name: 'Gomati',
            },
            {
              name: 'Kailashahar',
            },
            {
              name: 'Kamalpur',
            },
            {
              name: 'Khowai',
            },
            {
              name: 'North Tripura',
            },
            {
              name: 'Ranir Bazar',
            },
            {
              name: 'Sabrum',
            },
            {
              name: 'Sonamura',
            },
            {
              name: 'South Tripura',
            },
            {
              name: 'Udaipur',
            },
            {
              name: 'Unakoti',
            },
            {
              name: 'West Tripura',
            },
          ],
        },
        {
          stateCode: '09',
          name: 'Uttar Pradesh',
          gstCode: 'UP',
          cities: [
            {
              name: 'Achhnera',
            },
            {
              name: 'Afzalgarh',
            },
            {
              name: 'Agra',
            },
            {
              name: 'Ahraura',
            },
            {
              name: 'Aidalpur',
            },
            {
              name: 'Airwa',
            },
            {
              name: 'Akbarpur',
            },
            {
              name: 'Akola',
            },
            {
              name: 'Aliganj',
            },
            {
              name: 'Aligarh',
            },
            {
              name: 'Allahabad',
            },
            {
              name: 'Allahganj',
            },
            {
              name: 'Amanpur',
            },
            {
              name: 'Amauli',
            },
            {
              name: 'Ambahta',
            },
            {
              name: 'Ambedkar Nagar',
            },
            {
              name: 'Amethi',
            },
            {
              name: 'Amroha',
            },
            {
              name: 'Anandnagar',
            },
            {
              name: 'Antu',
            },
            {
              name: 'Anupshahr',
            },
            {
              name: 'Aonla',
            },
            {
              name: 'Araul',
            },
            {
              name: 'Asalatganj',
            },
            {
              name: 'Atarra',
            },
            {
              name: 'Atrauli',
            },
            {
              name: 'Atraulia',
            },
            {
              name: 'Auraiya',
            },
            {
              name: 'Auras',
            },
            {
              name: 'Ayodhya',
            },
            {
              name: 'Azamgarh',
            },
            {
              name: 'Azizpur',
            },
            {
              name: 'Baberu',
            },
            {
              name: 'Babina',
            },
            {
              name: 'Babrala',
            },
            {
              name: 'Babugarh',
            },
            {
              name: 'Bachhraon',
            },
            {
              name: 'Bachhrawan',
            },
            {
              name: 'Baghpat',
            },
            {
              name: 'Baghra',
            },
            {
              name: 'Bah',
            },
            {
              name: 'Baheri',
            },
            {
              name: 'Bahjoi',
            },
            {
              name: 'Bahraich',
            },
            {
              name: 'Bahraigh',
            },
            {
              name: 'Bahsuma',
            },
            {
              name: 'Bahua',
            },
            {
              name: 'Bajna',
            },
            {
              name: 'Bakewar',
            },
            {
              name: 'Baksar',
            },
            {
              name: 'Balamau',
            },
            {
              name: 'Baldeo',
            },
            {
              name: 'Baldev',
            },
            {
              name: 'Ballia',
            },
            {
              name: 'Balrampur',
            },
            {
              name: 'Banat',
            },
            {
              name: 'Banbasa',
            },
            {
              name: 'Banda',
            },
            {
              name: 'Bangarmau',
            },
            {
              name: 'Bansdih',
            },
            {
              name: 'Bansgaon',
            },
            {
              name: 'Bansi',
            },
            {
              name: 'Banthra',
            },
            {
              name: 'Bara Banki',
            },
            {
              name: 'Baragaon',
            },
            {
              name: 'Baraut',
            },
            {
              name: 'Bareilly',
            },
            {
              name: 'Barhalganj',
            },
            {
              name: 'Barkhera',
            },
            {
              name: 'Barkhera Kalan',
            },
            {
              name: 'Barokhar',
            },
            {
              name: 'Barsana',
            },
            {
              name: 'Barwar (Lakhimpur Kheri)',
            },
            {
              name: 'Basti',
            },
            {
              name: 'Behat',
            },
            {
              name: 'Bela',
            },
            {
              name: 'Belthara',
            },
            {
              name: 'Beniganj',
            },
            {
              name: 'Beswan',
            },
            {
              name: 'Bewar',
            },
            {
              name: 'Bhadarsa',
            },
            {
              name: 'Bhadohi',
            },
            {
              name: 'Bhagwantnagar',
            },
            {
              name: 'Bharatpura',
            },
            {
              name: 'Bhargain',
            },
            {
              name: 'Bharthana',
            },
            {
              name: 'Bharwari',
            },
            {
              name: 'Bhaupur',
            },
            {
              name: 'Bhimtal',
            },
            {
              name: 'Bhinga',
            },
            {
              name: 'Bhognipur',
            },
            {
              name: 'Bhongaon',
            },
            {
              name: 'Bidhnu',
            },
            {
              name: 'Bidhuna',
            },
            {
              name: 'Bighapur',
            },
            {
              name: 'Bighapur Khurd',
            },
            {
              name: 'Bijnor',
            },
            {
              name: 'Bikapur',
            },
            {
              name: 'Bilari',
            },
            {
              name: 'Bilariaganj',
            },
            {
              name: 'Bilaspur',
            },
            {
              name: 'Bilgram',
            },
            {
              name: 'Bilhaur',
            },
            {
              name: 'Bilsanda',
            },
            {
              name: 'Bilsi',
            },
            {
              name: 'Bilthra',
            },
            {
              name: 'Binauli',
            },
            {
              name: 'Binaur',
            },
            {
              name: 'Bindki',
            },
            {
              name: 'Birdpur',
            },
            {
              name: 'Birpur',
            },
            {
              name: 'Bisalpur',
            },
            {
              name: 'Bisanda Buzurg',
            },
            {
              name: 'Bisauli',
            },
            {
              name: 'Bisenda Buzurg',
            },
            {
              name: 'Bishunpur Urf Maharajganj',
            },
            {
              name: 'Biswan',
            },
            {
              name: 'Bithur',
            },
            {
              name: 'Budaun',
            },
            {
              name: 'Budhana',
            },
            {
              name: 'Bulandshahr',
            },
            {
              name: 'Captainganj',
            },
            {
              name: 'Chail',
            },
            {
              name: 'Chakia',
            },
            {
              name: 'Chandauli',
            },
            {
              name: 'Chandauli District',
            },
            {
              name: 'Chandausi',
            },
            {
              name: 'Chandpur',
            },
            {
              name: 'Chanduasi',
            },
            {
              name: 'Charkhari',
            },
            {
              name: 'Charthawal',
            },
            {
              name: 'Chhaprauli',
            },
            {
              name: 'Chharra',
            },
            {
              name: 'Chhata',
            },
            {
              name: 'Chhibramau',
            },
            {
              name: 'Chhitauni',
            },
            {
              name: 'Chhutmalpur',
            },
            {
              name: 'Chillupar',
            },
            {
              name: 'Chirgaon',
            },
            {
              name: 'Chitrakoot',
            },
            {
              name: 'Chitrakoot Dham',
            },
            {
              name: 'Chopan',
            },
            {
              name: 'Chunar',
            },
            {
              name: 'Churk',
            },
            {
              name: 'Colonelganj',
            },
            {
              name: 'Dadri',
            },
            {
              name: 'Dalmau',
            },
            {
              name: 'Dankaur',
            },
            {
              name: 'Daraganj',
            },
            {
              name: 'Daranagar',
            },
            {
              name: 'Dasna',
            },
            {
              name: 'Dataganj',
            },
            {
              name: 'Daurala',
            },
            {
              name: 'Dayal Bagh',
            },
            {
              name: 'Deoband',
            },
            {
              name: 'Deogarh',
            },
            {
              name: 'Deoranian',
            },
            {
              name: 'Deoria',
            },
            {
              name: 'Derapur',
            },
            {
              name: 'Dewa',
            },
            {
              name: 'Dhampur',
            },
            {
              name: 'Dhanaura',
            },
            {
              name: 'Dhanghata',
            },
            {
              name: 'Dharau',
            },
            {
              name: 'Dhaurahra',
            },
            {
              name: 'Dibai',
            },
            {
              name: 'Divrasai',
            },
            {
              name: 'Dohrighat',
            },
            {
              name: 'Domariaganj',
            },
            {
              name: 'Dostpur',
            },
            {
              name: 'Dudhi',
            },
            {
              name: 'Etah',
            },
            {
              name: 'Etawah',
            },
            {
              name: 'Etmadpur',
            },
            {
              name: 'Faizabad',
            },
            {
              name: 'Farah',
            },
            {
              name: 'Faridnagar',
            },
            {
              name: 'Faridpur',
            },
            {
              name: 'Farrukhabad',
            },
            {
              name: 'Fatehabad',
            },
            {
              name: 'Fatehganj West',
            },
            {
              name: 'Fatehgarh',
            },
            {
              name: 'Fatehpur',
            },
            {
              name: 'Fatehpur (Barabanki)',
            },
            {
              name: 'Fatehpur Chaurasi',
            },
            {
              name: 'Fatehpur Sikri',
            },
            {
              name: 'Firozabad',
            },
            {
              name: 'Fyzabad',
            },
            {
              name: 'Gahlon',
            },
            {
              name: 'Gahmar',
            },
            {
              name: 'Gaini',
            },
            {
              name: 'Gajraula',
            },
            {
              name: 'Gangoh',
            },
            {
              name: 'Ganj Dundawara',
            },
            {
              name: 'Ganj Dundwara',
            },
            {
              name: 'Ganj Muradabad',
            },
            {
              name: 'Garautha',
            },
            {
              name: 'Garhi Pukhta',
            },
            {
              name: 'Garhmuktesar',
            },
            {
              name: 'Garhwa',
            },
            {
              name: 'Gauriganj',
            },
            {
              name: 'Gautam Buddha Nagar',
            },
            {
              name: 'Gawan',
            },
            {
              name: 'Ghatampur',
            },
            {
              name: 'Ghaziabad',
            },
            {
              name: 'Ghazipur',
            },
            {
              name: 'Ghiror',
            },
            {
              name: 'Ghorawal',
            },
            {
              name: 'Ghosi',
            },
            {
              name: 'Gohand',
            },
            {
              name: 'Gokul',
            },
            {
              name: 'Gola Bazar',
            },
            {
              name: 'Gola Gokarannath',
            },
            {
              name: 'Gonda',
            },
            {
              name: 'Gopamau',
            },
            {
              name: 'Gorakhpur',
            },
            {
              name: 'Gosainganj',
            },
            {
              name: 'Goshainganj',
            },
            {
              name: 'Govardhan',
            },
            {
              name: 'Greater Noida',
            },
            {
              name: 'Gulaothi',
            },
            {
              name: 'Gunnaur',
            },
            {
              name: 'Gursahaiganj',
            },
            {
              name: 'Gursarai',
            },
            {
              name: 'Gyanpur',
            },
            {
              name: 'Haldaur',
            },
            {
              name: 'Hamirpur',
            },
            {
              name: 'Handia',
            },
            {
              name: 'Hapur',
            },
            {
              name: 'Haraipur',
            },
            {
              name: 'Haraiya',
            },
            {
              name: 'Harchandpur',
            },
            {
              name: 'Hardoi',
            },
            {
              name: 'Harduaganj',
            },
            {
              name: 'Hasanpur',
            },
            {
              name: 'Hastinapur',
            },
            {
              name: 'Hata',
            },
            {
              name: 'Hata (India)',
            },
            {
              name: 'Hathras',
            },
            {
              name: 'Hulas',
            },
            {
              name: 'Ibrahimpur',
            },
            {
              name: 'Iglas',
            },
            {
              name: 'Ikauna',
            },
            {
              name: 'Indergarh',
            },
            {
              name: 'Indragarh',
            },
            {
              name: 'Islamnagar',
            },
            {
              name: 'Islamnagar (Badaun)',
            },
            {
              name: 'Itaunja',
            },
            {
              name: 'Itimadpur',
            },
            {
              name: 'Jagdishpur',
            },
            {
              name: 'Jagnair',
            },
            {
              name: 'Jahanabad',
            },
            {
              name: 'Jahanabad (Pilibhit)',
            },
            {
              name: 'Jahangirabad',
            },
            {
              name: 'Jahangirpur',
            },
            {
              name: 'Jainpur',
            },
            {
              name: 'Jais',
            },
            {
              name: 'Jalalabad',
            },
            {
              name: 'Jalali',
            },
            {
              name: 'Jalalpur',
            },
            {
              name: 'Jalaun',
            },
            {
              name: 'Jalesar',
            },
            {
              name: 'Janghai',
            },
            {
              name: 'Jansath',
            },
            {
              name: 'Jarwa',
            },
            {
              name: 'Jarwal',
            },
            {
              name: 'Jasrana',
            },
            {
              name: 'Jaswantnagar',
            },
            {
              name: 'Jaunpur',
            },
            {
              name: 'Jewar',
            },
            {
              name: 'Jhajhar',
            },
            {
              name: 'Jhalu',
            },
            {
              name: 'Jhansi',
            },
            {
              name: 'Jhinjhak',
            },
            {
              name: 'Jhinjhana',
            },
            {
              name: 'Jhusi',
            },
            {
              name: 'Jiyanpur',
            },
            {
              name: 'Jyotiba Phule Nagar',
            },
            {
              name: 'Kabrai',
            },
            {
              name: 'Kachhwa',
            },
            {
              name: 'Kadaura',
            },
            {
              name: 'Kadipur',
            },
            {
              name: 'Kagarol',
            },
            {
              name: 'Kaimganj',
            },
            {
              name: 'Kairana',
            },
            {
              name: 'Kakori',
            },
            {
              name: 'Kakrala',
            },
            {
              name: 'Kalinagar',
            },
            {
              name: 'Kalpi',
            },
            {
              name: 'Kalyanpur',
            },
            {
              name: 'Kamalganj',
            },
            {
              name: 'Kampil',
            },
            {
              name: 'Kandhla',
            },
            {
              name: 'Kannauj',
            },
            {
              name: 'Kanpur',
            },
            {
              name: 'Kanpur Dehat',
            },
            {
              name: 'Kant',
            },
            {
              name: 'Kanth',
            },
            {
              name: 'Kaptanganj',
            },
            {
              name: 'Kara',
            },
            {
              name: 'Karari',
            },
            {
              name: 'Karbigwan',
            },
            {
              name: 'Karchana',
            },
            {
              name: 'Karhal',
            },
            {
              name: 'Kasganj',
            },
            {
              name: 'Katra',
            },
            {
              name: 'Kausani',
            },
            {
              name: 'Kaushambi District',
            },
            {
              name: 'Kemri',
            },
            {
              name: 'Khada',
            },
            {
              name: 'Khaga',
            },
            {
              name: 'Khailar',
            },
            {
              name: 'Khair',
            },
            {
              name: 'Khairabad',
            },
            {
              name: 'Khalilabad',
            },
            {
              name: 'Khanpur',
            },
            {
              name: 'Kharela',
            },
            {
              name: 'Khargupur',
            },
            {
              name: 'Kharkhauda',
            },
            {
              name: 'Khatauli',
            },
            {
              name: 'Khekra',
            },
            {
              name: 'Kheri',
            },
            {
              name: 'Khudaganj',
            },
            {
              name: 'Khurja',
            },
            {
              name: 'Khutar',
            },
            {
              name: 'Kirakat',
            },
            {
              name: 'Kiraoli',
            },
            {
              name: 'Kiratpur',
            },
            {
              name: 'Kishanpur',
            },
            {
              name: 'Kishanpur baral',
            },
            {
              name: 'Kishni',
            },
            {
              name: 'Kithor',
            },
            {
              name: 'Konch',
            },
            {
              name: 'Kopaganj',
            },
            {
              name: 'Kosi',
            },
            {
              name: 'Kota',
            },
            {
              name: 'Kotra',
            },
            {
              name: 'Kuchesar',
            },
            {
              name: 'Kudarkot',
            },
            {
              name: 'Kulpahar',
            },
            {
              name: 'Kunda',
            },
            {
              name: 'Kundarkhi',
            },
            {
              name: 'Kundarki',
            },
            {
              name: 'Kurara',
            },
            {
              name: 'Kurebharsaidkhanpur',
            },
            {
              name: 'Kushinagar',
            },
            {
              name: 'Kusmara',
            },
            {
              name: 'Kuthaund',
            },
            {
              name: 'Laharpur',
            },
            {
              name: 'Lakhimpur',
            },
            {
              name: 'Lakhna',
            },
            {
              name: 'Lalganj',
            },
            {
              name: 'Lalitpur',
            },
            {
              name: 'Lambhua',
            },
            {
              name: 'Lar',
            },
            {
              name: 'Lawar',
            },
            {
              name: 'Lawar Khas',
            },
            {
              name: 'Loni',
            },
            {
              name: 'Lucknow',
            },
            {
              name: 'Lucknow District',
            },
            {
              name: 'Machhali Shahar',
            },
            {
              name: 'Machhlishahr',
            },
            {
              name: 'Madhoganj',
            },
            {
              name: 'Madhogarh',
            },
            {
              name: 'Maghar',
            },
            {
              name: 'Mahaban',
            },
            {
              name: 'Maharajganj',
            },
            {
              name: 'Mahmudabad',
            },
            {
              name: 'Mahoba',
            },
            {
              name: 'Maholi',
            },
            {
              name: 'Mahrajganj',
            },
            {
              name: 'Mahrajganj (Raebareli)',
            },
            {
              name: 'Mahroni',
            },
            {
              name: 'Mahul',
            },
            {
              name: 'Mailani',
            },
            {
              name: 'Mainpuri',
            },
            {
              name: 'Majhupur',
            },
            {
              name: 'Makanpur',
            },
            {
              name: 'Malasa',
            },
            {
              name: 'Malihabad',
            },
            {
              name: 'Mandawar',
            },
            {
              name: 'Maniar',
            },
            {
              name: 'Manikpur',
            },
            {
              name: 'Manjhanpur',
            },
            {
              name: 'Mankapur',
            },
            {
              name: 'Marahra',
            },
            {
              name: 'Mariahu',
            },
            {
              name: 'Mataundh',
            },
            {
              name: 'Mathura',
            },
            {
              name: 'Mau',
            },
            {
              name: 'Mau Aima',
            },
            {
              name: 'Mau Aimma',
            },
            {
              name: 'Maudaha',
            },
            {
              name: 'Maurawan',
            },
            {
              name: 'Mawana',
            },
            {
              name: 'Mawar',
            },
            {
              name: 'Meerut',
            },
            {
              name: 'Mehdawal',
            },
            {
              name: 'Mehnagar',
            },
            {
              name: 'Mehndawal',
            },
            {
              name: 'Milak',
            },
            {
              name: 'Milkipur',
            },
            {
              name: 'Miranpur',
            },
            {
              name: 'Miranpur Katra',
            },
            {
              name: 'Mirganj',
            },
            {
              name: 'Mirzapur',
            },
            {
              name: 'Misrikh',
            },
            {
              name: 'Mohan',
            },
            {
              name: 'Mohanpur',
            },
            {
              name: 'Moradabad',
            },
            {
              name: 'Moth',
            },
            {
              name: 'Mubarakpur',
            },
            {
              name: 'Mughal Sarai',
            },
            {
              name: 'Muhammadabad',
            },
            {
              name: 'Mukteshwar',
            },
            {
              name: 'Mungra Badshahpur',
            },
            {
              name: 'Munsyari',
            },
            {
              name: 'Muradabad',
            },
            {
              name: 'Muradnagar',
            },
            {
              name: 'Mursan',
            },
            {
              name: 'Musafir-Khana',
            },
            {
              name: 'Musafirkhana',
            },
            {
              name: 'Muzaffarnagar',
            },
            {
              name: 'Nadigaon',
            },
            {
              name: 'Nagina',
            },
            {
              name: 'Nagla',
            },
            {
              name: 'Nagram',
            },
            {
              name: 'Najibabad',
            },
            {
              name: 'Nakur',
            },
            {
              name: 'Nanauta',
            },
            {
              name: 'Nandgaon',
            },
            {
              name: 'Nanpara',
            },
            {
              name: 'Narauli',
            },
            {
              name: 'Naraura',
            },
            {
              name: 'Narora',
            },
            {
              name: 'Naugama',
            },
            {
              name: 'Naurangpur',
            },
            {
              name: 'Nautanwa',
            },
            {
              name: 'Nawabganj',
            },
            {
              name: 'Nawabganj (Barabanki)',
            },
            {
              name: 'Nawabganj (Bareilly)',
            },
            {
              name: 'Newara',
            },
            {
              name: 'Nichlaul',
            },
            {
              name: 'Nigoh',
            },
            {
              name: 'Nihtaur',
            },
            {
              name: 'Niwari',
            },
            {
              name: 'Nizamabad',
            },
            {
              name: 'Noida',
            },
            {
              name: 'Nurpur',
            },
            {
              name: 'Obra',
            },
            {
              name: 'Orai',
            },
            {
              name: 'Oran',
            },
            {
              name: 'Pachperwa',
            },
            {
              name: 'Padrauna',
            },
            {
              name: 'Pahasu',
            },
            {
              name: 'Paigaon',
            },
            {
              name: 'Pali',
            },
            {
              name: 'Palia Kalan',
            },
            {
              name: 'Paras Rampur',
            },
            {
              name: 'Parichha',
            },
            {
              name: 'Parichhatgarh',
            },
            {
              name: 'Parshadepur',
            },
            {
              name: 'Pathakpura',
            },
            {
              name: 'Patiali',
            },
            {
              name: 'Patti',
            },
            {
              name: 'Pawayan',
            },
            {
              name: 'Payagpur',
            },
            {
              name: 'Phalauda',
            },
            {
              name: 'Phaphamau',
            },
            {
              name: 'Phaphund',
            },
            {
              name: 'Phariha',
            },
            {
              name: 'Pheona',
            },
            {
              name: 'Phulpur',
            },
            {
              name: 'Pichhaura',
            },
            {
              name: 'Pihani',
            },
            {
              name: 'Pilibhit',
            },
            {
              name: 'Pilkhua',
            },
            {
              name: 'Pilkhuwa',
            },
            {
              name: 'Pinahat',
            },
            {
              name: 'Pipraich',
            },
            {
              name: 'Pipri',
            },
            {
              name: 'Pratapgarh',
            },
            {
              name: 'Prayagraj (Allahabad)',
            },
            {
              name: 'Pukhrayan',
            },
            {
              name: 'Puranpur',
            },
            {
              name: 'Purmafi',
            },
            {
              name: 'Purwa',
            },
            {
              name: 'Qadirganj',
            },
            {
              name: 'Rabupura',
            },
            {
              name: 'Radha Kund',
            },
            {
              name: 'Radhakund',
            },
            {
              name: 'Raebareli',
            },
            {
              name: 'Rajapur',
            },
            {
              name: 'Ramkola',
            },
            {
              name: 'Ramnagar',
            },
            {
              name: 'Rampur',
            },
            {
              name: 'Rampura',
            },
            {
              name: 'Ranipur',
            },
            {
              name: 'Ranipur Barsi',
            },
            {
              name: 'Rasra',
            },
            {
              name: 'Rasulabad',
            },
            {
              name: 'Rath',
            },
            {
              name: 'Raya',
            },
            {
              name: 'Rehar',
            },
            {
              name: 'Renukoot',
            },
            {
              name: 'Renukut',
            },
            {
              name: 'Reoti',
            },
            {
              name: 'Reotipur',
            },
            {
              name: 'Richha',
            },
            {
              name: 'Robertsganj',
            },
            {
              name: 'Rudarpur',
            },
            {
              name: 'Rudauli',
            },
            {
              name: 'Rura',
            },
            {
              name: 'Sabalpur',
            },
            {
              name: 'Sachendi',
            },
            {
              name: 'Sadabad',
            },
            {
              name: 'Sadat',
            },
            {
              name: 'Safipur',
            },
            {
              name: 'Saharanpur',
            },
            {
              name: 'Sahaspur',
            },
            {
              name: 'Sahaswan',
            },
            {
              name: 'Sahawar',
            },
            {
              name: 'Sahibabad',
            },
            {
              name: 'Sahpau',
            },
            {
              name: 'Saidpur',
            },
            {
              name: 'Sakhanu',
            },
            {
              name: 'Sakit',
            },
            {
              name: 'Salempur',
            },
            {
              name: 'Salon',
            },
            {
              name: 'Sambhal',
            },
            {
              name: 'Samthar',
            },
            {
              name: 'Sandi',
            },
            {
              name: 'Sandila',
            },
            {
              name: 'Sant Kabir Nagar',
            },
            {
              name: 'Sant Ravi Das Nagar',
            },
            {
              name: 'Sarai Akil',
            },
            {
              name: 'Sarai Ekdil',
            },
            {
              name: 'Sarai Mir',
            },
            {
              name: 'Sarauli',
            },
            {
              name: 'Sardhana',
            },
            {
              name: 'Sarila',
            },
            {
              name: 'Sarurpur',
            },
            {
              name: 'Sasni',
            },
            {
              name: 'Satrikh',
            },
            {
              name: 'Saurikh',
            },
            {
              name: 'Sector',
            },
            {
              name: 'Seohara',
            },
            {
              name: 'Shahabad',
            },
            {
              name: 'Shahganj',
            },
            {
              name: 'Shahi',
            },
            {
              name: 'Shahjahanpur',
            },
            {
              name: 'Shahpur',
            },
            {
              name: 'Shamli',
            },
            {
              name: 'Shamsabad',
            },
            {
              name: 'Shankargarh',
            },
            {
              name: 'Shergarh',
            },
            {
              name: 'Sherkot',
            },
            {
              name: 'Shibnagar',
            },
            {
              name: 'Shikarpur',
            },
            {
              name: 'Shikarpur (Bulandshahr)',
            },
            {
              name: 'Shikohabad',
            },
            {
              name: 'Shishgarh',
            },
            {
              name: 'Shivrajpur',
            },
            {
              name: 'Shrawasti',
            },
            {
              name: 'Siddharthnagar',
            },
            {
              name: 'Siddhaur',
            },
            {
              name: 'Sidhauli',
            },
            {
              name: 'Sidhpura',
            },
            {
              name: 'Sikandarabad',
            },
            {
              name: 'Sikandarpur',
            },
            {
              name: 'Sikandra',
            },
            {
              name: 'Sikandra Rao',
            },
            {
              name: 'Sikandrabad',
            },
            {
              name: 'Sirathu',
            },
            {
              name: 'Sirsa',
            },
            {
              name: 'Sirsaganj',
            },
            {
              name: 'Sirsi',
            },
            {
              name: 'Sisauli',
            },
            {
              name: 'Siswa Bazar',
            },
            {
              name: 'Sitapur',
            },
            {
              name: 'Sonbhadra',
            },
            {
              name: 'Soron',
            },
            {
              name: 'Suar',
            },
            {
              name: 'Sultanpur',
            },
            {
              name: 'Surianwan',
            },
            {
              name: 'Tajpur',
            },
            {
              name: 'Talbahat',
            },
            {
              name: 'Talgram',
            },
            {
              name: 'Tanda',
            },
            {
              name: 'Terha',
            },
            {
              name: 'Thakurdwara',
            },
            {
              name: 'Thana Bhawan',
            },
            {
              name: 'Tigri',
            },
            {
              name: 'Tikaitnagar',
            },
            {
              name: 'Tikri',
            },
            {
              name: 'Tilhar',
            },
            {
              name: 'Tilsahri',
            },
            {
              name: 'Tindwari',
            },
            {
              name: 'Titron',
            },
            {
              name: 'Tori Fatehpur',
            },
            {
              name: 'Tori-Fatehpur',
            },
            {
              name: 'Tulsipur',
            },
            {
              name: 'Tundla',
            },
            {
              name: 'Ugu',
            },
            {
              name: 'Ujhani',
            },
            {
              name: 'Umri',
            },
            {
              name: 'Un',
            },
            {
              name: 'Unnao',
            },
            {
              name: 'Usawan',
            },
            {
              name: 'Usehat',
            },
            {
              name: 'Uska',
            },
            {
              name: 'Utraula',
            },
            {
              name: 'Varanasi',
            },
            {
              name: 'Vindhyachal',
            },
            {
              name: 'Vrindavan',
            },
            {
              name: 'Walterganj',
            },
            {
              name: 'Wazirganj',
            },
            {
              name: 'Yusufpur',
            },
            {
              name: 'Zafarabad',
            },
            {
              name: 'Zaidpur',
            },
            {
              name: 'Zamania',
            },
          ],
        },
        {
          stateCode: '05',
          name: 'Uttarakhand',
          gstCode: 'UT',
          cities: [
            {
              name: 'Almora',
            },
            {
              name: 'Bageshwar',
            },
            {
              name: 'Barkot',
            },
            {
              name: 'Bazpur',
            },
            {
              name: 'Bhim Tal',
            },
            {
              name: 'Bhowali',
            },
            {
              name: 'Birbhaddar',
            },
            {
              name: 'Chakrata',
            },
            {
              name: 'Chamoli',
            },
            {
              name: 'Champawat',
            },
            {
              name: 'Clement Town',
            },
            {
              name: 'Dehradun',
            },
            {
              name: 'Devaprayag',
            },
            {
              name: 'Dharchula',
            },
            {
              name: 'Doiwala',
            },
            {
              name: 'Dugadda',
            },
            {
              name: 'Dwarahat',
            },
            {
              name: 'Garhwal',
            },
            {
              name: 'Haldwani',
            },
            {
              name: 'Harbatpur',
            },
            {
              name: 'Haridwar',
            },
            {
              name: 'Jaspur',
            },
            {
              name: 'Joshimath',
            },
            {
              name: 'Kaladhungi',
            },
            {
              name: 'Kalagarh Project Colony',
            },
            {
              name: 'Kashipur',
            },
            {
              name: 'Khatima',
            },
            {
              name: 'Kichha',
            },
            {
              name: 'Kotdwara',
            },
            {
              name: 'Laksar',
            },
            {
              name: 'Lansdowne',
            },
            {
              name: 'Lohaghat',
            },
            {
              name: 'Manglaur',
            },
            {
              name: 'Mussoorie',
            },
            {
              name: 'Naini Tal',
            },
            {
              name: 'Narendranagar',
            },
            {
              name: 'Pauri',
            },
            {
              name: 'Pipalkoti',
            },
            {
              name: 'Pithoragarh',
            },
            {
              name: 'Raipur',
            },
            {
              name: 'Raiwala Bara',
            },
            {
              name: 'Ramnagar',
            },
            {
              name: 'Ranikhet',
            },
            {
              name: 'Rishikesh',
            },
            {
              name: 'Roorkee',
            },
            {
              name: 'Rudraprayag',
            },
            {
              name: 'Sitarganj',
            },
            {
              name: 'Srinagar',
            },
            {
              name: 'Sultanpur',
            },
            {
              name: 'Tanakpur',
            },
            {
              name: 'Tehri',
            },
            {
              name: 'Tehri-Garhwal',
            },
            {
              name: 'Udham Singh Nagar',
            },
            {
              name: 'Uttarkashi',
            },
            {
              name: 'Vikasnagar',
            },
          ],
        },
        {
          stateCode: '19',
          name: 'West Bengal',
          gstCode: 'WB',
          cities: [
            {
              name: 'Adra',
            },
            {
              name: 'Ahmedpur',
            },
            {
              name: 'Aistala',
            },
            {
              name: 'Aknapur',
            },
            {
              name: 'Alipurduar',
            },
            {
              name: 'Amlagora',
            },
            {
              name: 'Amta',
            },
            {
              name: 'Amtala',
            },
            {
              name: 'Andal',
            },
            {
              name: 'Arambagh community development block',
            },
            {
              name: 'Asansol',
            },
            {
              name: 'Ashoknagar Kalyangarh',
            },
            {
              name: 'Badkulla',
            },
            {
              name: 'Baduria',
            },
            {
              name: 'Bagdogra',
            },
            {
              name: 'Bagnan',
            },
            {
              name: 'Bagula',
            },
            {
              name: 'Bahula',
            },
            {
              name: 'Baidyabati',
            },
            {
              name: 'Bakreswar',
            },
            {
              name: 'Balarampur',
            },
            {
              name: 'Bali Chak',
            },
            {
              name: 'Bally',
            },
            {
              name: 'Balurghat',
            },
            {
              name: 'Bamangola community development block',
            },
            {
              name: 'Baneswar',
            },
            {
              name: 'Bangaon',
            },
            {
              name: 'Bankra',
            },
            {
              name: 'Bankura',
            },
            {
              name: 'Bansberia',
            },
            {
              name: 'Bansihari community development block',
            },
            {
              name: 'Barabazar',
            },
            {
              name: 'Baranagar',
            },
            {
              name: 'Barasat',
            },
            {
              name: 'Bardhaman',
            },
            {
              name: 'Barjora',
            },
            {
              name: 'Barrackpore',
            },
            {
              name: 'Baruipur',
            },
            {
              name: 'Basanti',
            },
            {
              name: 'Basirhat',
            },
            {
              name: 'Bawali',
            },
            {
              name: 'Begampur',
            },
            {
              name: 'Belda',
            },
            {
              name: 'Beldanga',
            },
            {
              name: 'Beliatore',
            },
            {
              name: 'Berhampore',
            },
            {
              name: 'Bhadreswar',
            },
            {
              name: 'Bhandardaha',
            },
            {
              name: 'Bhatpara',
            },
            {
              name: 'Birbhum district',
            },
            {
              name: 'Birpara',
            },
            {
              name: 'Bishnupur',
            },
            {
              name: 'Bolpur',
            },
            {
              name: 'Budge Budge',
            },
            {
              name: 'Canning',
            },
            {
              name: 'Chakapara',
            },
            {
              name: 'Chakdaha',
            },
            {
              name: 'Champadanga',
            },
            {
              name: 'Champahati',
            },
            {
              name: 'Champdani',
            },
            {
              name: 'Chandannagar',
            },
            {
              name: 'Chandrakona',
            },
            {
              name: 'Chittaranjan',
            },
            {
              name: 'Churulia',
            },
            {
              name: 'Contai',
            },
            {
              name: 'Cooch Behar',
            },
            {
              name: 'Cossimbazar',
            },
            {
              name: 'Dakshin Dinajpur district',
            },
            {
              name: 'Dalkola',
            },
            {
              name: 'Dam Dam',
            },
            {
              name: 'Darjeeling',
            },
            {
              name: 'Daulatpur',
            },
            {
              name: 'Debagram',
            },
            {
              name: 'Debipur',
            },
            {
              name: 'Dhaniakhali community development block',
            },
            {
              name: 'Dhulagari',
            },
            {
              name: 'Dhulian',
            },
            {
              name: 'Dhupguri',
            },
            {
              name: 'Diamond Harbour',
            },
            {
              name: 'Digha',
            },
            {
              name: 'Dinhata',
            },
            {
              name: 'Domjur',
            },
            {
              name: 'Dubrajpur',
            },
            {
              name: 'Durgapur',
            },
            {
              name: 'Egra',
            },
            {
              name: 'Falakata',
            },
            {
              name: 'Farakka',
            },
            {
              name: 'Fort Gloster',
            },
            {
              name: 'Gaighata community development block',
            },
            {
              name: 'Gairkata',
            },
            {
              name: 'Gangadharpur',
            },
            {
              name: 'Gangarampur',
            },
            {
              name: 'Garui',
            },
            {
              name: 'Garulia',
            },
            {
              name: 'Ghatal',
            },
            {
              name: 'Giria',
            },
            {
              name: 'Gobardanga',
            },
            {
              name: 'Gobindapur',
            },
            {
              name: 'Gopalpur',
            },
            {
              name: 'Gopinathpur',
            },
            {
              name: 'Gorubathan',
            },
            {
              name: 'Gosaba',
            },
            {
              name: 'Gosanimari',
            },
            {
              name: 'Gurdaha',
            },
            {
              name: 'Guskhara',
            },
            {
              name: 'Habra',
            },
            {
              name: 'Haldia',
            },
            {
              name: 'Haldibari',
            },
            {
              name: 'Halisahar',
            },
            {
              name: 'Harindanga',
            },
            {
              name: 'Haringhata',
            },
            {
              name: 'Haripur',
            },
            {
              name: 'Hasimara',
            },
            {
              name: 'Hindusthan Cables Town',
            },
            {
              name: 'Hooghly district',
            },
            {
              name: 'Howrah',
            },
            {
              name: 'Ichapur',
            },
            {
              name: 'Indpur community development block',
            },
            {
              name: 'Ingraj Bazar',
            },
            {
              name: 'Islampur',
            },
            {
              name: 'Jafarpur',
            },
            {
              name: 'Jaigaon',
            },
            {
              name: 'Jalpaiguri',
            },
            {
              name: 'Jamuria',
            },
            {
              name: 'Jangipur',
            },
            {
              name: 'Jaynagar Majilpur',
            },
            {
              name: 'Jejur',
            },
            {
              name: 'Jhalida',
            },
            {
              name: 'Jhargram',
            },
            {
              name: 'Jhilimili',
            },
            {
              name: 'Kakdwip',
            },
            {
              name: 'Kalaikunda',
            },
            {
              name: 'Kaliaganj',
            },
            {
              name: 'Kalimpong',
            },
            {
              name: 'Kalna',
            },
            {
              name: 'Kalyani',
            },
            {
              name: 'Kamarhati',
            },
            {
              name: 'Kamarpukur',
            },
            {
              name: 'Kanchrapara',
            },
            {
              name: 'Kandi',
            },
            {
              name: 'Karimpur',
            },
            {
              name: 'Katwa',
            },
            {
              name: 'Kenda',
            },
            {
              name: 'Keshabpur',
            },
            {
              name: 'Kharagpur',
            },
            {
              name: 'Kharar',
            },
            {
              name: 'Kharba',
            },
            {
              name: 'Khardaha',
            },
            {
              name: 'Khatra',
            },
            {
              name: 'Kirnahar',
            },
            {
              name: 'Kolkata',
            },
            {
              name: 'Konnagar',
            },
            {
              name: 'Krishnanagar',
            },
            {
              name: 'Krishnapur',
            },
            {
              name: 'Kshirpai',
            },
            {
              name: 'Kulpi',
            },
            {
              name: 'Kultali',
            },
            {
              name: 'Kulti',
            },
            {
              name: 'Kurseong',
            },
            {
              name: 'Lalgarh',
            },
            {
              name: 'Lalgola',
            },
            {
              name: 'Loyabad',
            },
            {
              name: 'Madanpur',
            },
            {
              name: 'Madhyamgram',
            },
            {
              name: 'Mahiari',
            },
            {
              name: 'Mahishadal community development block',
            },
            {
              name: 'Mainaguri',
            },
            {
              name: 'Manikpara',
            },
            {
              name: 'Masila',
            },
            {
              name: 'Mathabhanga',
            },
            {
              name: 'Matiali community development block',
            },
            {
              name: 'Matigara community development block',
            },
            {
              name: 'Medinipur',
            },
            {
              name: 'Mejia community development block',
            },
            {
              name: 'Memari',
            },
            {
              name: 'Mirik',
            },
            {
              name: 'Monoharpur',
            },
            {
              name: 'Muragacha',
            },
            {
              name: 'Muri',
            },
            {
              name: 'Murshidabad',
            },
            {
              name: 'Nabadwip',
            },
            {
              name: 'Nabagram',
            },
            {
              name: 'Nadia district',
            },
            {
              name: 'Nagarukhra',
            },
            {
              name: 'Nagrakata',
            },
            {
              name: 'Naihati',
            },
            {
              name: 'Naksalbari',
            },
            {
              name: 'Nalhati',
            },
            {
              name: 'Nalpur',
            },
            {
              name: 'Namkhana community development block',
            },
            {
              name: 'Nandigram',
            },
            {
              name: 'Nangi',
            },
            {
              name: 'Nayagram community development block',
            },
            {
              name: 'North 24 Parganas district',
            },
            {
              name: 'Odlabari',
            },
            {
              name: 'Paikpara',
            },
            {
              name: 'Panagarh',
            },
            {
              name: 'Panchla',
            },
            {
              name: 'Panchmura',
            },
            {
              name: 'Pandua',
            },
            {
              name: 'Panihati',
            },
            {
              name: 'Panskura',
            },
            {
              name: 'Parbatipur',
            },
            {
              name: 'Paschim Medinipur district',
            },
            {
              name: 'Patiram',
            },
            {
              name: 'Patrasaer',
            },
            {
              name: 'Patuli',
            },
            {
              name: 'Pujali',
            },
            {
              name: 'Puncha community development block',
            },
            {
              name: 'Purba Medinipur district',
            },
            {
              name: 'Purulia',
            },
            {
              name: 'Raghudebbati',
            },
            {
              name: 'Raghunathpur',
            },
            {
              name: 'Raiganj',
            },
            {
              name: 'Rajmahal',
            },
            {
              name: 'Rajnagar community development block',
            },
            {
              name: 'Ramchandrapur',
            },
            {
              name: 'Ramjibanpur',
            },
            {
              name: 'Ramnagar',
            },
            {
              name: 'Rampur Hat',
            },
            {
              name: 'Ranaghat',
            },
            {
              name: 'Raniganj',
            },
            {
              name: 'Raypur',
            },
            {
              name: 'Rishra',
            },
            {
              name: 'Sahapur',
            },
            {
              name: 'Sainthia',
            },
            {
              name: 'Salanpur community development block',
            },
            {
              name: 'Sankarpur',
            },
            {
              name: 'Sankrail',
            },
            {
              name: 'Santipur',
            },
            {
              name: 'Santoshpur',
            },
            {
              name: 'Santuri community development block',
            },
            {
              name: 'Sarenga',
            },
            {
              name: 'Serampore',
            },
            {
              name: 'Serpur',
            },
            {
              name: 'Shyamnagar West Bengal',
            },
            {
              name: 'Siliguri',
            },
            {
              name: 'Singur',
            },
            {
              name: 'Sodpur',
            },
            {
              name: 'Solap',
            },
            {
              name: 'Sonada',
            },
            {
              name: 'Sonamukhi',
            },
            {
              name: 'Sonarpur community development block',
            },
            {
              name: 'South 24 Parganas district',
            },
            {
              name: 'Srikhanda',
            },
            {
              name: 'Srirampur',
            },
            {
              name: 'Suri',
            },
            {
              name: 'Swarupnagar community development block',
            },
            {
              name: 'Takdah',
            },
            {
              name: 'Taki',
            },
            {
              name: 'Tamluk',
            },
            {
              name: 'Tarakeswar',
            },
            {
              name: 'Titagarh',
            },
            {
              name: 'Tufanganj',
            },
            {
              name: 'Tulin',
            },
            {
              name: 'Uchalan',
            },
            {
              name: 'Ula',
            },
            {
              name: 'Uluberia',
            },
            {
              name: 'Uttar Dinajpur district',
            },
            {
              name: 'Uttarpara Kotrung',
            },
          ],
        },
        {
          stateCode: '26',
          name: 'Dadra and Nagar Haveli',
          gstCode: 'DN',
          cities: [],
        },
        {
          stateCode: '97',
          name: 'Other Territory',
          gstCode: 'OT',
          cities: [],
        },
        {
          stateCode: '99',
          name: 'OTHER COUNTRIES',
          gstCode: '',
          cities: [],
        },
      ],
    },
  ],
};

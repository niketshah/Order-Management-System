export interface IConfigureListModel {
  name: string;
  value: string;
  child?: { name: string; value: string }[];
}

export enum EConfigTableName {
  COMPANY = 'companies',
  MANAGE_BUSINESS_USER = 'manage_business_user',
  ALLOCATE_ACCOUNTANT = 'allocate_accountant',
  MANAGE_USERS = 'manage_users',
  EXPENSE_INBOX = 'expense_inbox',
  EXPENSE_REVIEW = 'expense_review',
  EXPENSE_ARCHIVE = 'expense_archive',
  BULK_EXPENSE_INBOX = 'bulk_expense_inbox',
  BULK_EXPENSE_REVIEW = 'bulk_expense_review',
  BULK_EXPENSE_ARCHIVE = 'bulk_expense_archive',
  BULK_SALES_INBOX = 'bulk_sales_inbox',
  BULK_SALES_REVIEW = 'bulk_sales_review',
  BULK_SALES_ARCHIVE = 'bulk_sales_archive',
  MANAGE_BANK = 'manage_bank',
  MANAGE_RULE = 'manage_rule',
  SALES_INBOX = 'sales_inbox',
  SALES_REVIEW = 'sales_review',
  SALES_ARCHIVE = 'sales_archive',
  BANK_INBOX = 'bank_inbox',
  BANK_REVIEW = 'bank_review',
  BANK_ARCHIVE = 'bank_archive',
  INVOICE_INBOX = 'invoice_inbox',
  BULK_INVOICE_INBOX = 'bulk_invoice_inbox',
  QUOTATION_INBOX = 'quotation_inbox',
  QUOTATION_ITEM_DETAILS = 'quotation_item_details',
  QUOTATION_ADD_ITEM_DETAILS = 'quotation_add_item_details',
  INSTALLATION_REPORT = 'installation_report',
  COMPANY_REPORT = 'company_report',
  EXPENSE_APPROVAL_INBOX = 'expense_approval_inbox'
}

export interface ISaveConfigTable {
  tableName: string;
  configuration: IConfigureListModel[] | IFlatPayload | null;
  userId?: number;
  companyId?: number;
}

export interface AddConfigTable {
  companyId: number;
  userId: number;
  tableName: EConfigTableName;
}

export type ICheckboxState = {
  checked: boolean;
  partialChecked: boolean;
};

export type IFlatPayload = Record<string, ICheckboxState>;

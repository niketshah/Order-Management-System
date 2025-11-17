export interface User {
  id: number;
  displayName: string;
  email: string;
  number: string;
  password: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  leadId: number;
  createdBy: number | null;
  updatedBy: number;
  createdByIp: string;
  updatedByIp: string;
}

export interface IListComment {
  id: number;
  comment: string;
  expenseId: number;
  createdByIp: string;
  updatedByIp: string;
  createdAt: string;
  updatedAt: string;
  createdBy: User;
}

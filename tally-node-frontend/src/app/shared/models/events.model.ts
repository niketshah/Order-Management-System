export interface IEvents {
  id: number;
  projectName: string;
  refName: string;
  refId: number;
  userId: number;
  userName: string;
  data: {};
  createdAt: Date;
  type: string;
  template: string;
  message: string;
}

export interface IEventRequestPayload {
  companyId?: number;
  page?: number;
  limit?: number;
  refId: number;
  refName: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface Plan {
  id: number;
  name: string;
  description: string;
  type: string;
  isPrivate: boolean;
  noOfUser: number;
  noOfCredit: number;
  noOfDays: number;
  noOfBusiness: number;
  planType: string;
  startDate: Date | null;
  endDate: Date;
  amount: number;
  features: string | any[] | any;
  order: number | null;
  status: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  deletedAt: Date | null;
  createdBy: number;
  updatedBy: number | null;
  createBy: {
    displayName: string;
  };
  updateBy: {
    displayName: string;
  } | null;
}

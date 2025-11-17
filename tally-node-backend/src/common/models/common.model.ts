import { EUserTypes } from '../utilities/db.utils';

export interface IUserDetails {
  userId: number;
  userDisplayName: string;
  userIpAddress?: any;
  organizationId: number;
  userType: EUserTypes;
  organizationName?: string;
  companyName?: string;
  companyId?: any;
  apiKeyCompany?: number;
  apiKey?: string;
  loginFrom?: ELoginFrom;
  isSapOrganization: boolean;
}

export enum ELoginFrom {
  WEB = 'web',
  EXE = 'exe',
  MOBILE = 'mobile',
}
export interface TransformedDocument {
  id: number;
  originalFileName: string | null;
  signedUrl: string | null;
  createdAt?: string | null;
  invoiceDate?: string | null;
  baseTotal?: number | null;
  subTotal?: number | null;
  grandTotal?: number | null;
  invoiceNumber?: string | null;
  gst?: number | null;
}

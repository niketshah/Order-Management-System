export enum EOcrProviderType {
  INVOICE = 'invoice',
  BANK = 'bank'
}

export interface IUpdateOcrProviderRequest {
  providerId: number;
  type: EOcrProviderType;
}
